import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Briefcase, Clock, DollarSign, Users, X } from 'lucide-react'
import SectionHeader from '../components/SectionHeader'
import { jobAPI } from '../services/api'
import { SkeletonCard } from '../components/SkeletonLoader'
import toast from 'react-hot-toast'
import useSiteContent from '../hooks/useSiteContent'

const TYPE_COLORS = { 'Full-Time': 'bg-green-100 text-green-700', 'Part-Time': 'bg-yellow-100 text-yellow-700', 'Internship': 'bg-blue-100 text-blue-700' }

export default function WorkWithUs() {
  const { get } = useSiteContent('careers.')
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', letter: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    jobAPI
      .getActive()
      .then((r) => setJobs(Array.isArray(r.data) ? r.data : []))
      .catch(() => setJobs([]))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async e => {
    e.preventDefault()
    setSubmitting(true)
    setTimeout(() => { toast.success('Application submitted!'); setSelected(null); setForm({ name: '', email: '', phone: '', letter: '' }); setSubmitting(false) }, 1000)
  }

  return (
    <div className="pt-16">
      <section className="section-padding bg-gradient-to-br from-blue-900 to-indigo-900 text-white text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{get('careers.heroTitle', '')}</h1>
          <p className="text-blue-100 text-xl max-w-2xl mx-auto">{get('careers.heroSubtitle', '')}</p>
        </motion.div>
      </section>

      <section className="section-padding bg-white dark:bg-gray-900">
        <div className="container-max">
          <SectionHeader title={get('careers.openTitle', '')} subtitle={get('careers.openSubtitle', '')} />
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{[1,2,3].map(i => <SkeletonCard key={i} />)}</div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-20 text-gray-500 dark:text-gray-400">
              <Briefcase size={48} className="mx-auto mb-4 opacity-40" />
              <p className="text-xl font-semibold">{get('careers.emptyTitle', '')}</p>
              <p className="text-sm mt-2">{get('careers.emptySubtitle', '')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job, i) => (
                <motion.div key={job._id || i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 card-hover">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-bold text-gray-900 dark:text-white text-lg">{job.title}</h3>
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${TYPE_COLORS[job.jobType] || 'bg-gray-100 text-gray-600'}`}>{job.jobType}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{job.description}</p>
                  <div className="flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400 mb-4">
                    <span className="flex items-center gap-1"><Clock size={12} />{job.experience}</span>
                    <span className="flex items-center gap-1"><DollarSign size={12} />{job.salaryRange}</span>
                    <span className="flex items-center gap-1"><Users size={12} />{job.openings} openings</span>
                  </div>
                  <button onClick={() => setSelected(job)} className="btn-primary w-full text-sm py-2">Apply Now</button>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={e => e.stopPropagation()}
              className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 w-full max-w-md">
              <button onClick={() => setSelected(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={20} /></button>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Apply for {selected.title}</h3>
              <p className="text-sm text-gray-500 mb-6">{selected.jobType} · {selected.experience}</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                {[['name','Name *','text'],['email','Email *','email'],['phone','Phone *','tel']].map(([n,l,t]) => (
                  <div key={n}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{l}</label>
                    <input type={t} required value={form[n]} onChange={e => setForm(p => ({...p,[n]:e.target.value}))}
                      className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cover Letter</label>
                  <textarea rows={4} value={form.letter} onChange={e => setForm(p => ({...p,letter:e.target.value}))}
                    className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full disabled:opacity-60">{submitting ? 'Submitting...' : 'Submit Application'}</button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
