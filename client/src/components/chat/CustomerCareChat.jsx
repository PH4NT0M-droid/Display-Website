import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { MessageCircle, Send, X, UserRound, Loader2, Paperclip, XCircle, Headset, FileText } from 'lucide-react'
import { chatAPI } from '../../services/api'
import './customer-care-chat.css'

const CHAT_USER_ID_KEY = 'chatUserId'
const SESSION_KEY = 'restorax_chat_session'
const DEFAULT_SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

const STORAGE_PREFIX = 'chat_history_'

const normalizeStatus = (value) => {
  const status = String(value || '').trim()
  if (!status) return 'Pending'
  if (status === 'active') return 'In Progress'
  if (status === 'closed') return 'Complete'
  return status
}

const resolveAttachmentUrl = (url) => {
  const clean = String(url || '').trim()
  if (!clean) return ''
  if (/^https?:\/\//i.test(clean)) return clean
  const base = String(DEFAULT_SOCKET_URL || '').replace(/\/$/, '')
  const path = clean.startsWith('/') ? clean : `/${clean}`
  return `${base}${path}`
}

const isPdfAttachment = (attachment) => {
  const kind = String(attachment?.kind || '').toLowerCase()
  const mime = String(attachment?.mimetype || '').toLowerCase()
  const name = String(attachment?.originalName || attachment?.filename || '').toLowerCase()
  return kind === 'pdf' || mime === 'application/pdf' || mime === 'application/x-pdf' || name.endsWith('.pdf')
}

const safeRandomId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `user_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

const getOrCreateSession = () => {
  const storedUserId = localStorage.getItem(CHAT_USER_ID_KEY)
  const existing = localStorage.getItem(SESSION_KEY)
  if (existing) {
    try {
      const parsed = JSON.parse(existing)
      if (parsed?.userId) {
        const hydrated = { ...parsed, sessionToken: parsed.sessionToken || safeRandomId().replace(/-/g, '') }
        if (!storedUserId) localStorage.setItem(CHAT_USER_ID_KEY, hydrated.userId)
        localStorage.setItem(SESSION_KEY, JSON.stringify(hydrated))
        return hydrated
      }
    } catch {
      // fall through and re-create
    }
  }

  const session = {
    userId: storedUserId || safeRandomId(),
    sessionToken: safeRandomId().replace(/-/g, ''),
    userName: 'Guest User',
    userEmail: '',
    createdAt: new Date().toISOString(),
  }
  localStorage.setItem(CHAT_USER_ID_KEY, session.userId)
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

const getHistoryKey = (userId) => `${STORAGE_PREFIX}${userId}`

const loadStoredHistory = (userId) => {
  if (!userId) return null
  const raw = localStorage.getItem(getHistoryKey(userId))
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const saveStoredHistory = ({ userId, messages = [], status = 'Pending', isDeleted = false, sessionToken, userName, userEmail }) => {
  if (!userId) return
  localStorage.setItem(
    getHistoryKey(userId),
    JSON.stringify({
      userId,
      sessionToken,
      userName,
      userEmail,
      status: normalizeStatus(status),
      isDeleted: Boolean(isDeleted),
      messages,
      updatedAt: new Date().toISOString(),
    })
  )
}

const clearStoredHistory = (userId) => {
  if (!userId) return
  localStorage.removeItem(getHistoryKey(userId))
  localStorage.removeItem(CHAT_USER_ID_KEY)
  localStorage.removeItem(SESSION_KEY)
}

const mergeStoredMessages = (existing = [], incoming = []) => {
  const map = new Map(existing.map((msg) => [toMessageKey(msg), msg]))
  for (const msg of incoming) {
    if (msg.clientMessageId) {
      for (const [key, value] of map.entries()) {
        if (value.clientMessageId === msg.clientMessageId) map.delete(key)
      }
    }
    map.set(toMessageKey(msg), { ...map.get(toMessageKey(msg)), ...msg })
  }
  return Array.from(map.values()).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
}

const formatClock = (value) => {
  if (!value) return ''
  const date = new Date(value)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const toMessageKey = (msg) => msg._id || msg.clientMessageId || `${msg.sender}:${msg.timestamp}:${msg.message}`

const mergeMessages = (prev, incoming) => {
  const map = new Map(prev.map((m) => [toMessageKey(m), m]))
  for (const msg of incoming) {
    if (msg.clientMessageId) {
      for (const [key, value] of map.entries()) {
        if (value.clientMessageId === msg.clientMessageId) map.delete(key)
      }
    }
    map.set(toMessageKey(msg), { ...map.get(toMessageKey(msg)), ...msg, pending: false })
  }
  return Array.from(map.values()).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
}

const playNotification = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    osc.frequency.value = 830
    gain.gain.value = 0.04
    osc.start()
    osc.stop(ctx.currentTime + 0.12)
  } catch {
    // ignore audio failures
  }
}

export default function CustomerCareChat() {
  const initialRef = useRef(null)
  if (!initialRef.current) {
    const firstSession = getOrCreateSession()
    initialRef.current = {
      session: firstSession,
      history: loadStoredHistory(firstSession.userId),
    }
  }

  const [session, setSession] = useState(initialRef.current.session)
  const initialHistory = initialRef.current.history
  const [isOpen, setIsOpen] = useState(false)
  const [isBootstrapping, setIsBootstrapping] = useState(false)
  const [messages, setMessages] = useState(initialHistory?.messages || [])
  const [text, setText] = useState('')
  const [isAdminTyping, setIsAdminTyping] = useState(false)
  const [isAdminOnline, setIsAdminOnline] = useState(false)
  const [nameInput, setNameInput] = useState(session.userName || '')
  const [isNameLocked, setIsNameLocked] = useState(Boolean(session.userName?.trim()))
  const [savingName, setSavingName] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [uploadingFile, setUploadingFile] = useState(false)
  const [chatStatus, setChatStatus] = useState(normalizeStatus(initialHistory?.status || 'Pending'))
  const [isDeleted, setIsDeleted] = useState(Boolean(initialHistory?.isDeleted))
  const [closedNotice, setClosedNotice] = useState('')

  const socketRef = useRef(null)
  const endRef = useRef(null)
  const typingTimeoutRef = useRef(null)
  const hasBootstrappedRef = useRef(false)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isOpen])

  useEffect(() => {
    if (!isNameLocked || isDeleted) return
    const stored = loadStoredHistory(session.userId)
    if (stored?.messages?.length) {
      setMessages((prev) => mergeStoredMessages(stored.messages, prev))
      setChatStatus(normalizeStatus(stored.status || 'Pending'))
      if (stored.isDeleted) setIsDeleted(true)
    }
  }, [session.userId, isDeleted, isNameLocked])

  useEffect(() => {
    if (!isNameLocked) return
    if (isDeleted) {
      clearStoredHistory(session.userId)
      return
    }
    saveStoredHistory({
      userId: session.userId,
      messages,
      status: chatStatus,
      isDeleted,
      sessionToken: session.sessionToken,
      userName: session.userName,
      userEmail: '',
    })
  }, [messages, chatStatus, isDeleted, session.sessionToken, session.userId, session.userName, isNameLocked])

  const resetForFreshChat = (notice) => {
    clearStoredHistory(session.userId)
    const fresh = {
      userId: safeRandomId(),
      sessionToken: safeRandomId().replace(/-/g, ''),
      userName: '',
      userEmail: '',
      createdAt: new Date().toISOString(),
    }
    localStorage.setItem(CHAT_USER_ID_KEY, fresh.userId)
    localStorage.setItem(SESSION_KEY, JSON.stringify(fresh))
    setSession(fresh)
    setNameInput('')
    setIsNameLocked(false)
    setMessages([])
    setText('')
    setSelectedFile(null)
    setChatStatus('Pending')
    setIsDeleted(false)
    setClosedNotice(notice || '')
    hasBootstrappedRef.current = false
  }

  useEffect(() => {
    if (!isNameLocked) return
    const socket = io(DEFAULT_SOCKET_URL, {
      transports: ['websocket', 'polling'],
      auth: {
        role: 'user',
        userId: session.userId,
        sessionToken: session.sessionToken,
      },
    })
    socketRef.current = socket

    socket.on('connect', () => {
      socket.emit('join_room', {
        userId: session.userId,
        userName: session.userName,
        userEmail: '',
        sessionToken: session.sessionToken,
      })
    })

    socket.on('chat:history', (history = []) => {
      setMessages((prev) => mergeMessages(prev, history))
    })

    socket.on('chat:message', ({ userId, message }) => {
      if (userId !== session.userId || !message) return
      setMessages((prev) => mergeMessages(prev, [message]))
      if (message.sender === 'admin') playNotification()
    })

    socket.on('chat_status_update', ({ userId, status }) => {
      if (userId !== session.userId) return
      const nextStatus = normalizeStatus(status)
      if (nextStatus === 'Complete') {
        resetForFreshChat('Previous conversation has been completed. Kindly enter your name to connect with the team.')
        return
      }
      setChatStatus(nextStatus)
    })

    socket.on('chat_deleted', ({ userId }) => {
      if (userId !== session.userId) return
      resetForFreshChat('This conversation has been closed by support. Kindly enter your name to connect with the team.')
    })

    socket.on('chat:admin_typing', ({ userId, isTyping }) => {
      if (userId === session.userId) setIsAdminTyping(Boolean(isTyping))
    })

    socket.on('chat:admin_availability', ({ isOnline }) => {
      setIsAdminOnline(Boolean(isOnline))
    })

    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
      socket.disconnect()
    }
  }, [session.sessionToken, session.userId, session.userName, isNameLocked])

  useEffect(() => {
    if (!isOpen || !isNameLocked || hasBootstrappedRef.current) return
    hasBootstrappedRef.current = true

    const bootstrap = async () => {
      if (isDeleted) {
        setIsBootstrapping(false)
        return
      }
      setIsBootstrapping(true)
      try {
        const upsert = await chatAPI.upsertSession({ userId: session.userId, userName: session.userName, userEmail: '', sessionToken: session.sessionToken })
        const tokenToUse = upsert?.data?.sessionToken || session.sessionToken
        const serverStatus = normalizeStatus(upsert?.data?.status || 'Pending')
        setChatStatus(serverStatus)
        if (tokenToUse && tokenToUse !== session.sessionToken) {
          const updatedSession = { ...session, sessionToken: tokenToUse }
          localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession))
          setSession(updatedSession)
        }
        const local = loadStoredHistory(session.userId)
        const chat = await chatAPI.getByUserId(session.userId, tokenToUse)
        const serverMessages = chat.data?.messages || []
        const merged = mergeStoredMessages(local?.messages || [], serverMessages)
        setMessages(merged)
        setChatStatus(normalizeStatus(chat.data?.status || local?.status || serverStatus))
        setIsDeleted(Boolean(chat.data?.isDeleted || local?.isDeleted))
        if (chat.data?.isDeleted || normalizeStatus(chat.data?.status) === 'Complete') {
          resetForFreshChat('Previous conversation has been completed. Kindly enter your name to connect with the team.')
        }
      } catch (error) {
        if (error?.response?.status === 410) {
          resetForFreshChat('This conversation has been closed by support. Kindly enter your name to connect with the team.')
        }
        // keep socket flow alive even if REST bootstrap fails
      } finally {
        setIsBootstrapping(false)
      }
    }

    bootstrap()
  }, [isOpen, isNameLocked, session])

  const startChatWithName = async () => {
    const cleanName = nameInput.trim()
    if (!cleanName) return

    const next = { ...session, userName: cleanName, userEmail: '' }
    setSavingName(true)
    try {
      const res = await chatAPI.upsertSession(next)
      const merged = {
        ...next,
        sessionToken: res.data?.sessionToken || next.sessionToken,
      }
      localStorage.setItem(SESSION_KEY, JSON.stringify(merged))
      setSession(merged)
      setChatStatus(normalizeStatus(res.data?.status || 'Pending'))
      setIsNameLocked(true)
      setClosedNotice('')
      socketRef.current?.emit('join_room', merged)
    } finally {
      setSavingName(false)
    }
  }

  const emitTyping = (typing) => {
    socketRef.current?.emit('user_typing', { userId: session.userId, isTyping: typing })
  }

  const onInputChange = (event) => {
    setText(event.target.value)
    emitTyping(true)
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    typingTimeoutRef.current = setTimeout(() => emitTyping(false), 500)
  }

  const sendMessage = () => {
    if (isDeleted || !isNameLocked) return
    const message = text.trim()
    if (!message && !selectedFile) return
    const messageText = message || ''

    const clientMessageId = `${session.userId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    const optimistic = {
      sender: 'user',
      message: messageText,
      timestamp: new Date().toISOString(),
      clientMessageId,
      pending: true,
    }

    const pushMessage = (attachment) => {
      const payload = {
        userId: session.userId,
        userName: session.userName,
        userEmail: '',
        sessionToken: session.sessionToken,
        message: messageText,
        clientMessageId,
        attachment,
      }

      setMessages((prev) => mergeMessages(prev, [attachment ? { ...optimistic, attachment } : optimistic]))
      socketRef.current?.emit('user_message', payload, (ack) => {
        if (!ack?.ok || !ack.data) return
        setMessages((prev) => mergeMessages(prev, [ack.data]))
      })
    }

    const finalizeSend = (attachment) => {
      setText('')
      setSelectedFile(null)
      emitTyping(false)
      pushMessage(attachment)
    }

    if (selectedFile) {
      setUploadingFile(true)
      chatAPI
        .uploadAttachment(session.userId, selectedFile, session.sessionToken)
        .then((res) => {
          console.log('Attachment upload response:', res.data)
          finalizeSend(res.data)
        })
        .catch((err) => {
          console.error('Attachment upload failed:', err)
          setMessages((prev) => prev.filter((msg) => !msg.pending || msg.clientMessageId !== clientMessageId))
        })
        .finally(() => setUploadingFile(false))
      return
    }

    finalizeSend(undefined)
  }

  return (
    <>
      <button
        type="button"
        aria-label="Open customer care chat"
        onClick={() => setIsOpen((v) => !v)}
        className={`customer-care-fab ${isOpen ? 'customer-care-fab-open' : ''}`}
      >
        {isOpen ? <X size={20} /> : <MessageCircle size={22} />}
        {!isOpen && <span>Customer Care</span>}
      </button>

      {isOpen && (
        <div className="customer-care-chat-window chat-container">
          <div className="customer-care-chat-header chat-header">
            <div className="customer-care-title-wrap">
              <p className="customer-care-title">Customer Care</p>
              <p className="customer-care-subtitle">
                {isAdminOnline ? 'We are online now' : 'Team is offline, auto reply enabled'}
              </p>
            </div>
            <div className="customer-care-status-stack">
              <span className={`customer-care-status-badge status-${chatStatus.toLowerCase().replace(/\s+/g, '-')}`}>{chatStatus}</span>
              <UserRound size={16} />
            </div>
          </div>

          {closedNotice && <div className="customer-care-closed-banner">{closedNotice}</div>}

          {!isNameLocked && (
            <div className="customer-care-profile">
              <p className="customer-care-name-prompt">Kindly enter your name to connect with the team</p>
              <input
                type="text"
                placeholder="Enter Your Name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    startChatWithName()
                  }
                }}
              />
              <button type="button" onClick={startChatWithName} disabled={savingName || !nameInput.trim()}>
                {savingName ? 'Starting...' : 'Start Chat'}
              </button>
            </div>
          )}

          <div className="customer-care-messages chat-body">
            {isBootstrapping && (
              <div className="customer-care-empty-loading">
                <Loader2 className="spin" size={16} /> Loading conversation...
              </div>
            )}

            {!isBootstrapping && !messages.length && (
              <div className="customer-care-empty-helper">{isNameLocked ? 'Hello! Ask us anything. We usually reply quickly.' : 'Enter your name to begin a new conversation.'}</div>
            )}

            {messages.map((msg) => (
              <div
                key={toMessageKey(msg)}
                className={`message-wrapper ${msg.sender === 'user' ? 'user' : 'admin'}`}
              >
                <div className="message-header">
                  {msg.sender === 'user' ? (
                    <span className="user-name">{msg.userName || session.userName || 'Guest'}</span>
                  ) : (
                    <div className="support-header">
                      <Headset size={14} />
                      <span>Support</span>
                    </div>
                  )}
                </div>

                <div className={`message-bubble ${msg.sender === 'user' ? 'bubble-user' : 'bubble-admin'}`}>
                  {Boolean(msg?.attachment?.url) && msg.attachment.kind === 'image' && (
                    <img
                      src={resolveAttachmentUrl(msg.attachment.url)}
                      alt={msg.attachment.originalName || 'attachment'}
                      className="w-40 h-32 object-cover rounded-md cursor-pointer mb-2"
                      onClick={() => window.open(resolveAttachmentUrl(msg.attachment.url), '_blank')}
                    />
                  )}
                  {Boolean(msg?.attachment?.url) && isPdfAttachment(msg.attachment) && (
                    <a
                      href={resolveAttachmentUrl(msg.attachment.url)}
                      target="_blank"
                      rel="noreferrer"
                      download={msg.attachment.originalName || 'attachment.pdf'}
                      className="flex items-center gap-2 bg-gray-200 dark:bg-gray-700 p-2 rounded-md cursor-pointer mb-2 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
                    >
                      <FileText size={18} className="text-red-500 flex-shrink-0" />
                      <span className="text-sm truncate max-w-[180px]">{msg.attachment.originalName || 'PDF Document'}</span>
                    </a>
                  )}
                  {msg.message && <p>{msg.message}</p>}
                </div>

                <div className="message-time">
                  {formatClock(msg.timestamp)}
                  {msg.pending ? ' · sending' : ''}
                </div>
              </div>
            ))}

            {isAdminTyping && <p className="customer-care-typing">Admin is typing...</p>}
            <div ref={endRef} />
          </div>

          <div className="customer-care-input-wrap chat-input">
            <label className="customer-care-attach-btn" title="Attach file">
              <input
                type="file"
                hidden
                accept="image/*,application/pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                disabled={!isNameLocked}
              />
              <Paperclip size={16} />
            </label>
            <input
              value={text}
              onChange={onInputChange}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  sendMessage()
                }
              }}
              placeholder="Type your message"
              disabled={!isNameLocked}
            />
            {selectedFile && (
              <button type="button" className="customer-care-selected-file" onClick={() => setSelectedFile(null)}>
                <span>{selectedFile.name}</span>
                <XCircle size={14} />
              </button>
            )}
            <button type="button" onClick={sendMessage} disabled={uploadingFile || !isNameLocked}>
              {uploadingFile ? <Loader2 size={16} className="spin" /> : <Send size={16} />}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
