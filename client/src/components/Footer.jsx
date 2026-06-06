import { Link } from 'react-router-dom'
import { FaLinkedinIn, FaTwitter, FaFacebookF, FaInstagram } from 'react-icons/fa'
import { MapPin, Mail, Globe, Phone } from 'lucide-react'
import useSiteContent from '../hooks/useSiteContent'

const CONTACT_ICONS = { MapPin, Mail, Globe, Phone }

const QUICK_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/company', label: 'Company' },
  { to: '/careers', label: 'Work With Us' },
  { to: '/contact', label: 'Contact' },
]

const SOCIALS = [
  { icon: FaLinkedinIn, href: '#', label: 'LinkedIn' },
  { icon: FaTwitter, href: '#', label: 'Twitter' },
  { icon: FaFacebookF, href: '#', label: 'Facebook' },
  { icon: FaInstagram, href: '#', label: 'Instagram' },
]

export default function Footer() {
  const { get } = useSiteContent()
  const quickLinks = get('header.navLinks', QUICK_LINKS)
  const brandText = get('footer.brandText', '')
  const description = get('footer.description', '')
  const quickLinksTitle = get('footer.quickLinksTitle', '')
  const contactTitle = get('footer.contactTitle', '')
  const contactItems = get('footer.contactItems', [])
  const privacyText = get('footer.privacyText', '')
  const termsText = get('footer.termsText', '')

  return (
    <footer className="bg-gray-900 text-gray-300 pt-16 pb-8">
      <div className="container-max px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">R</span>
              </div>
              <span className="text-xl font-bold text-white">{brandText}</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-sm mb-6">
              {description}
            </p>
            <div className="flex gap-3">
              {SOCIALS.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-blue-600 flex items-center justify-center text-gray-400 hover:text-white transition-all duration-300"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">{quickLinksTitle}</h4>
            <ul className="space-y-2">
              {quickLinks.map(link => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-gray-400 hover:text-blue-400 text-sm transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">{contactTitle}</h4>
            <ul className="space-y-3 text-sm">
              {contactItems.map((item, idx) => {
                const Icon = CONTACT_ICONS[item.icon] || MapPin
                const isEmail = item.label === 'Email'
                const isPhone = item.label === 'Phone'
                const href = isEmail ? `mailto:${item.value}` : isPhone ? `tel:${String(item.value).replace(/\s+/g, '')}` : item.label === 'Website' ? `https://${item.value}` : null
                return (
                  <li key={idx} className="flex items-start gap-2 text-gray-400">
                    <Icon size={15} className="mt-0.5 text-blue-500 shrink-0" />
                    {href ? <a href={href} className="hover:text-blue-400 transition-colors">{item.value}</a> : <span>{item.value}</span>}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} Restorax. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-gray-300 transition-colors">{privacyText}</a>
            <a href="#" className="hover:text-gray-300 transition-colors">{termsText}</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
