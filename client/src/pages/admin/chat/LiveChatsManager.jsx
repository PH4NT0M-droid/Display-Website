import { useEffect, useMemo, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { Loader2, MessageCircle, SendHorizontal, Paperclip, XCircle, Headset, FileText } from 'lucide-react'
import { chatAPI } from '../../../services/api'
import { useAuth } from '../../../context/AuthContext'

const DEFAULT_SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'
const CHAT_STATUSES = ['Pending', 'In Progress', 'Complete']

const statusBadgeClass = (status) => {
  if (status === 'In Progress') return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
  if (status === 'Complete') return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
  return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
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

const formatTime = (value) => (value ? new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '')
const messageKey = (msg) => msg._id || msg.clientMessageId || `${msg.sender}:${msg.timestamp}:${msg.message}`

const mergeMessages = (prev, incoming) => {
  const map = new Map(prev.map((m) => [messageKey(m), m]))
  for (const msg of incoming) {
    if (msg.clientMessageId) {
      for (const [key, value] of map.entries()) {
        if (value.clientMessageId === msg.clientMessageId) map.delete(key)
      }
    }
    map.set(messageKey(msg), { ...map.get(messageKey(msg)), ...msg, pending: false })
  }
  return Array.from(map.values()).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
}

export default function LiveChatsManager() {
  const { token } = useAuth()
  const [chats, setChats] = useState([])
  const [selectedUserId, setSelectedUserId] = useState('')
  const [messages, setMessages] = useState([])
  const [loadingList, setLoadingList] = useState(true)
  const [loadingChat, setLoadingChat] = useState(false)
  const [reply, setReply] = useState('')
  const [replyFile, setReplyFile] = useState(null)
  const [uploadingReply, setUploadingReply] = useState(false)
  const [typingUserId, setTypingUserId] = useState('')

  const socketRef = useRef(null)
  const endRef = useRef(null)
  const typingTimeoutRef = useRef(null)
  const adminTypingTimeoutRef = useRef(null)
  const selectedUserRef = useRef('')

  useEffect(() => {
    selectedUserRef.current = selectedUserId
  }, [selectedUserId])

  const selectedChat = useMemo(() => chats.find((c) => c.userId === selectedUserId), [chats, selectedUserId])

  useEffect(() => {
    if (selectedUserId && !chats.find((chat) => chat.userId === selectedUserId)) {
      setSelectedUserId(chats[0]?.userId || '')
    }
  }, [chats, selectedUserId])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        const res = await chatAPI.getAllAdmin()
        if (!mounted) return
        const list = res.data || []
        setChats(list)
        if (!selectedUserId && list.length) setSelectedUserId(list[0].userId)
      } finally {
        if (mounted) setLoadingList(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    if (!selectedUserId) {
      setMessages([])
      return
    }

    let mounted = true
    setLoadingChat(true)
    chatAPI
      .getByUserId(selectedUserId)
      .then((res) => {
        if (!mounted) return
        setMessages(res.data?.messages || [])
        chatAPI.markAdminRead(selectedUserId).catch(() => {})
      })
      .finally(() => {
        if (mounted) setLoadingChat(false)
      })

    return () => {
      mounted = false
    }
  }, [selectedUserId])

  useEffect(() => {
    if (!token) return

    const socket = io(DEFAULT_SOCKET_URL, {
      transports: ['websocket', 'polling'],
      auth: {
        role: 'admin',
        token,
      },
    })
    socketRef.current = socket

    socket.on('chat:list_update', (list = []) => {
      setChats(list)
      if (!selectedUserId && list.length) setSelectedUserId(list[0].userId)
    })

    socket.on('chat:new_message', ({ userId, message }) => {
      if (!userId || !message) return
      if (userId === selectedUserRef.current) {
        setMessages((prev) => mergeMessages(prev, [message]))
        chatAPI.markAdminRead(userId).catch(() => {})
      }
    })

    socket.on('chat:user_typing', ({ userId, isTyping }) => {
      if (!isTyping) {
        setTypingUserId((current) => (current === userId ? '' : current))
        return
      }
      setTypingUserId(userId)
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = setTimeout(() => setTypingUserId(''), 1200)
    })

    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
      if (adminTypingTimeoutRef.current) clearTimeout(adminTypingTimeoutRef.current)
      socket.disconnect()
    }
  }, [token])

  const sendReply = () => {
    if (!selectedUserId) return
    const message = reply.trim()
    if (!message && !replyFile) return

    const clientMessageId = `admin_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
    const optimistic = {
      sender: 'admin',
      message,
      timestamp: new Date().toISOString(),
      clientMessageId,
      pending: true,
    }

    const pushReply = (attachment) => {
      const payload = { userId: selectedUserId, message, clientMessageId, attachment }
      setMessages((prev) => mergeMessages(prev, [attachment ? { ...optimistic, attachment } : optimistic]))
      socketRef.current?.emit('admin_reply', payload, (ack) => {
        if (!ack?.ok || !ack.data) return
        setMessages((prev) => mergeMessages(prev, [ack.data]))
      })
    }

    const finalizeReply = (attachment) => {
      setReply('')
      setReplyFile(null)
      pushReply(attachment)
    }

    if (replyFile) {
      setUploadingReply(true)
      chatAPI
        .uploadAttachment(selectedUserId, replyFile)
        .then((res) => {
          console.log('Admin attachment upload response:', res.data)
          finalizeReply(res.data)
        })
        .catch((err) => {
          console.error('Admin attachment upload failed:', err)
          setMessages((prev) => prev.filter((msg) => !msg.pending || msg.clientMessageId !== clientMessageId))
        })
        .finally(() => setUploadingReply(false))
      return
    }

    finalizeReply(undefined)
  }

  const setChatStatus = async (status) => {
    if (!selectedChat?._id) return
    await chatAPI.updateStatus(selectedChat._id, status)
    const res = await chatAPI.getAllAdmin()
    setChats(res.data || [])
  }

  const deleteSelectedChat = async () => {
    if (!selectedChat?._id) return
    if (!confirm('Delete this chat and close the case?')) return
    await chatAPI.deleteChat(selectedChat._id)
    const res = await chatAPI.getAllAdmin()
    setChats(res.data || [])
    setSelectedUserId(res.data?.[0]?.userId || '')
  }

  const emitAdminTyping = () => {
    socketRef.current?.emit('admin_typing', { userId: selectedUserId, isTyping: true })
    if (adminTypingTimeoutRef.current) clearTimeout(adminTypingTimeoutRef.current)
    adminTypingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit('admin_typing', { userId: selectedUserId, isTyping: false })
    }, 500)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-3 sm:gap-4 lg:gap-5 min-h-[72vh]">
      <section className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Active Conversations</h2>
          <span className="text-xs text-gray-500 dark:text-gray-400">{chats.length} chats</span>
        </div>
        <div className="max-h-[42vh] sm:max-h-[50vh] lg:max-h-[70vh] overflow-y-auto">
          {loadingList && (
            <div className="p-4 text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
              <Loader2 size={14} className="animate-spin" /> Loading chats...
            </div>
          )}

          {!loadingList && !chats.length && (
            <div className="p-4 text-sm text-gray-500 dark:text-gray-400">No active chats yet.</div>
          )}

          {chats.map((chat) => (
            <button
              key={chat.userId}
              onClick={() => setSelectedUserId(chat.userId)}
              className={`w-full text-left px-4 py-3 border-b border-gray-100 dark:border-gray-800 transition-colors ${
                selectedUserId === chat.userId
                  ? 'bg-blue-50 dark:bg-blue-900/25'
                  : 'hover:bg-gray-50 dark:hover:bg-gray-800/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{chat.userName || chat.userId}</p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">User ID: {chat.userId}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{chat.userEmail || 'No email provided'}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${chat.isUserOnline ? 'bg-green-500' : 'bg-gray-400'}`}
                    title={chat.isUserOnline ? 'Online' : 'Offline'}
                  />
                  <span className={`text-[11px] px-2 py-0.5 rounded-full ${statusBadgeClass(chat.status)}`}>{chat.status}</span>
                  {chat.unreadForAdmin > 0 && (
                    <span className="text-[11px] bg-red-500 text-white rounded-full px-1.5 py-0.5">{chat.unreadForAdmin}</span>
                  )}
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 truncate">{chat.lastMessage?.message || 'No messages yet'}</p>
              <p className="text-[11px] text-gray-400 mt-1">
                Last seen: {chat.lastMessageAt ? new Date(chat.lastMessageAt).toLocaleString() : '—'}
              </p>
            </button>
          ))}
        </div>
      </section>

      <section className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden flex flex-col min-h-[56vh]">
        <div className="px-3 sm:px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-start sm:items-center justify-between gap-3">
          {selectedChat ? (
            <>
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{selectedChat.userName || selectedChat.userId}</h3>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">User ID: {selectedChat.userId}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{selectedChat.userEmail || 'No email provided'}</p>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <select
                  className="text-xs rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-2 py-1 w-full sm:w-auto"
                  value={selectedChat.status}
                  onChange={(e) => setChatStatus(e.target.value)}
                >
                  {CHAT_STATUSES.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
                <button
                  className="text-xs px-2 py-1 rounded-md bg-red-100 dark:bg-red-900/20 text-red-600 w-full sm:w-auto"
                  onClick={deleteSelectedChat}
                >
                  Delete Chat
                </button>
              </div>
            </>
          ) : (
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Select a chat to begin</h3>
          )}
        </div>

        <div className="flex-1 p-3 sm:p-4 overflow-y-auto bg-slate-50 dark:bg-slate-900/30">
          {loadingChat && (
            <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
              <Loader2 size={14} className="animate-spin" /> Loading messages...
            </div>
          )}

          {!loadingChat && !selectedUserId && (
            <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400 text-sm">
              <MessageCircle size={16} className="mr-2" /> Pick a conversation from the left panel.
            </div>
          )}

          {!loadingChat && selectedUserId && messages.map((msg) => (
            <div
              key={messageKey(msg)}
              className={`flex flex-col mb-4 ${msg.sender === 'admin' ? 'items-end' : 'items-start'}`}
            >
              <div className={`mb-1 px-2 text-xs font-semibold inline-flex items-center gap-1 ${msg.sender === 'admin' ? 'text-blue-500' : 'text-gray-500 dark:text-gray-400'}`}>
                {msg.sender === 'user' ? (
                  <span>{msg.userName || selectedChat?.userName || 'Guest'}</span>
                ) : (
                  <>
                    <Headset size={14} />
                    <span>Support</span>
                  </>
                )}
              </div>

              <div className="flex flex-col max-w-[85vw] sm:max-w-[70vw] lg:max-w-[280px]">
                <div
                  className={`px-4 py-2 rounded-xl text-sm ${
                    msg.sender === 'admin'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-gray-700 text-white rounded-bl-sm'
                  }`}
                >
                  {Boolean(msg?.attachment?.url) && msg.attachment.kind === 'image' && (
                    <img
                      src={resolveAttachmentUrl(msg.attachment.url)}
                      alt={msg.attachment.originalName || 'attachment'}
                      className="max-h-48 rounded-lg object-cover mb-2 cursor-pointer hover:opacity-90 transition"
                      onClick={() => window.open(resolveAttachmentUrl(msg.attachment.url), '_blank')}
                    />
                  )}
                  {Boolean(msg?.attachment?.url) && isPdfAttachment(msg.attachment) && (
                    <a
                      href={resolveAttachmentUrl(msg.attachment.url)}
                      target="_blank"
                      rel="noreferrer"
                      download={msg.attachment.originalName || 'attachment.pdf'}
                      className="flex items-center gap-2 bg-white/15 hover:bg-white/20 rounded-lg px-3 py-2 mb-2 cursor-pointer transition"
                    >
                      <FileText size={18} className="flex-shrink-0" />
                      <span className="text-sm truncate max-w-[180px]">{msg.attachment.originalName || 'PDF'}</span>
                    </a>
                  )}
                  {msg.message && <p className="whitespace-pre-wrap break-words">{msg.message}</p>}
                </div>

                <div className={`text-[10px] mt-1 px-1 opacity-60 ${msg.sender === 'admin' ? 'text-right' : 'text-left'}`}>
                  {formatTime(msg.timestamp)}
                  {msg.pending ? ' · sending' : ''}
                </div>
              </div>
            </div>
          ))}

          {typingUserId && typingUserId === selectedUserId && (
            <p className="text-xs text-gray-500 dark:text-gray-400">User is typing...</p>
          )}
          <div ref={endRef} />
        </div>

        <div className="p-2 sm:p-3 border-t border-gray-200 dark:border-gray-700 flex flex-wrap sm:flex-nowrap items-center gap-2">
          <label className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-300 dark:border-gray-600 cursor-pointer bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-200" title="Attach file">
            <input
              type="file"
              hidden
              accept="image/*,application/pdf"
              onChange={(e) => setReplyFile(e.target.files?.[0] || null)}
            />
            <Paperclip size={15} />
          </label>
          <input
            className="w-full sm:flex-1 order-3 sm:order-none border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-lg px-3 py-2 text-sm"
            placeholder="Type a reply"
            value={reply}
            onChange={(e) => {
              setReply(e.target.value)
              emitAdminTyping()
            }}
            onBlur={() => socketRef.current?.emit('admin_typing', { userId: selectedUserId, isTyping: false })}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                sendReply()
              }
            }}
            disabled={!selectedUserId}
          />
          {replyFile && (
            <button
              type="button"
              className="text-xs flex items-center gap-1 px-2 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-200 max-w-full"
              onClick={() => setReplyFile(null)}
            >
              <XCircle size={13} /> <span className="truncate max-w-[180px] sm:max-w-[240px]">{replyFile.name}</span>
            </button>
          )}
          <button className="btn-primary !px-4 !py-2" onClick={sendReply} disabled={!selectedUserId || uploadingReply}>
            {uploadingReply ? <Loader2 size={16} className="animate-spin" /> : <SendHorizontal size={16} />}
          </button>
        </div>
      </section>
    </div>
  )
}
