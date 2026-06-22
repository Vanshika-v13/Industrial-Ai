import React from 'react';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, AlertTriangle, Settings, Brain, Zap, Thermometer, Gauge, ArrowRight, Clock, ShieldAlert } from 'lucide-react';

const downtimeData = [
  { month: 'Jan', downtime: 45 }, { month: 'Feb', downtime: 52 }, { month: 'Mar', downtime: 38 },
  { month: 'Apr', downtime: 65 }, { month: 'May', downtime: 28 }, { month: 'Jun', downtime: 15 }, { month: 'Jul', downtime: 12 },
];
const failureData = [
  { week: 'Wk 1', electrical: 4, mechanical: 10 }, { week: 'Wk 2', electrical: 3, mechanical: 8 },
  { week: 'Wk 3', electrical: 5, mechanical: 5 }, { week: 'Wk 4', electrical: 2, mechanical: 3 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-lg p-3 text-[13px]">
        <p className="text-[#94A3B8] mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="font-semibold" style={{ color: p.color }}>{p.name}: {p.value}</p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AssetIntelligence() {
  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-[30px] font-semibold text-[#F8FAFC] tracking-tight">Asset Intelligence</h1>
          <p className="text-[#94A3B8] text-[15px] mt-1">Predictive health monitoring and AI-driven maintenance scheduling.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2.5 border border-[#1E293B] bg-[#0F172A] hover:border-[#334155] text-[#94A3B8] hover:text-[#F8FAFC] rounded-lg text-[14px] font-medium transition-colors">Export Data</button>
          <button className="flex items-center gap-2 bg-[#3B82F6] hover:bg-blue-600 text-white px-5 py-2.5 rounded-lg text-[14px] font-semibold transition-colors">
            <Brain className="w-4 h-4" /> Run Deep Scan
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Fleet Health Score', value: '92', unit: '/100', icon: <Activity className="w-[18px] h-[18px]" />, iconStyle: 'text-[#22C55E] bg-[#22C55E]/10' },
          { label: 'Assets at Critical Risk', value: '4', unit: '', icon: <AlertTriangle className="w-[18px] h-[18px]" />, iconStyle: 'text-[#EF4444] bg-[#EF4444]/10' },
          { label: 'Prevented Downtime', value: '124', unit: ' hrs', icon: <Clock className="w-[18px] h-[18px]" />, iconStyle: 'text-[#3B82F6] bg-[#3B82F6]/10' },
        ].map((m, i) => (
          <div key={i} className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6 flex items-center justify-between">
            <div>
              <p className="text-[13px] text-[#94A3B8] font-medium mb-3">{m.label}</p>
              <div className="flex items-end gap-1">
                <span className="text-[28px] font-semibold text-[#F8FAFC] leading-none">{m.value}</span>
                {m.unit && <span className="text-[#94A3B8] text-[13px] mb-0.5">{m.unit}</span>}
              </div>
            </div>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${m.iconStyle}`}>{m.icon}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
          <div className="mb-6">
            <h3 className="text-[16px] font-semibold text-[#F8FAFC]">Downtime Trends</h3>
            <p className="text-[13px] text-[#94A3B8] mt-1">Unplanned downtime hours across all facilities</p>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={downtimeData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="dtGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="month" stroke="#334155" fontSize={12} tickLine={false} axisLine={false} tick={{ fill: '#64748B' }} />
                <YAxis stroke="#334155" fontSize={12} tickLine={false} axisLine={false} tick={{ fill: '#64748B' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="downtime" stroke="#22C55E" strokeWidth={2} fill="url(#dtGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
          <div className="mb-6">
            <h3 className="text-[16px] font-semibold text-[#F8FAFC]">Failure Frequency</h3>
            <p className="text-[13px] text-[#94A3B8] mt-1">Mechanical vs electrical anomalies, last 30 days</p>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={failureData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="week" stroke="#334155" fontSize={12} tickLine={false} axisLine={false} tick={{ fill: '#64748B' }} />
                <YAxis stroke="#334155" fontSize={12} tickLine={false} axisLine={false} tick={{ fill: '#64748B' }} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="mechanical" name="Mechanical" stroke="#FBBF24" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="electrical" name="Electrical" stroke="#3B82F6" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Risk Ranking */}
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#1E293B] flex items-center gap-2">
            <ShieldAlert className="w-[18px] h-[18px] text-[#94A3B8]" />
            <h3 className="text-[16px] font-semibold text-[#F8FAFC]">Risk Ranking</h3>
          </div>
          <div className="divide-y divide-[#1E293B]">
            {[
              { name: 'Turbine B Primary Core', type: 'Rotary', risk: 'Critical', score: 94, icon: Settings, iconStyle: 'text-[#EF4444] bg-[#EF4444]/10', textStyle: 'text-[#EF4444]' },
              { name: 'Pump Station 4 (Intake)', type: 'Fluid', risk: 'High', score: 82, icon: Zap, iconStyle: 'text-[#FBBF24] bg-[#FBBF24]/10', textStyle: 'text-[#FBBF24]' },
              { name: 'Boiler 201 Valve Array', type: 'Pressure', risk: 'Medium', score: 65, icon: Thermometer, iconStyle: 'text-[#0EA5E9] bg-[#0EA5E9]/10', textStyle: 'text-[#0EA5E9]' },
              { name: 'Conveyor Drive Motor C', type: 'Electrical', risk: 'Medium', score: 58, icon: Gauge, iconStyle: 'text-[#0EA5E9] bg-[#0EA5E9]/10', textStyle: 'text-[#0EA5E9]' },
              { name: 'HVAC Chiller Unit 2', type: 'Cooling', risk: 'Low', score: 24, icon: Activity, iconStyle: 'text-[#22C55E] bg-[#22C55E]/10', textStyle: 'text-[#22C55E]' },
            ].map((asset, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4 hover:bg-[#1E293B]/40 cursor-pointer transition-colors group">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${asset.iconStyle}`}>
                  <asset.icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-medium text-[#F8FAFC] truncate group-hover:text-[#3B82F6] transition-colors">{asset.name}</p>
                  <p className="text-[12px] text-[#64748B]">{asset.type}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className={`text-[13px] font-semibold ${asset.textStyle}`}>{asset.risk}</p>
                  <p className="text-[12px] text-[#64748B]">Score: {asset.score}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="xl:col-span-2 bg-[#0F172A] border border-[#1E293B] rounded-xl overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-[#1E293B] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="w-[18px] h-[18px] text-[#3B82F6]" />
              <h3 className="text-[16px] font-semibold text-[#F8FAFC]">AI Predictive Recommendations</h3>
            </div>
            <span className="text-[12px] font-semibold text-[#22C55E] bg-[#22C55E]/10 border border-[#22C55E]/20 px-2.5 py-1 rounded-md flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" /> Live
            </span>
          </div>
          <div className="flex-1 p-6 space-y-4 overflow-y-auto">
            {[
              {
                title: 'Schedule bearing replacement on Turbine B',
                urgency: 'Urgent — Within 48h',
                urgencyStyle: 'text-[#EF4444] bg-[#EF4444]/10',
                body: 'Vibration telemetry on Axis Y has increased 14% over 72 hours. Correlated with identical signatures from April 2022, this indicates an impending bearing failure within 3–5 operating days.',
                actions: ['Create Work Order', 'View Telemetry'],
              },
              {
                title: 'Inspect electrical contacts on Pump Station 4',
                urgency: 'Within 7 Days',
                urgencyStyle: 'text-[#FBBF24] bg-[#FBBF24]/10',
                body: 'Thermal imaging detected a 5°C localised temperature rise near the main contactor. Historical RCA data shows this precedes contact arching in 80% of similar incidents.',
                actions: ['Schedule Inspection'],
              },
              {
                title: 'Optimise lubrication interval for Conveyor C',
                urgency: 'Optimisation',
                urgencyStyle: 'text-[#3B82F6] bg-[#3B82F6]/10',
                body: 'Conveyor C is operating at 60% load capacity. Safely extending the lubrication interval from 30 to 45 days will save 12 maintenance hours per quarter without increasing wear risk.',
                actions: ['Update Maintenance Plan'],
              },
            ].map((rec, i) => (
              <div key={i} className="border border-[#1E293B] rounded-xl p-5 hover:border-[#334155] transition-colors">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <h4 className="text-[15px] font-semibold text-[#F8FAFC]">{rec.title}</h4>
                  <span className={`text-[12px] font-semibold px-2.5 py-1 rounded-md shrink-0 ${rec.urgencyStyle}`}>{rec.urgency}</span>
                </div>
                <p className="text-[14px] text-[#94A3B8] leading-relaxed mb-4">{rec.body}</p>
                <div className="flex gap-2">
                  <button className="bg-[#3B82F6] hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-[13px] font-medium transition-colors">{rec.actions[0]}</button>
                  {rec.actions[1] && (
                    <button className="border border-[#1E293B] hover:border-[#334155] text-[#94A3B8] hover:text-[#F8FAFC] px-4 py-2 rounded-lg text-[13px] font-medium transition-colors">{rec.actions[1]}</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
