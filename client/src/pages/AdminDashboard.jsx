import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { io } from 'socket.io-client'
import {
  LayoutDashboard, Image, MessageSquare, HelpCircle, Briefcase,
  Mail, Zap, Building, Package, LogOut, Menu, X, Trash2, Edit, Plus, Star, FileText, Eye, Bell
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { sliderAPI, testimonialAPI, faqAPI, jobAPI, contactAPI, quickEnquiryAPI, companyAPI, productAPI, contentAPI, uploadAPI, notificationsAPI } from '../services/api'
import { SkeletonRow } from '../components/SkeletonLoader'
import toast from 'react-hot-toast'
import LiveChatsManager from './admin/chat/LiveChatsManager'
import AutoRepliesManager from './admin/chat/AutoRepliesManager'

const DEFAULT_SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

const NAV = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'slides', label: 'Hero Slides', icon: Image },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquare },
  { id: 'faqs', label: 'FAQs', icon: HelpCircle },
  { id: 'jobs', label: 'Jobs/Careers', icon: Briefcase },
  { id: 'contact', label: 'Contact Enquiries', icon: Mail },
  { id: 'quickenquiry', label: 'Quick Enquiries', icon: Zap },
  { id: 'company', label: 'Company Content', icon: Building },
  { id: 'products', label: 'Products Content', icon: Package },
  { id: 'sitecontent', label: 'Site Content CMS', icon: FileText },
  { id: 'livechats', label: 'Live Chats', icon: MessageSquare },
  { id: 'autoreplies', label: 'Auto Replies', icon: Zap },
]

