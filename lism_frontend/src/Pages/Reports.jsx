import { useState } from 'react'
import { useApp } from '../store/AppContext'
import { Badge, Btn, Card, FormGroup, Select, SectionTitle } from '../components/ui'

const mockResults = [
  { test: 'pH',              method: 'ISO-4316',    result: '7.1',       limit: '6.5–7.5',  status: 'pass' },
  { test: 'Moisture',        method: 'ASTM-D1762',  result: '3.2%',      limit: '≤5%',      status: 'pass' },
  { test: 'Microbial count', method: 'QA-MICRO-01', result: '850 CFU/g', limit: '≤1000',    status: 'pass' },
]

export default function Reports() {
  const { samples, company } = useApp()
  const [selectedId, setSelectedId] = useState(samples[0]?.id || '')
  const selected = samples.find(s => s.id === selectedId) || samples[0]

  return (
    <div className="page-enter">
      <div className="flex items-start justify-between mb-7">
        <div>
          <h1 className="text-2xl font-bold text-[#e8edf5]" style={{ fontFamily: 'Syne, sans-serif' }}>Reports</h1>
          <p className="text-[11px] text-[#7c8aaa] mt-1">Generate, print, and download sample analysis reports</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Controls */}
        <div>
          <Card className="p-5 mb-4">
            <p className="text-sm font-semibold text-[#e8edf5] mb-4" style={{ fontFamily: 'Syne, sans-serif' }}>Generate Report</p>
            <FormGroup label="Sample Code">
              <Select value={selectedId} onChange={e => setSelectedId(e.target.value)}>
                {samples.map(s => <option key={s.id} value={s.id}>{s.code} — {s.product}</option>)}
              </Select>
            </FormGroup>
            <FormGroup label="Report Type">
              <Select>
                <option>Full Analysis Report</option>
                <option>Certificate of Analysis (COA)</option>
                <option>Summary Report</option>
                <option>Failed Tests Only</option>
              </Select>
            </FormGroup>
            <FormGroup label="Include Sections">
              <div className="flex flex-col gap-2 mt-0.5">
                {['Sample information', 'Test results', 'Threshold comparisons', 'Analyst signature', 'Company branding'].map(s => (
                  <label key={s} className="flex items-center gap-2 cursor-pointer text-xs text-[#b0b8cc]">
                    <input type="checkbox" defaultChecked style={{ accentColor: '#00e5c3' }} />
                    {s}
                  </label>
                ))}
              </div>
            </FormGroup>
            <div className="flex gap-2 mt-1">
              <Btn className="flex-1 justify-center gap-1.5">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 12 12"><path d="M6 1v7M3 5l3 3 3-3M1 10h10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
                Download PDF
              </Btn>
              <Btn variant="primary" className="flex-1 justify-center gap-1.5">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 12 12"><rect x="1" y="2" width="10" height="8" rx="1" stroke="currentColor" strokeWidth="1.2"/><path d="M4 2V1h4v1" stroke="currentColor" strokeWidth="1.2"/></svg>
                Print
              </Btn>
            </div>
          </Card>
        </div>

        {/* Preview */}
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#7c8aaa] mb-2">Report Preview</p>
          <div className="bg-[#181d28] border border-[#252d3d] rounded-lg p-5 font-mono text-xs">
            {/* Brand bar */}
            <div className="h-0.5 -mx-5 -mt-5 mb-5 rounded-t-lg" style={{ background: company.primaryColor }} />

            {/* Header */}
            <div className="flex justify-between items-start border-b border-[#1e2535] pb-4 mb-4">
              <div>
                <p className="font-bold text-base" style={{ color: company.primaryColor, fontFamily: 'Syne, sans-serif' }}>{company.name}</p>
                <p className="text-[11px] text-[#7c8aaa] mt-0.5">{company.tagline}</p>
                <div className="mt-2"><Badge status="pass" label="Certificate of Analysis" noDot /></div>
              </div>
              <div className="text-right text-[10px] text-[#7c8aaa] leading-6">
                <div>Report No: <span className="text-[#e8edf5]">COA-2025-001</span></div>
                <div>Date: {new Date().toLocaleDateString('en-GB')}</div>
                <div>Page: 1 of 1</div>
              </div>
            </div>

            {/* Sample info */}
            <SectionTitle>Sample Information</SectionTitle>
            <div className="grid grid-cols-2 gap-x-4 mb-4">
              {[
                ['Sample Code', selected?.code],
                ['Batch ID', selected?.batch],
                ['Product', selected?.product],
                ['Date Received', selected?.received],
                ['Status', 'Completed'],
                ['Analyst', 'J. Mwangi'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-1 border-b border-[#1e2535] text-[11px]">
                  <span className="text-[#7c8aaa]">{k}</span>
                  <span className="text-[#e8edf5] font-medium">{v}</span>
                </div>
              ))}
            </div>

            {/* Results */}
            <SectionTitle>Test Results</SectionTitle>
            <table className="w-full border-collapse mb-4">
              <thead>
                <tr>
                  {['Test', 'Method', 'Result', 'Limit', 'Status'].map(h => (
                    <th key={h} className="text-left px-2 py-1.5 text-[9px] uppercase tracking-wider text-[#7c8aaa] bg-[#0e1118]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {mockResults.map((r, i) => (
                  <tr key={i} className="border-b border-[#1e2535]">
                    <td className="px-2 py-2 text-[#e8edf5]">{r.test}</td>
                    <td className="px-2 py-2 text-[#7c8aaa]">{r.method}</td>
                    <td className="px-2 py-2 font-mono" style={{ color: company.primaryColor }}>{r.result}</td>
                    <td className="px-2 py-2 text-[#7c8aaa]">{r.limit}</td>
                    <td className="px-2 py-2"><Badge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Footer */}
            <div className="flex justify-between items-end pt-3 border-t border-[#1e2535]">
              <div>
                <p className="text-[10px] text-[#7c8aaa]">Approved by</p>
                <p className="text-xs text-[#e8edf5] mt-0.5">Quality Manager</p>
                <div className="w-20 h-px bg-[#252d3d] mt-5" />
              </div>
              <div className="text-right">
                <Badge status="pass" label="Approved" noDot />
                <p className="text-[10px] text-[#7c8aaa] mt-1.5">{new Date().toLocaleDateString('en-GB')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}