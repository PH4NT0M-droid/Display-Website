import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, Zap, Globe, BarChart2, Shield, Clock, DollarSign } from 'lucide-react'
import SectionHeader from '../components/SectionHeader'
import { productAPI } from '../services/api'
import useSiteContent from '../hooks/useSiteContent'

const ICONS = [Globe, Zap, BarChart2, Shield, Clock, DollarSign]

export default function Products() {
  const [sections, setSections] = useState([])
  const { get } = useSiteContent('products.')

  useEffect(() => {
    productAPI
      .getAll()
      .then((r) => setSections(Array.isArray(r.data) ? r.data : []))
      .catch(() => setSections([]))
  }, [])

  return (
    <div className="pt-16">
      {/* Hero */}
      <section className="section-padding bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white">
        <div className="container-max text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="inline-block bg-blue-500/40 text-sm font-semibold px-4 py-1.5 rounded-full mb-4">{get('products.heroBadge', '')}</span>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">{get('products.heroTitle', '')}</h1>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto mb-8">{get('products.heroSubtitle', '')}</p>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="section-padding bg-white dark:bg-gray-900">
        <div className="container-max">
          <SectionHeader title={get('products.featuresTitle', '')} subtitle={get('products.featuresSubtitle', '')} />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sections.map((f, i) => {
              const Icon = ICONS[i % ICONS.length]
              return (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="p-6 rounded-xl bg-gray-50 dark:bg-gray-800 card-hover">
                <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center mb-4"><Icon size={22} className="text-white" /></div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{f.content}</p>
              </motion.div>
            )})}
          </div>
        </div>
      </section>

      {/* Why Choose */}
      <section className="section-padding bg-gray-50 dark:bg-gray-800">
        <div className="container-max">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl font-bold gradient-text mb-4">{get('products.whyTitle', '')}</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">{get('products.whySubtitle', '')}</p>
              {(sections.flatMap(item => item.features || [])).slice(0, 8).map((item, i) => (
                <div key={i} className="flex items-center gap-3 mb-3">
                  <CheckCircle size={18} className="text-green-500 shrink-0" />
                  <span className="text-gray-700 dark:text-gray-300 text-sm">{item}</span>
                </div>
              ))}
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="rounded-2xl overflow-hidden shadow-2xl">
              <img src={sections[0]?.imageUrl || ''} alt={sections[0]?.title || 'Product'} className="w-full h-80 object-cover" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Sections */}
      <section className="section-padding bg-white dark:bg-gray-900">
        <div className="container-max">
          <SectionHeader title={get('products.sectionsTitle', '')} subtitle={get('products.sectionsSubtitle', '')} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sections.map((item, i) => (
              <motion.div key={item._id || i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                className="p-6 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                <p className="text-xs uppercase tracking-wide text-blue-600 mb-1">{item.section}</p>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{item.content}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