/* ─── Generic Table ─── */
function DataTable({ columns, rows, onEdit, onDelete, onView, loading }) {
  if (loading) return <div className="space-y-2">{[1,2,3,4].map(i=><SkeletonRow key={i}/>)}</div>
  if (!rows?.length) return <p className="text-gray-500 dark:text-gray-400 text-sm py-8 text-center">No records found.</p>
  return (
    <>
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm min-w-[720px]">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              {columns.map(c => <th key={c.key} className="text-left py-3 px-4 font-semibold text-gray-600 dark:text-gray-400">{c.label}</th>)}
              {(onEdit || onDelete || onView) && <th className="text-right py-3 px-4 font-semibold text-gray-600 dark:text-gray-400">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row._id || i} className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                {columns.map(c => (
                  <td key={c.key} className="py-3 px-4 text-gray-700 dark:text-gray-300 max-w-xs truncate">
                    {c.render ? c.render(row[c.key], row) : (row[c.key] !== undefined ? String(row[c.key]) : '—')}
                  </td>
                ))}
                {(onEdit || onDelete || onView) && (
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {onView && <button onClick={() => onView(row)} className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"><Eye size={15}/></button>}
                      {onEdit && <button onClick={() => onEdit(row)} className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"><Edit size={15}/></button>}
                      {onDelete && <button onClick={() => onDelete(row._id, row)} className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"><Trash2 size={15}/></button>}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden space-y-3">
        {rows.map((row, i) => (
          <div key={row._id || i} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3">
            <div className="space-y-2">
              {columns.map(c => (
                <div key={c.key} className="flex items-start justify-between gap-3">
                  <span className="text-[11px] uppercase tracking-wide text-gray-500 dark:text-gray-400">{c.label}</span>
                  <span className="text-sm text-right text-gray-800 dark:text-gray-200 break-words">
                    {c.render ? c.render(row[c.key], row) : (row[c.key] !== undefined ? String(row[c.key]) : '—')}
                  </span>
                </div>
              ))}
            </div>
            {(onEdit || onDelete || onView) && (
              <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-end gap-2">
                {onView && <button onClick={() => onView(row)} className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"><Eye size={16}/></button>}
                {onEdit && <button onClick={() => onEdit(row)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"><Edit size={16}/></button>}
                {onDelete && <button onClick={() => onDelete(row._id, row)} className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"><Trash2 size={16}/></button>}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  )
}

/* ─── Modal ─── */
function Modal({ title, onClose, children, wide = false, noScroll = false }) {
  const modalSizeClass = wide ? 'max-w-2xl' : 'max-w-lg'
  const scrollClass = noScroll ? 'overflow-hidden' : 'overflow-y-auto'
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"/>
      <motion.div initial={{scale:0.9,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:0.9,opacity:0}}
        onClick={e=>e.stopPropagation()}
        className={`relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-4 sm:p-5 w-full ${modalSizeClass} max-h-[92vh] ${scrollClass}`}>
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">{title}</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><X size={20}/></button>
        </div>
        {children}
      </motion.div>
    </div>
  )
}

function Field({ label, name, value, onChange, type='text', required, options, rows }) {
  const cls = "w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}{required && ' *'}</label>
      {options ? (
        <select name={name} value={value} onChange={onChange} className={cls}>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : rows ? (
        <textarea name={name} value={value} onChange={onChange} rows={rows} className={cls + ' resize-none'} />
      ) : (
        <input type={type} name={name} value={value} onChange={onChange} required={required} className={cls} />
      )}
    </div>
  )
}

/* ─── Section Managers ─── */
function SlidesManager() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ title: '', subtitle: '', image: '', isActive: true })
  const [imageFile, setImageFile] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => { sliderAPI.getAll().then(r=>setData(r.data||[])).catch(()=>{}).finally(()=>setLoading(false)) }, [])
  useEffect(() => { load() }, [load])

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const handleSave = async () => {
    try {
      setSaving(true)
      let imageUrl = form.image

      if (imageFile) {
        const uploadRes = await uploadAPI.uploadImage(imageFile)
        imageUrl = uploadRes?.data?.url || imageUrl
      }

      const payload = { ...form, image: imageUrl, imageUrl }
      if (modal._id) await sliderAPI.update(modal._id, payload); else await sliderAPI.create(payload)

      toast.success('Saved!'); setModal(null); load()
    } catch { toast.error('Error saving') }
    finally { setSaving(false) }
  }
  const handleDelete = async id => { if (!confirm('Delete?')) return; await sliderAPI.delete(id).catch(()=>{}); load(); toast.success('Deleted') }
  const openEdit = row => {
    setForm({ title: row.title||'', subtitle: row.subtitle||'', image: row.image||row.imageUrl||'', isActive: row.isActive !== false })
    setImageFile(null)
    setModal(row)
  }
  const openNew = () => {
    setForm({ title: '', subtitle: '', image: '', isActive: true })
    setImageFile(null)
    setModal({})
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Hero Slides</h2>
        <button onClick={openNew} className="btn-primary text-sm py-2 flex items-center justify-center gap-2 w-full sm:w-auto"><Plus size={16}/>Add Slide</button>
      </div>
      <DataTable columns={[{key:'title',label:'Title'},{key:'subtitle',label:'Subtitle'},{key:'isActive',label:'Active',render:v=><span className={`text-xs px-2 py-1 rounded-full ${v?'bg-green-100 text-green-700':'bg-gray-100 text-gray-600'}`}>{v?'Yes':'No'}</span>}]}
        rows={data} onEdit={openEdit} onDelete={handleDelete} loading={loading} />
      {modal && <Modal title={modal._id?'Edit Slide':'Add Slide'} onClose={()=>setModal(null)} wide noScroll>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Title" name="title" value={form.title} onChange={handleChange} required />
          <Field label="Subtitle" name="subtitle" value={form.subtitle} onChange={handleChange} />
          <div className="sm:col-span-2">
            <Field label="Image URL" name="image" value={form.image} onChange={handleChange} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Upload Image (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-3 py-2 text-sm"
            />
            {imageFile && <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 truncate">Selected: {imageFile.name}</p>}
          </div>
          <label className="sm:col-span-2 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 mt-1">
            <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} className="rounded" /> Active
          </label>
          <button onClick={handleSave} disabled={saving} className="btn-primary sm:col-span-2 w-full disabled:opacity-60">{saving ? 'Saving...' : 'Save'}</button>
        </div>
      </Modal>}
    </div>
  )
}

function TestimonialsManager() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ name: '', designation: '', review: '', rating: '5' })

  const load = useCallback(() => { testimonialAPI.getAll().then(r=>setData(r.data||[])).catch(()=>{}).finally(()=>setLoading(false)) }, [])
  useEffect(() => { load() }, [load])
  const handleChange = e => setForm(p=>({...p,[e.target.name]:e.target.value}))
  const handleSave = async () => {
    try { if (modal._id) await testimonialAPI.update(modal._id,form); else await testimonialAPI.create(form); toast.success('Saved!'); setModal(null); load() }
    catch { toast.error('Error') }
  }
  const handleDelete = async id => { if (!confirm('Delete?')) return; await testimonialAPI.delete(id).catch(()=>{}); load(); toast.success('Deleted') }
  const openEdit = row => { setForm({ name:row.name||'', designation:row.designation||'', review:row.review||'', rating:String(row.rating||5) }); setModal(row) }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Testimonials</h2>
        <button onClick={()=>{setForm({name:'',designation:'',review:'',rating:'5'});setModal({})}} className="btn-primary text-sm py-2 flex items-center justify-center gap-2 w-full sm:w-auto"><Plus size={16}/>Add</button>
      </div>
      <DataTable columns={[{key:'name',label:'Name'},{key:'designation',label:'Designation'},{key:'review',label:'Review',render:v=>v?.slice(0,60)+'...'},{key:'rating',label:'Rating',render:v=><span className="flex items-center gap-1">{v}<Star size={12} className="text-yellow-500" fill="currentColor"/></span>}]}
        rows={data} onEdit={openEdit} onDelete={handleDelete} loading={loading} />
      {modal && <Modal title={modal._id?'Edit Testimonial':'Add Testimonial'} onClose={()=>setModal(null)} wide noScroll>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Name" name="name" value={form.name} onChange={handleChange} required />
          <Field label="Designation" name="designation" value={form.designation} onChange={handleChange} />
          <div className="sm:col-span-2">
            <Field label="Review" name="review" value={form.review} onChange={handleChange} rows={3} />
          </div>
          <Field label="Rating" name="rating" value={form.rating} onChange={handleChange} options={['1','2','3','4','5']} />
          <div className="sm:col-span-2">
            <button onClick={handleSave} className="btn-primary w-full">Save</button>
          </div>
        </div>
      </Modal>}
    </div>
  )
}

function FAQsManager() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ question: '', answer: '', category: 'General' })

  const load = useCallback(() => { faqAPI.getAll().then(r=>setData(r.data||[])).catch(()=>{}).finally(()=>setLoading(false)) }, [])
  useEffect(() => { load() }, [load])
  const handleChange = e => setForm(p=>({...p,[e.target.name]:e.target.value}))
  const handleSave = async () => {
    try { if (modal._id) await faqAPI.update(modal._id,form); else await faqAPI.create(form); toast.success('Saved!'); setModal(null); load() }
    catch { toast.error('Error') }
  }
  const handleDelete = async id => { if (!confirm('Delete?')) return; await faqAPI.delete(id).catch(()=>{}); load(); toast.success('Deleted') }
  const openEdit = row => { setForm({ question:row.question||'', answer:row.answer||'', category:row.category||'General' }); setModal(row) }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">FAQs</h2>
        <button onClick={()=>{setForm({question:'',answer:'',category:'General'});setModal({})}} className="btn-primary text-sm py-2 flex items-center justify-center gap-2 w-full sm:w-auto"><Plus size={16}/>Add FAQ</button>
      </div>
      <DataTable columns={[{key:'question',label:'Question',render:v=>v?.slice(0,60)},{key:'category',label:'Category'}]}
        rows={data} onEdit={openEdit} onDelete={handleDelete} loading={loading} />
      {modal && <Modal title={modal._id?'Edit FAQ':'Add FAQ'} onClose={()=>setModal(null)} wide noScroll>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <Field label="Question" name="question" value={form.question} onChange={handleChange} required />
          </div>
          <Field label="Category" name="category" value={form.category} onChange={handleChange} />
          <div className="sm:col-span-2">
            <Field label="Answer" name="answer" value={form.answer} onChange={handleChange} rows={3} />
          </div>
          <div className="sm:col-span-2">
            <button onClick={handleSave} className="btn-primary w-full">Save</button>
          </div>
        </div>
      </Modal>}
    </div>
  )
}

function JobsManager() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ title: '', type: 'Full-Time', experience: '', salary: '', openings: '1', description: '' })

  const load = useCallback(() => { jobAPI.getAll().then(r=>setData(r.data||[])).catch(()=>{}).finally(()=>setLoading(false)) }, [])
  useEffect(() => { load() }, [load])
  const handleChange = e => setForm(p=>({...p,[e.target.name]:e.target.value}))
  const handleSave = async () => {
    try { if (modal._id) await jobAPI.update(modal._id,form); else await jobAPI.create(form); toast.success('Saved!'); setModal(null); load() }
    catch { toast.error('Error') }
  }
  const handleDelete = async id => { if (!confirm('Delete?')) return; await jobAPI.delete(id).catch(()=>{}); load(); toast.success('Deleted') }
  const openEdit = row => { setForm({ title:row.title||'', type:row.jobType||row.type||'Full-Time', experience:row.experience||'', salary:row.salaryRange||row.salary||'', openings:String(row.openings||1), description:row.description||'' }); setModal(row) }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Jobs / Careers</h2>
        <button onClick={()=>{setForm({title:'',type:'Full-Time',experience:'',salary:'',openings:'1',description:''});setModal({})}} className="btn-primary text-sm py-2 flex items-center justify-center gap-2 w-full sm:w-auto"><Plus size={16}/>Add Job</button>
      </div>
      <DataTable columns={[{key:'title',label:'Title'},{key:'jobType',label:'Type'},{key:'experience',label:'Experience'},{key:'salaryRange',label:'Salary'},{key:'openings',label:'Openings'}]}
        rows={data} onEdit={openEdit} onDelete={handleDelete} loading={loading} />
      {modal && <Modal title={modal._id?'Edit Job':'Add Job'} onClose={()=>setModal(null)} wide noScroll>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <Field label="Job Title" name="title" value={form.title} onChange={handleChange} required />
          </div>
          <Field label="Type" name="type" value={form.type} onChange={handleChange} options={['Full-Time','Part-Time','Internship']} />
          <Field label="Openings" name="openings" value={form.openings} onChange={handleChange} type="number" />
          <Field label="Experience" name="experience" value={form.experience} onChange={handleChange} />
          <Field label="Salary" name="salary" value={form.salary} onChange={handleChange} />
          <div className="sm:col-span-2">
            <Field label="Description" name="description" value={form.description} onChange={handleChange} rows={2} />
          </div>
          <div className="sm:col-span-2">
            <button onClick={handleSave} className="btn-primary w-full">Save</button>
          </div>
        </div>
      </Modal>}
    </div>
  )
}

