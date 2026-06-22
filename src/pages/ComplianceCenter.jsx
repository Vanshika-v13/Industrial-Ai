import React, { useState, useEffect } from 'react';
import { ShieldCheck, AlertTriangle, XCircle, CheckCircle2, Download, FileText, ArrowRight } from 'lucide-react';
import { complianceAPI } from '../api/services';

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
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  const fetchReport = async () => {
    try {
      const { data } = await complianceAPI.getReports();
      setReport(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load compliance data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReport(); }, []);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const { data } = await complianceAPI.analyze();
      setReport(data.data.report);
    } catch (err) {
      setError(err.response?.data?.message || 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const metrics = report ? [
    { label: 'Overall Compliance Score', value: String(report.overallScore), unit: '/100', icon: <ShieldCheck className="w-[18px] h-[18px]" />, iconStyle: 'text-[#22C55E] bg-[#22C55E]/10' },
    { label: 'Audit Readiness', value: report.auditReadiness, unit: '', icon: <CheckCircle2 className="w-[18px] h-[18px]" />, iconStyle: 'text-[#3B82F6] bg-[#3B82F6]/10' },
    { label: 'Active Risk Areas', value: String(report.activeRiskAreas), unit: '', icon: <AlertTriangle className="w-[18px] h-[18px]" />, iconStyle: 'text-[#FBBF24] bg-[#FBBF24]/10' },
    { label: 'Missing Requirements', value: String(report.missingRequirementsCount), unit: '', icon: <XCircle className="w-[18px] h-[18px]" />, iconStyle: 'text-[#EF4444] bg-[#EF4444]/10' },
  ] : [];

  if (error && !report) {
    return <div className="flex items-center justify-center h-64"><p className="text-[#EF4444]">{error}</p></div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-[30px] font-semibold text-[#F8FAFC] tracking-tight">Compliance Intelligence</h1>
          <p className="text-[#94A3B8] text-[15px] mt-1">Continuous monitoring of procedures against OSHA, ISO, and EPA standards.</p>
        </div>
        <button
          onClick={handleAnalyze}
          disabled={analyzing}
          className="flex items-center gap-2 bg-[#3B82F6] hover:bg-blue-600 disabled:opacity-50 text-white px-5 py-2.5 rounded-lg text-[14px] font-semibold transition-colors"
        >
          <Download className="w-4 h-4" /> {analyzing ? 'Analyzing...' : 'Generate Audit Report'}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6 animate-pulse">
              <div className="h-4 bg-[#1E293B] rounded w-24 mb-4" />
              <div className="h-8 bg-[#1E293B] rounded w-16" />
            </div>
          ))
        ) : (
          metrics.map((m, i) => (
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
          ))
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
            <h3 className="text-[16px] font-semibold text-[#F8FAFC] mb-6">Framework Performance</h3>
            <div className="space-y-6">
              {(report?.frameworks || []).map((fw, i) => {
                const barColor = fw.status === 'Pass' ? 'bg-[#22C55E]' : fw.status === 'Warning' ? 'bg-[#FBBF24]' : 'bg-[#EF4444]';
                return (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[14px] font-medium text-[#F8FAFC]">{fw.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-[14px] font-semibold text-[#F8FAFC]">{fw.score}%</span>
                        <StatusBadge status={fw.status} />
                      </div>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#1E293B] overflow-hidden">
                      <div className={`h-full ${barColor} rounded-full transition-all duration-700`} style={{ width: `${fw.score}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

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
                {(report?.recentScans || []).map((row, i) => (
                  <tr key={i} className="hover:bg-[#1E293B]/40 transition-colors cursor-pointer">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#64748B]" />
                        <span className="text-[14px] font-medium text-[#F8FAFC]">{row.documentName}</span>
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

        <div className="space-y-6">
          <div className="bg-[#0F172A] border border-[#EF4444]/20 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#EF4444]/20 bg-[#EF4444]/5 flex items-center gap-2">
              <XCircle className="w-4 h-4 text-[#EF4444]" />
              <h3 className="text-[15px] font-semibold text-[#EF4444]">Missing Requirements ({report?.missingRequirementsCount || 0})</h3>
            </div>
            <div className="divide-y divide-[#1E293B]">
              {(report?.missingRequirements || []).map((item, i) => (
                <div key={i} className="px-5 py-4 hover:bg-[#1E293B]/40 transition-colors cursor-pointer group">
                  <p className="text-[14px] font-medium text-[#F8FAFC] mb-1">{item.issue}</p>
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] text-[#64748B] flex items-center gap-1"><FileText className="w-3 h-3" /> {item.document}</p>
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
              {(report?.riskAreas || []).map((item, i) => (
                <div key={i} className="px-5 py-4 hover:bg-[#1E293B]/40 transition-colors cursor-pointer">
                  <p className="text-[14px] font-semibold text-[#F8FAFC] mb-1">{item.area}</p>
                  <p className="text-[13px] text-[#94A3B8]">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
