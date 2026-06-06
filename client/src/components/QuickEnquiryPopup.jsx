import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, MessageSquare } from 'lucide-react'
import { quickEnquiryAPI } from '../services/api'
import toast from 'react-hot-toast'
import useSiteContent from '../hooks/useSiteContent'

export default function QuickEnquiryPopup() {
  const { get } = useSiteContent('quickEnquiry.')
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', mobile: '', email: '', remarks: '' })

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.name || !form.mobile) return toast.error('Name and mobile are required')
    setLoading(true)
    try {
      await quickEnquiryAPI.submit(form)
      toast.success('Enquiry submitted! We will contact you soon.')
      setForm({ name: '', mobile: '', email: '', remarks: '' })
      setOpen(false)
    } catch {
      toast.error('Failed to submit. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Desktop floating vertical strip button */}
      <div className="hidden lg:block fixed right-0 top-[40%] -translate-y-1/2 z-40">
        <motion.button
          onClick={() => setOpen(true)}
          whileHover={{ scale: 1.05 }}
          className="quick-enquiry-btn blink-btn bg-blue-600 text-white shadow-2xl hover:shadow-blue-400/40 transition-all duration-300"
          aria-label="Quick Enquiry"
        >
          <MessageSquare size={16} className="shrink-0" />
          <span>
            Q<br />
            U<br />
            I<br />
            C<br />
            K<br />
            <br />
            E<br />
            N<br />
            Q<br />
            U<br />
            I<br />
            R<br />
            Y
          </span>
        </motion.button>
      </div>

      {/* Mobile/Tablet floating quick enquiry button above scroll-to-top */}
      <div className="lg:hidden fixed bottom-22 right-6 z-40">
        <motion.button
          onClick={() => setOpen(true)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          className="blink-btn bg-blue-600 text-white p-3 rounded-full shadow-2xl hover:shadow-blue-400/50 transition-all duration-300"
          aria-label="Quick Enquiry"
        >
          <MessageSquare size={20} />
        </motion.button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
            onClick={() => setOpen(false)}
          >
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 40 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={e => e.stopPropagation()}
              className="relative bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-2xl p-3 sm:p-4 md:p-5 lg:p-8 w-full max-w-sm sm:max-w-md"
            >
              <button
                onClick={() => setOpen(false)}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
              >
                <X size={20} />
              </button>

              <div className="mb-3 sm:mb-4 md:mb-5">
                <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white">{get('quickEnquiry.title', '')}</h3>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">{get('quickEnquiry.subtitle', '')}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-2.5 sm:space-y-3 md:space-y-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{get('quickEnquiry.nameLabel', '')}</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-3 sm:px-4 py-1.5 sm:py-2 md:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{get('quickEnquiry.mobileLabel', '')}</label>
                  <input
                    name="mobile"
                    value={form.mobile}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-3 sm:px-4 py-1.5 sm:py-2 md:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{get('quickEnquiry.emailLabel', '')}</label>
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-3 sm:px-4 py-1.5 sm:py-2 md:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{get('quickEnquiry.remarksLabel', '')}</label>
                  <textarea
                    name="remarks"
                    value={form.remarks}
                    onChange={handleChange}
                    rows={2}
                    className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-3 sm:px-4 py-1.5 sm:py-2 md:py-2.5 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Your query or message..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full text-center text-sm sm:text-base py-2 sm:py-2.5 md:py-3 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? get('quickEnquiry.submittingText', '') : get('quickEnquiry.submitText', '')}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