function EnquiryTable({ apiCall, label }) {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const load = useCallback(() => { apiCall.getAll().then(r=>setData(r.data||[])).catch(()=>{}).finally(()=>setLoading(false)) }, [apiCall])
  useEffect(() => { load() }, [load])
  const handleDelete = async id => { if (!confirm('Delete?')) return; await apiCall.delete(id).catch(()=>{}); load(); toast.success('Deleted') }

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{label}</h2>
      <DataTable
        columns={[
          {key:'name',label:'Name'},
          {key:'email',label:'Email'},
          {key:'mobile',label:'Mobile',render:(v,row)=>v||row.phone||'—'},
          {key:'remarks',label:'Remarks',render:(v,row)=>(v||row.message||'—').toString().slice(0,40) + ((v||row.message||'').toString().length > 40 ? '...' : '')},
          {key:'createdAt',label:'Date',render:v=>v?new Date(v).toLocaleDateString():'—'}
        ]}
        rows={data}
        onView={setSelected}
        onDelete={handleDelete}
        loading={loading}
      />

      {selected && (
        <Modal title="Enquiry Details" onClose={() => setSelected(null)} wide noScroll>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div><span className="font-semibold text-gray-700 dark:text-gray-300">Name: </span><span className="text-gray-900 dark:text-white">{selected.name || '—'}</span></div>
            <div><span className="font-semibold text-gray-700 dark:text-gray-300">Email: </span><span className="text-gray-900 dark:text-white break-all">{selected.email || '—'}</span></div>
            <div><span className="font-semibold text-gray-700 dark:text-gray-300">Mobile: </span><span className="text-gray-900 dark:text-white">{selected.mobile || selected.phone || '—'}</span></div>
            {selected.department && <div><span className="font-semibold text-gray-700 dark:text-gray-300">Department: </span><span className="text-gray-900 dark:text-white">{selected.department}</span></div>}
            <div className="sm:col-span-2">
              <span className="font-semibold text-gray-700 dark:text-gray-300">Remarks / Message: </span>
              <p className="mt-1 p-3 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white whitespace-pre-wrap break-words">{selected.remarks || selected.message || '—'}</p>
            </div>
            <div className="sm:col-span-2"><span className="font-semibold text-gray-700 dark:text-gray-300">Created: </span><span className="text-gray-900 dark:text-white">{selected.createdAt ? new Date(selected.createdAt).toLocaleString() : '—'}</span></div>
            <div className="sm:col-span-2">
              <button onClick={() => setSelected(null)} className="btn-primary w-full">Close</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

function CompanyManager() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ section: 'about', title: '', content: '', imageUrl: '', isActive: true })

  const load = useCallback(() => {
    companyAPI.getAllAdmin().then(r => setData(r.data || [])).catch(() => {}).finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const handleSave = async () => {
    try {
      if (modal._id) await companyAPI.update(modal._id, form)
      else await companyAPI.create(form)
      toast.success('Saved!')
      setModal(null)
      load()
    } catch {
      toast.error('Error saving')
    }
  }
  const handleDelete = async id => { if (!confirm('Delete?')) return; await companyAPI.delete(id).catch(() => {}); load(); toast.success('Deleted') }
  const openEdit = row => { setForm({ section: row.section || 'about', title: row.title || '', content: row.content || '', imageUrl: row.imageUrl || '', isActive: row.isActive !== false }); setModal(row) }
  const openNew = () => { setForm({ section: 'about', title: '', content: '', imageUrl: '', isActive: true }); setModal({}) }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Company Content</h2>
        <button onClick={openNew} className="btn-primary text-sm py-2 flex items-center justify-center gap-2 w-full sm:w-auto"><Plus size={16}/>Add Section</button>
      </div>
      <DataTable columns={[{ key: 'section', label: 'Section' }, { key: 'title', label: 'Title' }, { key: 'isActive', label: 'Active', render: v => v ? 'Yes' : 'No' }]}
        rows={data} onEdit={openEdit} onDelete={handleDelete} loading={loading} />
      {modal && <Modal title={modal._id ? 'Edit Company Section' : 'Add Company Section'} onClose={() => setModal(null)} wide noScroll>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Section" name="section" value={form.section} onChange={handleChange} options={['about', 'vision', 'mission', 'founder']} />
          <Field label="Title" name="title" value={form.title} onChange={handleChange} required />
          <div className="sm:col-span-2">
            <Field label="Image URL" name="imageUrl" value={form.imageUrl} onChange={handleChange} />
          </div>
          <div className="sm:col-span-2">
            <Field label="Content" name="content" value={form.content} onChange={handleChange} rows={3} required />
          </div>
          <label className="sm:col-span-2 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} className="rounded" /> Active
          </label>
          <div className="sm:col-span-2">
            <button onClick={handleSave} className="btn-primary w-full">Save</button>
          </div>
        </div>
      </Modal>}
    </div>
  )
}

function ProductsManager() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ section: '', title: '', content: '', imageUrl: '', featuresText: '', order: 0, isActive: true })

  const load = useCallback(() => {
    productAPI.getAllAdmin().then(r => setData(r.data || [])).catch(() => {}).finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const toPayload = () => ({
    section: form.section,
    title: form.title,
    content: form.content,
    imageUrl: form.imageUrl,
    order: Number(form.order) || 0,
    isActive: form.isActive,
    features: form.featuresText.split('\n').map(v => v.trim()).filter(Boolean),
  })
  const handleSave = async () => {
    try {
      const payload = toPayload()
      if (modal._id) await productAPI.update(modal._id, payload)
      else await productAPI.create(payload)
      toast.success('Saved!')
      setModal(null)
      load()
    } catch {
      toast.error('Error saving')
    }
  }
  const handleDelete = async id => { if (!confirm('Delete?')) return; await productAPI.delete(id).catch(() => {}); load(); toast.success('Deleted') }
  const openEdit = row => {
    setForm({
      section: row.section || '',
      title: row.title || '',
      content: row.content || '',
      imageUrl: row.imageUrl || '',
      featuresText: (row.features || []).join('\n'),
      order: row.order || 0,
      isActive: row.isActive !== false,
    })
    setModal(row)
  }
  const openNew = () => { setForm({ section: '', title: '', content: '', imageUrl: '', featuresText: '', order: 0, isActive: true }); setModal({}) }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Products Content</h2>
        <button onClick={openNew} className="btn-primary text-sm py-2 flex items-center justify-center gap-2 w-full sm:w-auto"><Plus size={16}/>Add Product Section</button>
      </div>
      <DataTable columns={[{ key: 'section', label: 'Section' }, { key: 'title', label: 'Title' }, { key: 'order', label: 'Order' }, { key: 'isActive', label: 'Active', render: v => v ? 'Yes' : 'No' }]}
        rows={data} onEdit={openEdit} onDelete={handleDelete} loading={loading} />
      {modal && <Modal title={modal._id ? 'Edit Product Section' : 'Add Product Section'} onClose={() => setModal(null)} wide noScroll>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Section" name="section" value={form.section} onChange={handleChange} required />
          <Field label="Title" name="title" value={form.title} onChange={handleChange} required />
          <Field label="Order" name="order" value={form.order} onChange={handleChange} type="number" />
          <div className="sm:col-span-2">
            <Field label="Image URL" name="imageUrl" value={form.imageUrl} onChange={handleChange} />
          </div>
          <div className="sm:col-span-2">
            <Field label="Content" name="content" value={form.content} onChange={handleChange} rows={3} required />
          </div>
          <div className="sm:col-span-2">
            <Field label="Features (one per line)" name="featuresText" value={form.featuresText} onChange={handleChange} rows={3} />
          </div>
          <label className="sm:col-span-2 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} className="rounded" /> Active
          </label>
          <div className="sm:col-span-2">
            <button onClick={handleSave} className="btn-primary w-full">Save</button>
          </div>
        </div>
      </Modal>}
    </div>
  )
}

