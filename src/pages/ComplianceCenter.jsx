import React from 'react';
import { ShieldCheck, AlertTriangle, XCircle, CheckCircle2, Download, FileText, ArrowRight } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const styles = {
    Pass: 'text-[#22C55E] bg-[#22C55E]/10 border-[#22C55E]/20',
    Warning: 'text-[#FBBF24] bg-[#FBBF24]/10 border-[#FBBF24]/20',
    Fail: 'text-[#EF4444] bg-[#EF4444]/10 border-[#EF4444]/20',
  };
  const icons = {
    Pass: <CheckCircle2 className="w-3.5 h-3.5" />,
    Warning: <AlertTriangle className="w-3.5 h-3.5" />,
    Fail: <XCircle className="w-3.5 h-3.5" />,
  };
  const labels = { Pass: 'Compliant', Warning: 'Needs Review', Fail: 'Non-Compliant' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[12px] font-medium ${styles[status]}`}>
      {icons[status]} {labels[status]}
    </span>
  );
};

export default function ComplianceCenter() {
  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-[30px] font-semibold text-[#F8FAFC] tracking-tight">Compliance Intelligence</h1>
          <p className="text-[#94A3B8] text-[15px] mt-1">Continuous monitoring of procedures against OSHA, ISO, and EPA standards.</p>
        </div>
        <button className="flex items-center gap-2 bg-[#3B82F6] hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-[14px] font-semibold transition-colors">
          <Download className="w-4 h-4" /> Generate Audit Report
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Overall Compliance Score', value: '88', unit: '/100', icon: <ShieldCheck className="w-[18px] h-[18px]" />, iconStyle: 'text-[#22C55E] bg-[#22C55E]/10' },
          { label: 'Audit Readiness', value: 'High', unit: '', icon: <CheckCircle2 className="w-[18px] h-[18px]" />, iconStyle: 'text-[#3B82F6] bg-[#3B82F6]/10' },
          { label: 'Active Risk Areas', value: '12', unit: '', icon: <AlertTriangle className="w-[18px] h-[18px]" />, iconStyle: 'text-[#FBBF24] bg-[#FBBF24]/10' },
          { label: 'Missing Requirements', value: '3', unit: '', icon: <XCircle className="w-[18px] h-[18px]" />, iconStyle: 'text-[#EF4444] bg-[#EF4444]/10' },
        ].map((m, i) => (
          <div key={i} className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
            <div className="flex items-start justify-between mb-4">
              <p className="text-[13px] text-[#94A3B8] font-medium">{m.label}</p>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${m.iconStyle}`}>{m.icon}</div>
            </div>
            <div className="flex items-end gap-1">
              <span className="text-[28px] font-semibold text-[#F8FAFC] leading-none">{m.value}</span>
              {m.unit && <span className="text-[#94A3B8] text-[13px] mb-0.5">{m.unit}</span>}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          
          {/* Framework Performance */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
            <h3 className="text-[16px] font-semibold text-[#F8FAFC] mb-6">Framework Performance</h3>
            <div className="space-y-6">
              {[
                { name: 'OSHA 1910 — General Industry Safety', score: 92, status: 'Pass', barColor: 'bg-[#22C55E]' },
                { name: 'ISO 9001:2015 — Quality Management', score: 85, status: 'Warning', barColor: 'bg-[#FBBF24]' },
                { name: 'EPA 40 CFR — Environmental Compliance', score: 78, status: 'Fail', barColor: 'bg-[#EF4444]' },
              ].map((fw, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[14px] font-medium text-[#F8FAFC]">{fw.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-[14px] font-semibold text-[#F8FAFC]">{fw.score}%</span>
                      <StatusBadge status={fw.status} />
                    </div>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#1E293B] overflow-hidden">
                    <div className={`h-full ${fw.barColor} rounded-full transition-all duration-700`} style={{ width: `${fw.score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Scan Table */}
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#1E293B] flex items-center justify-between">
              <h3 className="text-[16px] font-semibold text-[#F8FAFC]">Recent Cross-Reference Scans</h3>
              <button className="text-[13px] font-medium text-[#3B82F6] hover:underline">View all</button>
            </div>
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#1E293B] text-[12px] font-semibold text-[#64748B] uppercase tracking-wider">
                  <th className="px-6 py-3.5">Document</th>
                  <th className="px-6 py-3.5">Framework</th>
                  <th className="px-6 py-3.5">Findings</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]">
                {[
                  { doc: 'LOTO_Procedure_v4.pdf', framework: 'OSHA 1910.147', findings: '0 deviations', status: 'Pass' },
                  { doc: 'Chem_Storage_SOP.docx', framework: 'EPA 40 CFR', findings: '2 missing regs', status: 'Fail' },
                  { doc: 'Q3_Maintenance_Log.xlsx', framework: 'ISO 9001:2015', findings: '1 warning', status: 'Warning' },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-[#1E293B]/40 transition-colors cursor-pointer">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#64748B]" />
                        <span className="text-[14px] font-medium text-[#F8FAFC]">{row.doc}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[14px] text-[#94A3B8]">{row.framework}</td>
                    <td className={`px-6 py-4 text-[14px] font-medium ${row.status === 'Fail' ? 'text-[#EF4444]' : row.status === 'Warning' ? 'text-[#FBBF24]' : 'text-[#94A3B8]'}`}>{row.findings}</td>
                    <td className="px-6 py-4"><StatusBadge status={row.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Missing & Risks */}
        <div className="space-y-6">
          <div className="bg-[#0F172A] border border-[#EF4444]/20 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EF4444]/20 bg-[#EF4444]/5 flex items-center gap-2">
              <XCircle className="w-4 h-4 text-[#EF4444]" />
              <h3 className="text-[15px] font-semibold text-[#EF4444]">Missing Requirements (3)</h3>
            </div>
            <div className="divide-y divide-[#1E293B]">
              {[
                { doc: 'Chem_Storage_SOP.docx', issue: 'Missing Secondary Containment Protocol (EPA 40 CFR § 264.175)' },
                { doc: 'Chem_Storage_SOP.docx', issue: 'Outdated Spill Response Contacts' },
                { doc: 'Welding_HotWork_Permit.pdf', issue: 'Missing Fire Watch Duration clause (OSHA 1910.252)' },
              ].map((item, i) => (
                <div key={i} className="px-5 py-4 hover:bg-[#1E293B]/40 transition-colors cursor-pointer group">
                  <p className="text-[14px] font-medium text-[#F8FAFC] mb-1">{item.issue}</p>
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] text-[#64748B] flex items-center gap-1"><FileText className="w-3 h-3" /> {item.doc}</p>
                    <ArrowRight className="w-4 h-4 text-[#334155] group-hover:text-[#3B82F6] transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#0F172A] border border-[#FBBF24]/20 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#FBBF24]/20 bg-[#FBBF24]/5 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#FBBF24]" />
              <h3 className="text-[15px] font-semibold text-[#FBBF24]">Risk Areas</h3>
            </div>
            <div className="divide-y divide-[#1E293B]">
              {[
                { area: 'Asset Documentation', desc: '4 pumps missing Q3 inspection reports.' },
                { area: 'Training Records', desc: '15% of staff certifications expire in 30 days.' },
                { area: 'ISO Calibration', desc: 'Pressure gauges on Boiler B201 overdue for calibration.' },
              ].map((item, i) => (
                <div key={i} className="px-5 py-4 hover:bg-[#1E293B]/40 transition-colors cursor-pointer">
                  <p className="text-[14px] font-semibold text-[#F8FAFC] mb-1">{item.area}</p>
                  <p className="text-[13px] text-[#94A3B8]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
