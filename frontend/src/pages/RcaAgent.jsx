import React, { useState, useEffect } from 'react';
import { Target, Search, Activity, FileText, AlertTriangle, Wrench, Clock, ArrowRight, BarChart4 } from 'lucide-react';
import { rcaAPI } from '../api/services';

const EVIDENCE_ICONS = {
  Maintenance: FileText,
  Inspection: Activity,
  Incident: AlertTriangle,
  Document: FileText,
};

const EVIDENCE_COLORS = {
  Maintenance: 'text-[#3B82F6] bg-[#3B82F6]/10 border-[#3B82F6]/20',
  Inspection: 'text-[#FBBF24] bg-[#FBBF24]/10 border-[#FBBF24]/20',
  Incident: 'text-[#EF4444] bg-[#EF4444]/10 border-[#EF4444]/20',
  Document: 'text-[#3B82F6] bg-[#3B82F6]/10 border-[#3B82F6]/20',
};

export default function RcaAgent() {
  const [incidents, setIncidents] = useState([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    rcaAPI.getIncidents()
      .then(({ data }) => {
        setIncidents(data.data);
        if (data.data.length) {
          setSelectedIncidentId(data.data[0].id);
          setShowResults(true);
          return rcaAPI.analyze(data.data[0].id);
        }
      })
      .then((res) => { if (res) setResults(res.data.data); })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load incidents'))
      .finally(() => setLoading(false));
  }, []);

  const handleAnalyze = async () => {
    if (!selectedIncidentId) return;
    setAnalyzing(true);
    setError(null);
    try {
      const { data } = await rcaAPI.analyze(selectedIncidentId);
      setResults(data.data);
      setShowResults(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const incident = results?.incident;

  return (
    <div className="flex h-[calc(100vh-8rem)] -m-8">
      <div className="w-72 border-r border-[#1E293B] bg-[#0F172A] flex flex-col">
        <div className="px-6 py-5 border-b border-[#1E293B]">
          <h2 className="text-[16px] font-semibold text-[#F8FAFC]">RCA Agent</h2>
          <p className="text-[13px] text-[#94A3B8] mt-1">Configure and run automated root cause analysis.</p>
        </div>
        <div className="flex-1 p-6 space-y-6 overflow-y-auto">
          <div>
            <label className="block text-[13px] font-semibold text-[#94A3B8] mb-2">Target Incident</label>
            <select
              value={selectedIncidentId}
              onChange={(e) => setSelectedIncidentId(e.target.value)}
              disabled={loading || !incidents.length}
              className="w-full bg-[#020617] border border-[#1E293B] rounded-lg p-2.5 text-[14px] text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6] transition-colors"
            >
              {incidents.length === 0 ? (
                <option value="">No incidents available</option>
              ) : (
                incidents.map((inc) => (
                  <option key={inc.id} value={inc.id}>{inc.incidentId}: {inc.title}</option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#94A3B8] mb-3">Data Sources</label>
            <div className="space-y-2">
              {['Incident Reports', 'Maintenance History', 'Inspection Reports'].map((src, i) => (
                <label key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-[#020617] border border-[#1E293B] cursor-pointer hover:border-[#334155] transition-colors">
                  <input type="checkbox" defaultChecked className="accent-[#3B82F6] w-4 h-4" />
                  <span className="text-[14px] text-[#F8FAFC]">{src}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-semibold text-[#94A3B8] mb-2">Analysis Depth</label>
            <input type="range" className="w-full accent-[#3B82F6]" defaultValue="75" />
            <div className="flex justify-between text-[12px] text-[#64748B] mt-1">
              <span>Standard</span>
              <span>Deep Correlation</span>
            </div>
          </div>
        </div>
        <div className="p-6 border-t border-[#1E293B]">
          <button
            onClick={handleAnalyze}
            disabled={analyzing || !selectedIncidentId}
            className="w-full bg-[#3B82F6] hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-2.5 rounded-lg text-[14px] font-semibold transition-colors flex items-center justify-center gap-2"
          >
            {analyzing ? <Activity className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            {analyzing ? 'Analyzing…' : 'Run Investigation'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-[#020617] p-8">
        {error && <p className="text-[#EF4444] text-[14px] mb-4">{error}</p>}

        {!showResults && !analyzing && !loading && (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-xl bg-[#0F172A] border border-[#1E293B] flex items-center justify-center mb-6">
              <Target className="w-6 h-6 text-[#64748B]" />
            </div>
            <h3 className="text-[18px] font-semibold text-[#F8FAFC] mb-2">No Investigation Active</h3>
            <p className="text-[15px] text-[#94A3B8]">Select an incident and run the investigation to see results.</p>
          </div>
        )}

        {analyzing && (
          <div className="h-full flex flex-col items-center justify-center">
            <div className="w-12 h-12 relative mb-6">
              <div className="absolute inset-0 rounded-full border-2 border-[#3B82F6] border-t-transparent animate-spin" />
            </div>
            <p className="text-[16px] font-semibold text-[#F8FAFC]">Cross-referencing knowledge base…</p>
            <p className="text-[14px] text-[#94A3B8] mt-2">Analyzing records across all linked sources</p>
          </div>
        )}

        {showResults && !analyzing && results && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="flex items-center gap-3 mb-1.5">
                  <span className="text-[12px] font-semibold bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20 px-2.5 py-0.5 rounded-md uppercase tracking-wider">{incident?.severity || 'Critical'}</span>
                  <span className="text-[13px] text-[#64748B]">{incident?.incidentId}</span>
                </div>
                <h2 className="text-[22px] font-semibold text-[#F8FAFC]">{incident?.title}</h2>
                <p className="text-[13px] text-[#64748B] mt-1 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Detected {incident?.detectedAt ? new Date(incident.detectedAt).toLocaleString() : 'N/A'}</p>
              </div>
              <div className="flex gap-4">
                <div className="text-center px-5 py-3 rounded-xl border border-[#1E293B] bg-[#020617]">
                  <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mb-1">Risk Score</p>
                  <p className="text-[22px] font-bold text-[#FBBF24]">{incident?.riskScore ?? '—'}</p>
                </div>
                <div className="text-center px-5 py-3 rounded-xl border border-[#1E293B] bg-[#020617]">
                  <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mb-1">AI Confidence</p>
                  <p className="text-[22px] font-bold text-[#22C55E]">{incident?.aiConfidence != null ? `${incident.aiConfidence}%` : '—'}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-[#0F172A] border border-[#EF4444]/20 rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Target className="w-4 h-4 text-[#EF4444]" />
                    <h3 className="text-[15px] font-semibold text-[#EF4444]">Root Cause</h3>
                  </div>
                  <p className="text-[15px] text-[#F8FAFC] leading-relaxed">{results.rootCause}</p>
                </div>

                <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <Search className="w-4 h-4 text-[#3B82F6]" />
                    <h3 className="text-[16px] font-semibold text-[#F8FAFC]">Evidence Trail</h3>
                  </div>
                  <div className="space-y-6 relative">
                    {(results.evidence || []).map((item, i) => {
                      const Icon = EVIDENCE_ICONS[item.type] || FileText;
                      const color = EVIDENCE_COLORS[item.type] || EVIDENCE_COLORS.Document;
                      return (
                        <div key={i} className="flex gap-4">
                          <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${color}`}><Icon className="w-4 h-4" /></div>
                          <div>
                            <p className="text-[14px] font-semibold text-[#F8FAFC]">{item.title}</p>
                            <p className="text-[12px] text-[#64748B] mb-2">{item.date ? new Date(item.date).toLocaleDateString() : ''}</p>
                            <p className="text-[14px] text-[#94A3B8] bg-[#020617] border border-[#1E293B] p-3 rounded-lg">{item.body}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <BarChart4 className="w-4 h-4 text-[#94A3B8]" />
                    <h3 className="text-[15px] font-semibold text-[#F8FAFC]">Contributing Factors</h3>
                  </div>
                  <ul className="space-y-3">
                    {(results.contributingFactors || []).map((f, i) => (
                      <li key={i} className="flex gap-3 text-[14px] text-[#94A3B8] items-start">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#64748B] mt-2 shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#1E293B] flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-[#94A3B8]" />
                    <h3 className="text-[15px] font-semibold text-[#F8FAFC]">Action Plan</h3>
                  </div>
                  <div className="p-5 space-y-5">
                    <div>
                      <p className="text-[12px] font-semibold text-[#64748B] uppercase tracking-wider mb-3">Corrective</p>
                      {(results.correctiveActions || []).map((a, i) => (
                        <label key={i} className="flex items-start gap-3 py-2 cursor-pointer group">
                          <input type="checkbox" className="mt-0.5 accent-[#3B82F6] w-4 h-4" />
                          <span className="text-[14px] text-[#94A3B8] group-hover:text-[#F8FAFC] transition-colors">{a}</span>
                        </label>
                      ))}
                    </div>
                    <div className="border-t border-[#1E293B] pt-4">
                      <p className="text-[12px] font-semibold text-[#64748B] uppercase tracking-wider mb-3">Preventive</p>
                      {(results.preventiveActions || []).map((a, i) => (
                        <label key={i} className="flex items-start gap-3 py-2 cursor-pointer group">
                          <input type="checkbox" className="mt-0.5 accent-[#3B82F6] w-4 h-4" />
                          <span className="text-[14px] text-[#94A3B8] group-hover:text-[#F8FAFC] transition-colors">{a}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <button className="w-full border border-[#1E293B] hover:border-[#334155] text-[#94A3B8] hover:text-[#F8FAFC] py-2 rounded-lg text-[13px] font-medium transition-colors flex items-center justify-center gap-2">
                      Export to CMMS <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
