import { useState } from 'react'
import { useApp } from '../store/AppContext'
import { Btn, Card, FormGroup, Input } from '../components/ui'

const COLORS = ['#00e5c3', '#4d9fff', '#f5a623', '#ff3d5a', '#a855f7', '#ec4899']

const toggles = [
  { label: 'Auto-calculate PASS/FAIL from method limits', defaultOn: true  },
  { label: 'Send email alert on failed tests',            defaultOn: false },
  { label: 'Low stock notifications',                      defaultOn: true  },
  { label: 'Require analyst sign-off on reports',         defaultOn: true  },
  { label: 'Auto-generate report after completion',       defaultOn: false },
]

function Toggle({ defaultOn }) {
  const [on, setOn] = useState(defaultOn)
  return (
    <button
      onClick={() => setOn(v => !v)}
      className="relative w-9 h-5 rounded-full transition-colors cursor-pointer shrink-0"
      style={{ background: on ? '#00e5c3' : '#252d3d' }}
    >
      <span
        className="absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all"
        style={{ left: on ? '18px' : '2px' }}
      />
    </button>
  )
}

export default function Settings() {
  const { company, setCompany } = useApp()
  const [form, setForm] = useState({ ...company })

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))
  const selectColor = c => setForm(f => ({ ...f, primaryColor: c }))

  const save = () => {
    setCompany(form)
    // Show a brief success flash
    const btn = document.getElementById('save-btn')
    if (btn) { btn.textContent = '✓ Saved!'; setTimeout(() => { btn.textContent = 'Save Changes' }, 1500) }
  }

  return (
    <div className="page-enter">
      <div className="flex items-start justify-between mb-7">
        <div>
          <h1 className="text-2xl font-bold text-[#e8edf5]" style={{ fontFamily: 'Syne, sans-serif' }}>Settings &amp; Branding</h1>
          <p className="text-[11px] text-[#7c8aaa] mt-1">Customize company info displayed on generated reports</p>
        </div>
        <Btn id="save-btn" variant="primary" onClick={save}>Save Changes</Btn>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          {/* Company info */}
          <Card className="p-5 mb-4">
            <p className="text-sm font-semibold text-[#e8edf5] mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>Company Information</p>
            <FormGroup label="Company Name"><Input value={form.name} onChange={set('name')} /></FormGroup>
            <FormGroup label="Tagline / Division"><Input value={form.tagline} onChange={set('tagline')} /></FormGroup>
            <FormGroup label="Logo Initials">
              <Input value={form.logo} onChange={set('logo')} maxLength={3} className="w-16 text-center text-lg font-bold" style={{ width: '64px' }} />
            </FormGroup>
            <FormGroup label="Accent / Brand Color">
              <div className="flex gap-2 mt-0.5">
                {COLORS.map(c => (
                  <button
                    key={c}
                    onClick={() => selectColor(c)}
                    className="w-8 h-8 rounded-md cursor-pointer transition-all"
                    style={{
                      background: c,
                      outline: form.primaryColor === c ? `2px solid #00e5c3` : '2px solid transparent',
                      outlineOffset: '2px',
                    }}
                  />
                ))}
              </div>
            </FormGroup>
          </Card>

          {/* System toggles */}
          <Card className="p-5">
            <p className="text-sm font-semibold text-[#e8edf5] mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>System Preferences</p>
            <div className="flex flex-col">
              {toggles.map((t, i) => (
                <div key={i} className="flex items-center justify-between py-3 border-b border-[#1e2535] last:border-0">
                  <span className="text-xs text-[#b0b8cc] pr-4">{t.label}</span>
                  <Toggle defaultOn={t.defaultOn} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Live preview */}
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#7c8aaa] mb-2">Report Header Preview</p>
          <div className="bg-[#0e1118] border border-[#1e2535] rounded-lg overflow-hidden">
            <div className="h-1" style={{ background: form.primaryColor }} />
            <div className="p-5">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-sm font-bold text-[#090c12]"
                  style={{ background: form.primaryColor, fontFamily: 'Syne, sans-serif' }}
                >
                  {form.logo}
                </div>
                <div>
                  <p className="font-bold text-base" style={{ color: form.primaryColor, fontFamily: 'Syne, sans-serif' }}>{form.name || 'Company Name'}</p>
                  <p className="text-[11px] text-[#7c8aaa]">{form.tagline || 'Division'}</p>
                </div>
              </div>
              <div className="h-px bg-[#1e2535] mb-3" />
              <div className="flex justify-between text-[10px] text-[#7c8aaa]">
                <span>Certificate of Analysis</span>
                <span>{new Date().toLocaleDateString('en-GB')}</span>
              </div>
            </div>
          </div>

          {/* Color preview */}
          <p className="text-[10px] uppercase tracking-widest text-[#7c8aaa] mt-4 mb-2">Color Applied To</p>
          <div className="grid grid-cols-3 gap-2">
            {['Report header bar', 'Company name', 'Logo background', 'Result values', 'Accent badge', 'Link color'].map(l => (
              <div key={l} className="bg-[#131720] border border-[#1e2535] rounded-md p-2 flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: form.primaryColor }} />
                <span className="text-[10px] text-[#7c8aaa]">{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}