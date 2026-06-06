import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuth } from './context/AuthContext'

import Header from './components/Header'
import Footer from './components/Footer'
import QuickEnquiryPopup from './components/QuickEnquiryPopup'
import ScrollToTop from './components/ScrollToTop'
import CustomerCareChat from './components/chat/CustomerCareChat'

import Home from './pages/Home'
import Products from './pages/Products'
import Company from './pages/Company'
import WorkWithUs from './pages/WorkWithUs'
import Contact from './pages/Contact'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'

function ProtectedRoute({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/admin" replace />
}

function PublicLayout({ children }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <QuickEnquiryPopup />
      <CustomerCareChat />
      <ScrollToTop />
    </>
  )
}

export default function App() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        {/* Admin routes */}
        <Route path="/admin" element={<AdminLogin />} />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Public routes */}
        <Route
          path="/"
          element={
            <PublicLayout>
              <Home />
            </PublicLayout>
          }
        />
        <Route
          path="/products"
          element={
            <PublicLayout>
              <Products />
            </PublicLayout>
          }
        />
        <Route
          path="/company"
          element={
            <PublicLayout>
              <Company />
            </PublicLayout>
          }
        />
        <Route
          path="/careers"
          element={
            <PublicLayout>
              <WorkWithUs />
            </PublicLayout>
          }
        />
        <Route
          path="/contact"
          element={
            <PublicLayout>
              <Contact />
            </PublicLayout>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
