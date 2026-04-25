import { useState } from 'react'
import { useApp } from '../store/AppContext'
import { Badge, Btn, Modal, ModalActions, FormGroup, Input, Select, Textarea, SectionTitle } from '../components/ui'

function limitLabel(p) {
  if (p.type === 'pass_fail') return 'Pass / Fail'
  if (p.type === 'text')      return 'Text match'
  if (p.min !== null && p.max !== null) return `${p.min} – ${p.max} ${p.unit}`
  if (p.max !== null)                   return `≤ ${p.max} ${p.unit}`
  if (p.min !== null)                   return `≥ ${p.min} ${p.unit}`
  return 'No limit'
}

function MethodDetailModal({ method, onClose }) {
  return (
    <Modal title={method.name} onClose={onClose} wide>
      <div className="flex gap-2 mb-5">
        <Badge status="info" label={method.code} noDot />
        <Badge status="pending" label={method.category} noDot />
      </div>

      <SectionTitle>Parameters &amp; Acceptance Limits</SectionTitle>
      <table className="w-full border-collapse text-xs mb-4">
        <thead>
          <tr>
            {['Parameter', 'Unit', 'Type', 'Min', 'Max', 'Auto-eval limit'].map(h => (
              <th key={h} className="text-left px-2 py-2 text-[10px] uppercase tracking-widest text-[#7c8aaa] border-b border-[#1e2535]">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {method.params.map((p, i) => (
            <tr key={i} className="border-b border-[#1e2535] last:border-0">
              <td className="px-2 py-2.5 text-[#e8edf5]">{p.name}</td>
              <td className="px-2 py-2.5 text-[#b0b8cc] font-mono">{p.unit || '—'}</td>
              <td className="px-2 py-2.5"><Badge status={p.type} label={p.type} noDot /></td>
              <td className="px-2 py-2.5 font-mono text-[#b0b8cc]">{p.min ?? '—'}</td>
              <td className="px-2 py-2.5 font-mono text-[#b0b8cc]">{p.max ?? '—'}</td>
              <td className="px-2 py-2.5 font-mono text-[#00e5c3]">{limitLabel(p)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="bg-[#0e1118] rounded-md p-3 text-[11px] text-[#b0b8cc] leading-relaxed">
        When a result is recorded against this method, the system automatically compares the value against these limits and sets status to{' '}  
        <span className="text-[#00e5c3]">PASS</span> or <span className="text-[#ff3d5a]">FAIL</span> — no manual judgment needed.
      </div>

      <ModalActions>
        <Btn onClick={onClose}>Close</Btn>
        <Btn variant="primary">Edit Method</Btn>
      </ModalActions>
    </Modal>
  )
}

function AddMethodModal({ onClose }) {
  const { addMethod } = useApp()
  const [form, setForm] = useState({ code: '', name: '', category: 'Physical', description: '' })
  const [params, setParams] = useState([{ name: '', unit: '', type: 'numeric', min: '', max: '' }])

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const setParam = (i, k) => e => setParams(ps => ps.map((p, idx) => idx === i ? { ...p, [k]: e.target.value } : p))
  const addParam = () => setParams(ps => [...ps, { name: '', unit: '', type: 'numeric', min: '', max: '' }])

  const submit = () => {
    if (!form.code || !form.name) return
    addMethod({
      code: form.code, name: form.name, category: form.category,
      params: params.map(p => ({ ...p, min: p.min ? parseFloat(p.min) : null, max: p.max ? parseFloat(p.max) : null }))
    })
    onClose()
  }

  return (
    <Modal title="Add Analysis Method" onClose={onClose} wide>
      <div className="grid grid-cols-2 gap-3">
        <FormGroup label="Method Code *"><Input placeholder="e.g. ISO-1234" value={form.code} onChange={set('code')} /></FormGroup>
        <FormGroup label="Category">
          <Select value={form.category} onChange={set('category')}>
            {['Physical', 'Chemical', 'Microbiological', 'Nutritional', 'Sensory'].map(c => <option key={c}>{c}</option>)}
          </Select>
        </FormGroup>
      </div>
      <FormGroup label="Method Name *"><Input placeholder="e.g. Viscosity Determination" value={form.name} onChange={set('name')} /></FormGroup>
      <FormGroup label="Description"><Textarea placeholder="Describe the method procedure…" value={form.description} onChange={set('description')} /></FormGroup>

      <div className="border-t border-[#1e2535] pt-4 mt-1">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-medium text-[#e8edf5]">Parameters &amp; Limits</p>
          <Btn size="sm" onClick={addParam}>+ Add parameter</Btn>
        </div>
        {params.map((p, i) => (
          <div key={i} className="bg-[#0e1118] border border-[#1e2535] rounded-md p-3 mb-2">
            <div className="grid grid-cols-2 gap-2 mb-2">
              <FormGroup label="Parameter name"><Input placeholder="e.g. pH" value={p.name} onChange={setParam(i, 'name')} /></FormGroup>
              <FormGroup label="Unit"><Input placeholder="e.g. pH, %, mg/L" value={p.unit} onChange={setParam(i, 'unit')} /></FormGroup>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <FormGroup label="Result type">
                <Select value={p.type} onChange={setParam(i, 'type')}>
                  <option value="numeric">Numeric range</option>
                  <option value="pass_fail">Pass / Fail</option>
                  <option value="text">Text match</option>
                </Select>
              </FormGroup>
              <FormGroup label="Min value"><Input placeholder="e.g. 6.5" value={p.min} onChange={setParam(i, 'min')} disabled={p.type !== 'numeric'} /></FormGroup>
              <FormGroup label="Max value"><Input placeholder="e.g. 7.5" value={p.max} onChange={setParam(i, 'max')} disabled={p.type !== 'numeric'} /></FormGroup>
            </div>
          </div>
        ))}
      </div>

      <ModalActions>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn variant="primary" disabled={!form.code || !form.name} onClick={submit}>Save Method</Btn>
      </ModalActions>
    </Modal>
  )
}

const categories = ['All', 'Physical', 'Chemical', 'Microbiological', 'Nutritional', 'Sensory']

export default function Methods() {
  const { methods } = useApp()
  const [activeTab, setActiveTab] = useState('All')
  const [selectedMethod, setSelectedMethod] = useState(null)
  const [showAdd, setShowAdd] = useState(false)

  const filtered = activeTab === 'All' ? methods : methods.filter(m => m.category === activeTab)

  return (
    <div className="page-enter">
      <div className="flex items-start justify-between mb-7">
        <div>
          <h1 className="text-2xl font-bold text-[#e8edf5]" style={{ fontFamily: 'Syne, sans-serif' }}>Methods of Analysis</h1>
          <p className="text-[11px] text-[#7c8aaa] mt-1">{methods.length} methods · Parameters with auto-evaluation thresholds</p>
        </div>
        <div className="flex gap-2">
          <Btn>Import</Btn>
          <Btn variant="primary" onClick={() => setShowAdd(true)}>+ Add Method</Btn>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#1e2535] mb-6">
        {categories.map(c => (
          <button
            key={c}
            onClick={() => setActiveTab(c)}
            className={`px-4 py-2.5 text-xs font-mono border-b-2 transition-all cursor-pointer ${
              activeTab === c ? 'text-[#00e5c3] border-[#00e5c3]' : 'text-[#7c8aaa] border-transparent hover:text-[#b0b8cc]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {filtered.map(m => (
          <div
            key={m.id}
            onClick={() => setSelectedMethod(m)}
            className="bg-[#131720] border border-[#1e2535] rounded-lg p-5 cursor-pointer hover:border-[#00e5c3]/30 hover:-translate-y-px transition-all relative overflow-hidden group"
          >
            <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-[#00e5c3] opacity-0 group-hover:opacity-100 transition-opacity" />
            <p className="text-[10px] text-[#00e5c3] tracking-widest uppercase mb-1.5 font-medium">{m.code}</p>
            <p className="font-bold text-[14px] text-[#e8edf5] mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>{m.name}</p>
            <p className="text-[11px] text-[#7c8aaa] mb-3">{m.category} · {m.params.length} parameter{m.params.length !== 1 ? 's' : ''}</p>

            <div className="flex flex-col gap-1.5">
              {m.params.map((p, i) => (
                <div key={i} className="flex items-center justify-between bg-[#0e1118] rounded px-2.5 py-1.5">
                  <span className="text-[11px] text-[#b0b8cc]">{p.name}{p.unit ? ` (${p.unit})` : ''}</span>
                  <span className="text-[11px] text-[#00e5c3] font-mono">{limitLabel(p)}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 mt-3">
              <Btn size="sm" onClick={e => { e.stopPropagation() }}>Edit</Btn>
              <Btn size="sm" variant="primary" onClick={e => { e.stopPropagation() }}>Use</Btn>
            </div>
          </div>
        ))}
      </div>

      {selectedMethod && <MethodDetailModal method={selectedMethod} onClose={() => setSelectedMethod(null)} />}
      {showAdd && <AddMethodModal onClose={() => setShowAdd(false)} />}
    </div>
  )
}