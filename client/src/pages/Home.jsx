import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import ReactSlickLib from 'react-slick'
const Slider = ReactSlickLib.default || ReactSlickLib
import { Star, ChevronDown, ChevronUp, Zap } from 'lucide-react'
import SectionHeader from '../components/SectionHeader'
import { sliderAPI, testimonialAPI, faqAPI } from '../services/api'
import useSiteContent from '../hooks/useSiteContent'
import iconMap from '../utils/contentIcons'


/* ─── Hero Slider ─── */
function HeroSlider({ slides, badge, primaryText, secondaryText }) {
  const settings = {
    dots: true,
    infinite: true,
    speed: 800,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000,
    arrows: true,
    pauseOnHover: false,
  }

  return (
    <div className="relative w-full overflow-hidden">
      <Slider {...settings}>
        {slides.map((slide, idx) => (
          <div key={slide.id || idx} className="relative h-screen min-h-[600px]">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${slide.image || slide.imageUrl || ''})` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30" />
            </div>
            <div className="relative h-full flex items-center">
              <div className="container-max px-4 sm:px-6 lg:px-8">
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8 }}
                  className="max-w-2xl text-white"
                >
                  <motion.span
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="inline-block bg-blue-600/80 text-sm font-semibold px-4 py-1.5 rounded-full mb-4"
                  >
                    {badge}
                  </motion.span>
                  <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-4">
                    {slide.title}
                  </h1>
                  <p className="text-lg md:text-xl text-gray-200 mb-8 leading-relaxed">
                    {slide.subtitle || slide.description}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Link to="/contact" className="btn-primary text-center">
                      {primaryText}
                    </Link>
                    <Link to="/contact" className="btn-secondary text-center border-white text-white hover:bg-white hover:text-blue-600">
                      {secondaryText}
                    </Link>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        ))}
      </Slider>
    </div>
  )
}

/* ─── Why Choose Us ─── */
function WhyChooseUs({ items, title, subtitle }) {
  return (
    <section className="section-padding bg-gray-50 dark:bg-gray-800">
      <div className="container-max">
        <SectionHeader
          title={title}
          subtitle={subtitle}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((item, idx) => {
            const Icon = item.icon || Zap
            return (
              <motion.div
                key={item.id || idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="flip-card h-52"
              >
                <div className="flip-card-inner">
                  <div className="flip-card-front bg-white dark:bg-gray-700 shadow-md flex flex-col items-center justify-center p-8 text-center">
                    <div className="w-14 h-14 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center mb-4">
                      <Icon size={28} className="text-blue-600" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">{item.title}</h3>
                  </div>
                  <div className="flip-card-back bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex flex-col items-center justify-center p-8 text-center">
                    <h3 className="text-lg font-bold mb-3">{item.title}</h3>
                    <p className="text-sm text-blue-100 leading-relaxed">{item.description}</p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ─── Role of Channel Manager ─── */
function RoleSection({ items, title, subtitle }) {
  return (
    <section className="section-padding bg-white dark:bg-gray-900">
      <div className="container-max">
        <SectionHeader
          title={title}
          subtitle={subtitle}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((feature, idx) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="flex gap-4 p-6 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors duration-300"
              >
                <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-600 flex items-center justify-center">
                  <Icon size={22} className="text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{feature.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ─── Testimonials ─── */
function TestimonialSlider({ items, title, subtitle }) {
  const settings = {
    dots: false,
    infinite: true,
    speed: 3500,
    slidesToShow: 3,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 0,
    cssEase: 'linear',
    rtl: true,
    arrows: false,
    pauseOnHover: true,
    adaptiveHeight: true,
    responsive: [
      { breakpoint: 1280, settings: { slidesToShow: 2, rtl: false, speed: 2800 } },
      { breakpoint: 768, settings: { slidesToShow: 1, rtl: false, speed: 2400 } },
    ],
  }

  return (
    <section className="section-padding bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 overflow-hidden">
      <div className="container-max mb-8">
        <SectionHeader
          title={title}
          subtitle={subtitle}
          light
        />
      </div>
      <Slider {...settings}>
        {[...items, ...items].map((item, idx) => (
          <div key={idx} className="h-full px-2 sm:px-3">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4 sm:p-5 lg:p-6 text-white h-full min-h-[220px] sm:min-h-[240px] flex flex-col justify-between">
              <div className="flex gap-1 mb-3 flex-wrap">
                {Array.from({ length: item.rating || 5 }).map((_, i) => (
                  <Star key={i} size={14} fill="#facc15" stroke="none" />
                ))}
              </div>
              <p className="text-sm sm:text-[15px] text-blue-100 leading-relaxed mb-4 line-clamp-4 sm:line-clamp-3">"{item.review}"</p>
              <div className="flex items-center gap-3 mt-auto">
                <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
                  {item.name.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-sm sm:text-[15px] text-white">{item.name}</p>
                  <p className="text-xs sm:text-sm text-blue-200">{item.designation}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </Slider>
    </section>
  )
}

/* ─── FAQ ─── */
function FAQSection({ items, title, subtitle }) {
  const [open, setOpen] = useState(null)

  return (
    <section className="section-padding bg-white dark:bg-gray-900">
      <div className="container-max">
        <SectionHeader
          title={title}
          subtitle={subtitle}
        />
        <div className="max-w-3xl mx-auto space-y-3">
          {items.map((faq, idx) => (
            <motion.div
              key={faq.id || idx}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpen(open === idx ? null : idx)}
                className="w-full flex items-center justify-between px-6 py-4 text-left bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <span className="font-semibold text-gray-900 dark:text-white text-sm">{faq.question}</span>
                {open === idx ? <ChevronUp size={18} className="text-blue-600 shrink-0" /> : <ChevronDown size={18} className="text-gray-400 shrink-0" />}
              </button>
              <AnimatePresence>
                {open === idx && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 leading-relaxed bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── Stats Banner ─── */
function StatsBanner({ stats }) {
  return (
    <section className="bg-blue-600 py-12">
      <div className="container-max px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
          {stats.map((s, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
            >
              <div className="text-4xl font-bold mb-1">{s.value}</div>
              <div className="text-blue-100 text-sm">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─── CTA ─── */
function CTABanner({ title, subtitle, primaryText, secondaryText }) {
  return (
    <section className="section-padding bg-gray-50 dark:bg-gray-800">
      <div className="container-max text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-12 text-white"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{title}</h2>
          <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
            {subtitle}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/contact" className="bg-white text-blue-600 font-semibold px-8 py-3 rounded-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-105">
              {primaryText}
            </Link>
            <Link to="/products" className="border-2 border-white text-white font-semibold px-8 py-3 rounded-lg hover:bg-white hover:text-blue-600 transition-all duration-300">
              {secondaryText}
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ─── Main Component ─── */
export default function Home() {
  const { get } = useSiteContent('home.')
  const [slides, setSlides] = useState([])
  const [testimonials, setTestimonials] = useState([])
  const [faqs, setFaqs] = useState([])
  const [loading, setLoading] = useState(true)

  const withIcons = (items = []) => {
    return items.map((item) => ({ ...item, icon: iconMap[item.icon] || Zap }))
  }

  const whyItems = withIcons(get('home.whyItems', []))
  const roleItems = withIcons(get('home.roleFeatures', []))
  const statsItems = get('home.statsItems', [])

  useEffect(() => {
    async function fetchAll() {
      try {
        const [s, t, f] = await Promise.all([
          sliderAPI.getActive(),
          testimonialAPI.getActive(),
          faqAPI.getActive(),
        ])
        setSlides(Array.isArray(s.data) ? s.data : [])
        setTestimonials(Array.isArray(t.data) ? t.data : [])
        setFaqs(Array.isArray(f.data) ? f.data : [])
      } catch {
        setSlides([])
        setTestimonials([])
        setFaqs([])
      }
      finally { setLoading(false) }
    }
    fetchAll()
  }, [])

  return (
    <div className="pt-16">
      {loading ? (
        <div className="h-screen flex items-center justify-center bg-gray-900">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <HeroSlider
          slides={slides.length ? slides : [{ title: '', subtitle: '', imageUrl: '' }]}
          badge={get('home.heroBadge', '')}
          primaryText={get('home.heroPrimaryCta', '')}
          secondaryText={get('home.heroSecondaryCta', '')}
        />
      )}
      <StatsBanner stats={statsItems} />
      <WhyChooseUs items={whyItems} title={get('home.whyTitle', '')} subtitle={get('home.whySubtitle', '')} />
      <RoleSection items={roleItems} title={get('home.roleTitle', '')} subtitle={get('home.roleSubtitle', '')} />
      <TestimonialSlider items={testimonials} title={get('home.testimonialTitle', '')} subtitle={get('home.testimonialSubtitle', '')} />
      <FAQSection items={faqs} title={get('home.faqTitle', '')} subtitle={get('home.faqSubtitle', '')} />
      <CTABanner
        title={get('home.ctaTitle', '')}
        subtitle={get('home.ctaSubtitle', '')}
        primaryText={get('home.ctaPrimaryText', '')}
        secondaryText={get('home.ctaSecondaryText', '')}
      />
    </div>
  )
}
