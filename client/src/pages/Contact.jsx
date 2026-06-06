import { useState } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Mail, Phone, Globe } from 'lucide-react'
import { contactAPI } from '../services/api'
import toast from 'react-hot-toast'
import useSiteContent from '../hooks/useSiteContent'

const CONTACT_ICONS = { MapPin, Mail, Phone, Globe }

export default function Contact() {
  const { get } = useSiteContent('contact.')
  const [form, setForm] = useState({ name: '', mobile: '', email: '', department: 'General', message: '' })
  const [loading, setLoading] = useState(false)
  const depts = get('contact.departments', [])
  const infoItems = get('contact.infoItems', [])

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      await contactAPI.submit(form)
      toast.success('Message sent! We\'ll get back to you soon.')
      setForm({ name: '', mobile: '', email: '', department: 'General', message: '' })
    } catch { toast.error('Failed to send. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <div className="pt-16">
      <section className="section-padding bg-gradient-to-br from-blue-900 to-indigo-900 text-white text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{get('contact.heroTitle', '')}</h1>
          <p className="text-blue-100 text-xl max-w-2xl mx-auto">{get('contact.heroSubtitle', '')}</p>
        </motion.div>
      </section>

      <section className="section-padding bg-white dark:bg-gray-900">
        <div className="container-max">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{get('contact.formTitle', '')}</h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                {[['name','Full Name *','text'],['mobile','Mobile *','tel'],['email','Email *','email']].map(([n,l,t]) => (
                  <div key={n}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{l}</label>
                    <input type={t} required value={form[n]} onChange={e => setForm(p=>({...p,[n]:e.target.value}))}
                      className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department</label>
                  <select value={form.department} onChange={e => setForm(p=>({...p,department:e.target.value}))}
                    className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {depts.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message *</label>
                  <textarea required rows={5} value={form.message} onChange={e => setForm(p=>({...p,message:e.target.value}))}
                    className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">{loading ? 'Sending...' : 'Send Message'}</button>
              </form>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{get('contact.infoTitle', '')}</h2>
              <div className="space-y-6">
                {infoItems.map(({ icon, label, value }, i) => {
                  const Icon = CONTACT_ICONS[icon] || MapPin
                  return (
                  <div key={i} className="flex gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800">
                    <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center shrink-0"><Icon size={20} className="text-white" /></div>
                    <div>
                      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{value}</p>
                    </div>
                  </div>
                )})}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  )
}
