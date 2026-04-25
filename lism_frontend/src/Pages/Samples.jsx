import { useState } from 'react'
import { useApp } from '../store/AppContext'
import { Badge, Btn, Card, Modal, ModalActions, FormGroup, Input, Select, Empty } from '../components/ui'

function RegisterModal({ onClose }) {
  const { products, addSample } = useApp()
  const [form, setForm] = useState({ code: '', batch: '', product: products[0]?.name || '', description: '', received: new Date().toISOString().split('T')[0] })
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const submit = () => {
    if (!form.code || !form.batch) return
    addSample({ code: form.code, batch: form.batch, product: form.product, description: form.description, received: form.received, status: 'pending', tests: 0, passed: 0 })
    onClose()
  }

  return (
    <Modal title="Register New Sample" onClose={onClose}>
      <div className="grid grid-cols-2 gap-3">
        <FormGroup label="Sample Code *"><Input placeholder="QA-2025-006" value={form.code} onChange={set('code')} /></FormGroup>
        <FormGroup label="Batch ID *"><Input placeholder="B-1046" value={form.batch} onChange={set('batch')} /></FormGroup>
      </div>
      <FormGroup label="Product Section *">
        <Select value={form.product} onChange={set('product')}>
          {products.map(p => <option key={p.id}>{p.name}</option>)}
        </Select>
      </FormGroup>
      <FormGroup label="Description"><Input placeholder="Optional notes" value={form.description} onChange={set('description')} /></FormGroup>
      <FormGroup label="Date Received"><Input type="date" value={form.received} onChange={set('received')} /></FormGroup>
      <ModalActions>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn variant="primary" disabled={!form.code || !form.batch} onClick={submit}>Register Sample</Btn>
      </ModalActions>
    </Modal>
  )
}

const tabs = ['All', 'In Progress', 'Completed', 'Rejected']
const tabFilter = { 'All': null, 'In Progress': 'inprogress', 'Completed': 'completed', 'Rejected': 'rejected' }

export default function Samples() {
  const { samples } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [activeTab, setActiveTab] = useState('All')
  const [search, setSearch] = useState('')

  const filtered = samples
    .filter(s => !tabFilter[activeTab] || s.status === tabFilter[activeTab])
    .filter(s => !search || [s.code, s.batch, s.product].some(v => v.toLowerCase().includes(search.toLowerCase())))

  return (
    <div className="page-enter">
      <div className="flex items-start justify-between mb-7">
        <div>
          <h1 className="text-2xl font-bold text-[#e8edf5]" style={{ fontFamily: 'Syne, sans-serif' }}>Samples</h1>
          <p className="text-[11px] text-[#7c8aaa] mt-1">{samples.length} samples registered</p>
        </div>
        <div className="flex gap-2">
          <Btn>Export CSV</Btn>
          <Btn variant="primary" onClick={() => setShowModal(true)}>+ Register Sample</Btn>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#1e2535] mb-6">
        {tabs.map(t => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className={`px-4 py-2.5 text-xs font-mono border-b-2 transition-all cursor-pointer ${
              activeTab === t ? 'text-[#00e5c3] border-[#00e5c3]' : 'text-[#7c8aaa] border-transparent hover:text-[#b0b8cc]'
            }`}
          >
            {t}
            <span className="ml-1.5 text-[#7c8aaa]">
              {t === 'All' ? samples.length : samples.filter(s => s.status === tabFilter[t]).length}
            </span>
          </button>
        ))}
      </div>

      <Card>
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e2535]">
          <p className="text-sm font-semibold text-[#e8edf5]" style={{ fontFamily: 'Syne, sans-serif' }}>Sample Registry</p>
          <div className="flex items-center gap-2 bg-[#0e1118] border border-[#1e2535] rounded-md px-2.5 py-1.5">
            <svg className="w-3 h-3 text-[#7c8aaa]" fill="none" viewBox="0 0 13 13"><circle cx="5.5" cy="5.5" r="4" stroke="currentColor" strokeWidth="1.2"/><line x1="8.5" y1="8.5" x2="11.5" y2="11.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
            <input
              className="bg-transparent outline-none text-[#e8edf5] font-mono text-xs w-44 placeholder:text-[#7c8aaa]"
              placeholder="Search code, batch, product…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? <Empty message="No samples match your search." /> : (
          <table className="w-full">
            <thead>
              <tr>
                {['Sample Code', 'Batch', 'Product', 'Status', 'Tests', 'Received', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-2.5 text-[10px] uppercase tracking-widest text-[#7c8aaa] border-b border-[#1e2535] bg-[#0e1118]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => {
                const pct = s.tests ? Math.round((s.passed / s.tests) * 100) : 0
                const barColor = pct === 100 ? '#00e5c3' : pct > 50 ? '#f5a623' : '#ff3d5a'
                return (
                  <tr key={s.id} className="hover:bg-[#00e5c3]/5 cursor-pointer transition-colors group">
                    <td className="px-4 py-3 text-[#00e5c3] text-xs font-mono border-b border-[#1e2535]">{s.code}</td>
                    <td className="px-4 py-3 text-xs font-mono text-[#b0b8cc] border-b border-[#1e2535]">{s.batch}</td>
                    <td className="px-4 py-3 text-xs border-b border-[#1e2535]">{s.product}</td>
                    <td className="px-4 py-3 border-b border-[#1e2535]"><Badge status={s.status} /></td>
                    <td className="px-4 py-3 border-b border-[#1e2535]">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-1 bg-[#0e1118] rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: barColor }} />
                        </div>
                        <span className="text-xs font-mono text-[#b0b8cc]">{s.passed}/{s.tests}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-[#b0b8cc] border-b border-[#1e2535]">{s.received}</td>
                    <td className="px-4 py-3 border-b border-[#1e2535]">
                      <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Btn size="sm" className="p-1.5">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4" stroke="currentColor" strokeWidth="1.2"/><circle cx="6" cy="6" r="1.5" fill="currentColor"/></svg>
                        </Btn>
                        <Btn size="sm" className="p-1.5">
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 12 12"><rect x="2" y="1" width="8" height="10" rx="1" stroke="currentColor" strokeWidth="1.2"/><line x1="4" y1="4" x2="8" y2="4" stroke="currentColor" strokeWidth="1"/><line x1="4" y1="6.5" x2="8" y2="6.5" stroke="currentColor" strokeWidth="1"/></svg>
                        </Btn>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </Card>

      {showModal && <RegisterModal onClose={() => setShowModal(false)} />}
    </div>
  )
}