function SiteContentManager() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ key: '', valueText: '', isActive: true })
  const [query, setQuery] = useState('')

  const load = useCallback(() => {
    contentAPI.getAdmin().then(r => setData(r.data || [])).catch(() => {}).finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const safeParse = (raw) => {
    const text = String(raw || '').trim()
    if (!text) return ''
    if (text.startsWith('{') || text.startsWith('[')) {
      return JSON.parse(text)
    }
    try {
      return JSON.parse(text)
    } catch {
      return text
    }
  }

  const stringifyValue = (value) => {
    return typeof value === 'string' ? value : JSON.stringify(value, null, 2)
  }

  const handleSave = async () => {
    try {
      const payloadValue = safeParse(form.valueText)
      await contentAPI.upsert(form.key, payloadValue, form.isActive)
      toast.success('Saved!')
      setModal(null)
      load()
    } catch (error) {
      if (error instanceof SyntaxError) {
        toast.error('Invalid JSON format in value field')
      } else {
        toast.error('Error saving')
      }
    }
  }

  const handleDelete = async (key) => {
    if (!confirm('Delete this key?')) return
    await contentAPI.delete(key).catch(() => {})
    load()
    toast.success('Deleted')
  }

  const openEdit = (row) => {
    setForm({ key: row.key || '', valueText: stringifyValue(row.value), isActive: row.isActive !== false })
    setModal(row)
  }

  const openNew = () => {
    setForm({ key: '', valueText: '', isActive: true })
    setModal({})
  }

  const filtered = data.filter((item) => item.key.toLowerCase().includes(query.toLowerCase()))

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Site Content CMS</h2>
        <button onClick={openNew} className="btn-primary text-sm py-2 flex items-center justify-center gap-2 w-full sm:w-auto"><Plus size={16}/>Add Key</button>
      </div>
      <div className="mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search keys..."
          className="w-full md:w-96 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        />
      </div>
      <DataTable
        columns={[
          { key: 'key', label: 'Key' },
          { key: 'type', label: 'Type' },
          { key: 'value', label: 'Value Preview', render: (v) => (typeof v === 'string' ? v.slice(0, 80) : JSON.stringify(v).slice(0, 80)) },
          { key: 'isActive', label: 'Active', render: (v) => (v ? 'Yes' : 'No') },
        ]}
        rows={filtered}
        onEdit={openEdit}
        onDelete={(id, row) => handleDelete(row?.key)}
        loading={loading}
      />
      {modal && <Modal title={modal._id ? 'Edit Content Key' : 'Add Content Key'} onClose={() => setModal(null)} wide noScroll>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <Field label="Key" name="key" value={form.key} onChange={handleChange} required />
          </div>
          <div className="sm:col-span-2">
            <Field label="Value (plain text or JSON)" name="valueText" value={form.valueText} onChange={handleChange} rows={6} required />
          </div>
          <label className="sm:col-span-2 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} className="rounded" /> Active
          </label>
          <div className="sm:col-span-2">
            <button onClick={handleSave} className="btn-primary w-full">Save</button>
          </div>
        </div>
      </Modal>}
    </div>
  )
}

