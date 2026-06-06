import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import SectionHeader from '../components/SectionHeader'
import { companyAPI } from '../services/api'
import useSiteContent from '../hooks/useSiteContent'

const SECTION_ORDER = ['about', 'vision', 'mission', 'founder']

export default function Company() {
  const { get } = useSiteContent('company.')
  const [sections, setSections] = useState([])

  useEffect(() => {
    companyAPI
      .getAll()
      .then((r) => {
        const sorted = (Array.isArray(r.data) ? r.data : []).sort(
          (a, b) => SECTION_ORDER.indexOf(a.section) - SECTION_ORDER.indexOf(b.section)
        )
        setSections(sorted)
      })
      .catch(() => setSections([]))
  }, [])

  return (
    <div className="pt-16">
      <section className="section-padding bg-gradient-to-br from-blue-900 to-indigo-900 text-white text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{get('company.heroTitle', '')}</h1>
          <p className="text-blue-100 text-xl max-w-2xl mx-auto">{get('company.heroSubtitle', '')}</p>
        </motion.div>
      </section>
      <div className="bg-white dark:bg-gray-900">
        {sections.length === 0 && (
          <section className="section-padding">
            <div className="container-max text-center text-gray-500 dark:text-gray-400">
              {get('company.emptyStateText', '')}
            </div>
          </section>
        )}
        {sections.map((sec, idx) => (
          <section key={idx} className="section-padding">
            <div className="container-max">
              <div className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${idx % 2 === 1 ? 'lg:flex-row-reverse' : ''}`}>
                <motion.div initial={{ opacity: 0, x: idx % 2 === 0 ? -30 : 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className={idx % 2 === 1 ? 'lg:order-2' : ''}>
                  <h2 className="text-3xl font-bold gradient-text mb-4">{sec.title}</h2>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-lg">{sec.content}</p>
                </motion.div>
                <motion.div initial={{ opacity: 0, x: idx % 2 === 0 ? 30 : -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className={`rounded-2xl overflow-hidden shadow-xl ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                  <img src={sec.image || sec.imageUrl} alt={sec.title} className="w-full h-72 object-cover" />
                </motion.div>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
