import React, { useState } from 'react';
import { Target, Search, Activity, FileText, AlertTriangle, Wrench, Clock, ArrowRight, BarChart4, CheckCircle2 } from 'lucide-react';

export default function RcaAgent() {
  const [analyzing, setAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(true);

  const handleAnalyze = () => {
    setAnalyzing(true);
    setTimeout(() => {
      setAnalyzing(false);
      setShowResults(true);
    }, 2200);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] -m-8">
      
      {/* Config Sidebar */}
      <div className="w-72 border-r border-[#1E293B] bg-[#0F172A] flex flex-col">
        <div className="px-6 py-5 border-b border-[#1E293B]">
          <h2 className="text-[16px] font-semibold text-[#F8FAFC]">RCA Agent</h2>
          <p className="text-[13px] text-[#94A3B8] mt-1">Configure and run automated root cause analysis.</p>
        </div>
        <div className="flex-1 p-6 space-y-6 overflow-y-auto">
          <div>
            <label className="block text-[13px] font-semibold text-[#94A3B8] mb-2">Target Incident</label>
            <select className="w-full bg-[#020617] border border-[#1E293B] rounded-lg p-2.5 text-[14px] text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6] transition-colors">
              <option>INC-2023-891: Turbine A Failure</option>
              <option>INC-2023-890: Pump B Leak</option>
              <option>INC-2023-889: Conveyor Jam</option>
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
            disabled={analyzing}
            className="w-full bg-[#3B82F6] hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white py-2.5 rounded-lg text-[14px] font-semibold transition-colors flex items-center justify-center gap-2"
          >
            {analyzing ? <Activity className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            {analyzing ? 'Analyzing…' : 'Run Investigation'}
          </button>
        </div>
      </div>

      {/* Results Area */}
      <div className="flex-1 overflow-y-auto bg-[#020617] p-8">
        {!showResults && !analyzing && (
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
            <p className="text-[14px] text-[#94A3B8] mt-2">Analyzing 4,200 records across all linked sources</p>
          </div>
        )}

        {showResults && !analyzing && (
          <div className="max-w-5xl mx-auto space-y-6">

            {/* Summary Bar */}
            <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="flex items-center gap-3 mb-1.5">
                  <span className="text-[12px] font-semibold bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/20 px-2.5 py-0.5 rounded-md uppercase tracking-wider">Critical</span>
                  <span className="text-[13px] text-[#64748B]">INC-2023-891</span>
                </div>
                <h2 className="text-[22px] font-semibold text-[#F8FAFC]">Turbine A — Primary Bearing Failure</h2>
                <p className="text-[13px] text-[#64748B] mt-1 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Detected Oct 24, 2023 · 08:42 AM</p>
              </div>
              <div className="flex gap-4">
                <div className="text-center px-5 py-3 rounded-xl border border-[#1E293B] bg-[#020617]">
                  <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mb-1">Risk Score</p>
                  <p className="text-[22px] font-bold text-[#FBBF24]">84</p>
                </div>
                <div className="text-center px-5 py-3 rounded-xl border border-[#1E293B] bg-[#020617]">
                  <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mb-1">AI Confidence</p>
                  <p className="text-[22px] font-bold text-[#22C55E]">96%</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left: Root Cause + Evidence */}
              <div className="lg:col-span-2 space-y-6">

                {/* Root Cause */}
                <div className="bg-[#0F172A] border border-[#EF4444]/20 rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Target className="w-4 h-4 text-[#EF4444]" />
                    <h3 className="text-[15px] font-semibold text-[#EF4444]">Root Cause</h3>
                  </div>
                  <p className="text-[15px] text-[#F8FAFC] leading-relaxed">
                    Premature degradation of the primary bearing housing caused by <strong>chronic sub-optimal lubrication</strong>. The automated lubrication system (ALS-2) was misconfigured during the last major overhaul, delivering 15% below the required volume for high-load operations.
                  </p>
                </div>

                {/* Evidence Timeline */}
                <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <Search className="w-4 h-4 text-[#3B82F6]" />
                    <h3 className="text-[16px] font-semibold text-[#F8FAFC]">Evidence Trail</h3>
                  </div>
                  <div className="space-y-6 relative">
                    {[
                      { icon: <FileText className="w-4 h-4" />, color: 'text-[#3B82F6] bg-[#3B82F6]/10 border-[#3B82F6]/20', title: 'Maintenance Log: Overhaul Q2', date: 'May 15, 2023', dateColor: 'text-[#3B82F6]', body: 'ALS-2 system calibrated to default parameters instead of High-Load Profile B as specified in SOP-142.' },
                      { icon: <Activity className="w-4 h-4" />, color: 'text-[#FBBF24] bg-[#FBBF24]/10 border-[#FBBF24]/20', title: 'Inspection Report: Vibration Anomaly', date: 'Sep 02, 2023', dateColor: 'text-[#FBBF24]', body: 'Inspector noted minor temperature elevation (+4°C) on bearing housing. Action deferred to next cycle.' },
                      { icon: <AlertTriangle className="w-4 h-4" />, color: 'text-[#EF4444] bg-[#EF4444]/10 border-[#EF4444]/20', title: 'Incident: System Trip', date: 'Oct 24, 2023', dateColor: 'text-[#EF4444]', body: 'Vibration sensors triggered automatic shutdown. Primary bearing seized — 18 hours unplanned downtime.' },
                    ].map((item, i) => (
                      <div key={i} className="flex gap-4">
                        <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${item.color}`}>{item.icon}</div>
                        <div>
                          <p className="text-[14px] font-semibold text-[#F8FAFC]">{item.title}</p>
                          <p className={`text-[12px] ${item.dateColor} mb-2`}>{item.date}</p>
                          <p className="text-[14px] text-[#94A3B8] bg-[#020617] border border-[#1E293B] p-3 rounded-lg">{item.body}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: Factors + Actions */}
              <div className="space-y-6">
                <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <BarChart4 className="w-4 h-4 text-[#94A3B8]" />
                    <h3 className="text-[15px] font-semibold text-[#F8FAFC]">Contributing Factors</h3>
                  </div>
                  <ul className="space-y-3">
                    {[
                      'Missing secondary QA verification for lubrication volume in the overhaul checklist.',
                      'Temperature warning thresholds too high for High-Load operations.',
                      'Technician was not fully certified for Turbine A calibration procedures.',
                    ].map((f, i) => (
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
                      {['Replace damaged bearing housing.', 'Recalibrate ALS-2 to High-Load Profile B.'].map((a, i) => (
                        <label key={i} className="flex items-start gap-3 py-2 cursor-pointer group">
                          <input type="checkbox" className="mt-0.5 accent-[#3B82F6] w-4 h-4" />
                          <span className="text-[14px] text-[#94A3B8] group-hover:text-[#F8FAFC] transition-colors">{a}</span>
                        </label>
                      ))}
                    </div>
                    <div className="border-t border-[#1E293B] pt-4">
                      <p className="text-[12px] font-semibold text-[#64748B] uppercase tracking-wider mb-3">Preventive</p>
                      {[
                        'Update SOP-142 to require secondary QA verification for lubrication settings.',
                        'Lower temperature warning threshold by 2°C in SCADA system.',
                        'Schedule automated audit for all Turbine A certifications.',
                      ].map((a, i) => (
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
