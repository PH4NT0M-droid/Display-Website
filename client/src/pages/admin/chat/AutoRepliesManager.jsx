import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { autoReplyAPI } from '../../../services/api'

const initialForm = { keyword: '', responseMessage: '', isActive: true }

export default function AutoRepliesManager() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(initialForm)

  const load = async () => {
    try {
      const res = await autoReplyAPI.getAll()
      setRows(res.data || [])
    } catch {
      toast.error('Failed to load auto replies')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleCreate = async (event) => {
    event.preventDefault()
    const keyword = form.keyword.trim().toLowerCase()
    const responseMessage = form.responseMessage.trim()
    if (!keyword || !responseMessage) return

    try {
      await autoReplyAPI.create({ keyword, responseMessage, isActive: form.isActive })
      toast.success('Auto reply saved')
      setForm(initialForm)
      load()
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Error saving auto reply')
    }
  }

  const handleToggle = async (row) => {
    try {
      await autoReplyAPI.update(row._id, { isActive: !row.isActive })
      load()
    } catch {
      toast.error('Failed to update auto reply')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this auto reply rule?')) return
    try {
      await autoReplyAPI.delete(id)
      toast.success('Auto reply deleted')
      load()
    } catch {
      toast.error('Failed to delete auto reply')
    }
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-3 sm:gap-4 lg:gap-5">
      <section className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Auto Reply Rules</h2>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm min-w-[680px]">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left p-3 text-gray-600 dark:text-gray-300">Keyword</th>
                <th className="text-left p-3 text-gray-600 dark:text-gray-300">Response</th>
                <th className="text-left p-3 text-gray-600 dark:text-gray-300">Status</th>
                <th className="text-right p-3 text-gray-600 dark:text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!loading && !rows.length && (
                <tr>
                  <td className="p-4 text-gray-500 dark:text-gray-400" colSpan={4}>No auto reply rules created yet.</td>
                </tr>
              )}

              {rows.map((row) => (
                <tr key={row._id} className="border-b border-gray-100 dark:border-gray-800">
                  <td className="p-3 font-medium text-gray-900 dark:text-white">{row.keyword}</td>
                  <td className="p-3 text-gray-700 dark:text-gray-300 max-w-[420px] truncate">{row.responseMessage}</td>
                  <td className="p-3">
                    <button
                      className={`text-xs px-2 py-1 rounded-full ${
                        row.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                      }`}
                      onClick={() => handleToggle(row)}
                    >
                      {row.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="p-3 text-right">
                    <button onClick={() => handleDelete(row._id)} className="p-1.5 rounded-md text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden space-y-3 p-3">
          {!loading && !rows.length && (
            <div className="text-sm text-gray-500 dark:text-gray-400">No auto reply rules created yet.</div>
          )}

          {rows.map((row) => (
            <div key={row._id} className="rounded-xl border border-gray-200 dark:border-gray-700 p-3">
              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1">Keyword</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">{row.keyword}</p>

              <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1">Response</p>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 whitespace-pre-wrap break-words">{row.responseMessage}</p>

              <div className="flex items-center justify-between">
                <button
                  className={`text-xs px-2 py-1 rounded-full ${
                    row.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                  }`}
                  onClick={() => handleToggle(row)}
                >
                  {row.isActive ? 'Active' : 'Disabled'}
                </button>
                <button onClick={() => handleDelete(row._id)} className="p-2 rounded-md text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border border-gray-200 dark:border-gray-700 rounded-xl p-3 sm:p-4">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Add New Auto Reply</h3>
        <form className="space-y-3" onSubmit={handleCreate}>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Keyword</label>
            <input
              className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-lg px-3 py-2 text-sm"
              placeholder="e.g. price"
              value={form.keyword}
              onChange={(e) => setForm((f) => ({ ...f, keyword: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1">Response Message</label>
            <textarea
              rows={6}
              className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 rounded-lg px-3 py-2 text-sm resize-none"
              placeholder="Type auto response"
              value={form.responseMessage}
              onChange={(e) => setForm((f) => ({ ...f, responseMessage: e.target.value }))}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
            />
            Enabled
          </label>
          <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2">
            <Plus size={14} /> Save Rule
          </button>
        </form>

        <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
          Auto reply works only when no admin is online. If no keyword matches, fallback response is sent automatically.
        </p>
      </section>
    </div>
  )
}