function Overview({ stats }) {
  const cards = [
    { label: 'Hero Slides', value: stats.slides, icon: Image, color: 'from-blue-500 to-blue-600' },
    { label: 'Testimonials', value: stats.testimonials, icon: MessageSquare, color: 'from-green-500 to-green-600' },
    { label: 'FAQs', value: stats.faqs, icon: HelpCircle, color: 'from-purple-500 to-purple-600' },
    { label: 'Job Listings', value: stats.jobs, icon: Briefcase, color: 'from-orange-500 to-orange-600' },
    { label: 'Contact Enquiries', value: stats.contacts, icon: Mail, color: 'from-pink-500 to-pink-600' },
    { label: 'Quick Enquiries', value: stats.quick, icon: Zap, color: 'from-yellow-500 to-yellow-600' },
  ]
  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Dashboard Overview</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className={`bg-gradient-to-br ${c.color} rounded-xl p-5 text-white`}>
            <c.icon size={24} className="mb-2 opacity-80" />
            <div className="text-3xl font-bold">{c.value ?? '—'}</div>
            <div className="text-sm opacity-80 mt-1">{c.label}</div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* ─── Main Dashboard ─── */
export default function AdminDashboard() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [active, setActive] = useState('overview')
  const [sideOpen, setSideOpen] = useState(false)
  const [stats, setStats] = useState({})
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifCounts, setNotifCounts] = useState({ contactCount: 0, quickEnquiryCount: 0, liveChatCount: 0, total: 0 })
  const notifRef = useRef(null)

  const fetchNotificationCounts = useCallback(async () => {
    try {
      const res = await notificationsAPI.getCounts()
      setNotifCounts(res.data || { contactCount: 0, quickEnquiryCount: 0, liveChatCount: 0, total: 0 })
    } catch {
      // Silent fail keeps dashboard usable if notifications endpoint is temporarily unavailable.
    }
  }, [])

  useEffect(() => {
    Promise.allSettled([sliderAPI.getAll(), testimonialAPI.getAll(), faqAPI.getAll(), jobAPI.getAll(), contactAPI.getAll(), quickEnquiryAPI.getAll()])
      .then(([s, t, f, j, c, q]) => setStats({
        slides: s.value?.data?.length, testimonials: t.value?.data?.length,
        faqs: f.value?.data?.length, jobs: j.value?.data?.length,
        contacts: c.value?.data?.length, quick: q.value?.data?.length,
      }))
  }, [])

  useEffect(() => {
    fetchNotificationCounts()
    const timer = setInterval(fetchNotificationCounts, 15000)
    return () => clearInterval(timer)
  }, [fetchNotificationCounts])

  useEffect(() => {
    if (!token) return

    const socket = io(DEFAULT_SOCKET_URL, {
      transports: ['websocket', 'polling'],
      auth: {
        role: 'admin',
        token,
      },
    })

    socket.on('new_notification', fetchNotificationCounts)

    return () => socket.disconnect()
  }, [token, fetchNotificationCounts])

  useEffect(() => {
    const onClickOutside = (event) => {
      if (!notifRef.current?.contains(event.target)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  useEffect(() => {
    const syncReadStateBySection = async () => {
      try {
        if (active === 'contact' && (notifCounts.contactCount || 0) > 0) {
          await notificationsAPI.markContactRead()
          await fetchNotificationCounts()
          return
        }

        if (active === 'quickenquiry' && (notifCounts.quickEnquiryCount || 0) > 0) {
          await notificationsAPI.markQuickRead()
          await fetchNotificationCounts()
          return
        }

        if (active === 'livechats' && (notifCounts.liveChatCount || 0) > 0) {
          await notificationsAPI.markChatRead()
          await fetchNotificationCounts()
        }
      } catch {
        // Keep navigation non-blocking even if notification sync fails.
      }
    }

    syncReadStateBySection()
  }, [active, notifCounts.contactCount, notifCounts.quickEnquiryCount, notifCounts.liveChatCount, fetchNotificationCounts])

  const handleNotificationNavigate = async (type) => {
    try {
      if (type === 'contact') {
        if ((notifCounts.contactCount || 0) > 0) await notificationsAPI.markContactRead()
        setActive('contact')
      }

      if (type === 'quick') {
        if ((notifCounts.quickEnquiryCount || 0) > 0) await notificationsAPI.markQuickRead()
        setActive('quickenquiry')
      }

      if (type === 'chat') {
        if ((notifCounts.liveChatCount || 0) > 0) await notificationsAPI.markChatRead()
        setActive('livechats')
      }
    } finally {
      setNotifOpen(false)
      fetchNotificationCounts()
    }
  }

  const handleLogout = () => { logout(); navigate('/admin'); toast.success('Logged out') }

  const renderContent = () => {
    switch (active) {
      case 'overview': return <Overview stats={stats} />
      case 'slides': return <SlidesManager />
      case 'testimonials': return <TestimonialsManager />
      case 'faqs': return <FAQsManager />
      case 'jobs': return <JobsManager />
      case 'contact': return <EnquiryTable apiCall={contactAPI} label="Contact Enquiries" />
      case 'quickenquiry': return <EnquiryTable apiCall={quickEnquiryAPI} label="Quick Enquiries" />
      case 'company': return <CompanyManager />
      case 'products': return <ProductsManager />
      case 'sitecontent': return <SiteContentManager />
      case 'livechats': return <LiveChatsManager />
      case 'autoreplies': return <AutoRepliesManager />
      default: return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex overflow-x-hidden">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-[82vw] max-w-72 bg-white dark:bg-gray-800 shadow-xl transform transition-transform duration-300 ${sideOpen ? 'translate-x-0' : '-translate-x-full'} lg:w-64 lg:translate-x-0 lg:static lg:inset-auto`}>
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">R</span>
            </div>
            <span className="font-bold text-lg gradient-text">Restorax</span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Admin Panel</p>
        </div>
        <nav className="p-3 sm:p-4 flex flex-col gap-1 flex-1 h-[calc(100vh-98px)] overflow-y-auto">
          {NAV.map(item => (
            <button key={item.id} onClick={() => { setActive(item.id); setSideOpen(false) }}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium w-full text-left transition-colors ${
                active === item.id ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}>
              <item.icon size={18} />{item.label}
            </button>
          ))}
          <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 mt-auto w-full text-left transition-colors">
            <LogOut size={18} />Logout
          </button>
        </nav>
      </aside>

      {/* Overlay */}
      {sideOpen && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={() => setSideOpen(false)} />}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 py-3 sm:py-4 flex items-center gap-3 sm:gap-4">
          <button onClick={() => setSideOpen(true)} className="lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400"><Menu size={22} /></button>
          <h1 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base truncate">{NAV.find(n => n.id === active)?.label || 'Dashboard'}</h1>

          <div className="ml-auto relative" ref={notifRef}>
            <button
              type="button"
              className="relative h-9 w-9 inline-flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
            >
              <Bell size={20} />
              {notifCounts.total > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-semibold inline-flex items-center justify-center">
                  {notifCounts.total}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg rounded-lg p-2 z-50">
                <button
                  className="w-full flex justify-between items-center p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-sm"
                  onClick={() => handleNotificationNavigate('contact')}
                >
                  <span className="text-gray-800 dark:text-gray-200">Contact Enquiries</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{notifCounts.contactCount || 0}</span>
                </button>

                <button
                  className="w-full flex justify-between items-center p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-sm"
                  onClick={() => handleNotificationNavigate('quick')}
                >
                  <span className="text-gray-800 dark:text-gray-200">Quick Enquiries</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{notifCounts.quickEnquiryCount || 0}</span>
                </button>

                <button
                  className="w-full flex justify-between items-center p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-sm"
                  onClick={() => handleNotificationNavigate('chat')}
                >
                  <span className="text-gray-800 dark:text-gray-200">Live Chats</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{notifCounts.liveChatCount || 0}</span>
                </button>
              </div>
            )}
          </div>
        </header>
        <main className="flex-1 p-3 sm:p-4 lg:p-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl shadow-sm p-3 sm:p-4 lg:p-6 overflow-hidden">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  )
}
