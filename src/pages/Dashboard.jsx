import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { ShieldCheck, AlertTriangle, Activity, FileText, TrendingDown, Clock, ArrowUpRight, ArrowDownRight, Search, ChevronRight } from 'lucide-react';

const riskData = [
  { month: 'Jan', score: 62 },
  { month: 'Feb', score: 58 },
  { month: 'Mar', score: 71 },
  { month: 'Apr', score: 65 },
  { month: 'May', score: 54 },
  { month: 'Jun', score: 48 },
  { month: 'Jul', score: 44 },
];

const queryData = [
  { day: 'Mon', queries: 48 },
  { day: 'Tue', queries: 72 },
  { day: 'Wed', queries: 61 },
  { day: 'Thu', queries: 90 },
  { day: 'Fri', queries: 55 },
  { day: 'Sat', queries: 22 },
  { day: 'Sun', queries: 18 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-lg p-3 text-[13px]">
        <p className="text-[#94A3B8] mb-1">{label}</p>
        <p className="text-[#F8FAFC] font-semibold">{payload[0].value}</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-[30px] font-semibold text-[#F8FAFC] tracking-tight">Plant Overview</h1>
          <p className="text-[#94A3B8] text-[15px] mt-1">Monday, 22 June 2026 · North America Division</p>
        </div>
        <div className="flex items-center gap-2 text-[13px] text-[#22C55E] bg-[#0F172A] border border-[#1E293B] rounded-lg px-4 py-2 font-medium">
          <span className="w-2 h-2 rounded-full bg-[#22C55E] inline-block" />
          All Systems Operational
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Compliance Score',
            value: '88',
            unit: '/100',
            change: '+3',
            positive: true,
            icon: <ShieldCheck className="w-[18px] h-[18px]" />,
            iconColor: 'text-[#22C55E]',
            iconBg: 'bg-[#22C55E]/10'
          },
          {
            label: 'Open Incidents',
            value: '7',
            unit: ' active',
            change: '-2',
            positive: true,
            icon: <AlertTriangle className="w-[18px] h-[18px]" />,
            iconColor: 'text-[#FBBF24]',
            iconBg: 'bg-[#FBBF24]/10'
          },
          {
            label: 'Asset Health',
            value: '92',
            unit: '/100',
            change: '+1',
            positive: true,
            icon: <Activity className="w-[18px] h-[18px]" />,
            iconColor: 'text-[#3B82F6]',
            iconBg: 'bg-[#3B82F6]/10'
          },
          {
            label: 'Documents Indexed',
            value: '12,401',
            unit: '',
            change: '+145',
            positive: true,
            icon: <FileText className="w-[18px] h-[18px]" />,
            iconColor: 'text-[#94A3B8]',
            iconBg: 'bg-[#1E293B]'
          }
        ].map((kpi, i) => (
          <div key={i} className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
            <div className="flex items-start justify-between mb-4">
              <p className="text-[13px] text-[#94A3B8] font-medium">{kpi.label}</p>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${kpi.iconBg} ${kpi.iconColor}`}>
                {kpi.icon}
              </div>
            </div>
            <div className="flex items-end gap-2">
              <span className="text-[28px] font-semibold text-[#F8FAFC] leading-none">{kpi.value}</span>
              <span className="text-[#94A3B8] text-[13px] mb-1">{kpi.unit}</span>
            </div>
            <div className={`flex items-center gap-1 mt-3 text-[13px] font-medium ${kpi.positive ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>
              {kpi.positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              <span>{kpi.change} this week</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Risk Trend */}
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-[16px] font-semibold text-[#F8FAFC]">Maintenance Risk Score</h3>
              <p className="text-[13px] text-[#94A3B8] mt-1">Aggregate fleet risk over time</p>
            </div>
            <div className="flex items-center gap-1.5 text-[13px] text-[#22C55E] font-medium">
              <TrendingDown className="w-4 h-4" />
              <span>–18 pts</span>
            </div>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={riskData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="month" stroke="#334155" fontSize={12} tickLine={false} axisLine={false} tick={{ fill: '#64748B' }} />
                <YAxis stroke="#334155" fontSize={12} tickLine={false} axisLine={false} tick={{ fill: '#64748B' }} domain={[30, 80]} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={2} fill="url(#riskGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Query Volume */}
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-[16px] font-semibold text-[#F8FAFC]">AI Copilot Usage</h3>
              <p className="text-[13px] text-[#94A3B8] mt-1">Daily query volume this week</p>
            </div>
            <div className="text-[13px] text-[#94A3B8]">366 total</div>
          </div>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={queryData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="day" stroke="#334155" fontSize={12} tickLine={false} axisLine={false} tick={{ fill: '#64748B' }} />
                <YAxis stroke="#334155" fontSize={12} tickLine={false} axisLine={false} tick={{ fill: '#64748B' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="queries" fill="#3B82F6" radius={[4, 4, 0, 0]} opacity={0.85} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Queries */}
        <div className="lg:col-span-2 bg-[#0F172A] border border-[#1E293B] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E293B]">
            <h3 className="text-[16px] font-semibold text-[#F8FAFC]">Recent AI Queries</h3>
            <button className="text-[13px] text-[#3B82F6] hover:underline font-medium flex items-center gap-1">View all <ChevronRight className="w-3 h-3" /></button>
          </div>
          <div className="divide-y divide-[#1E293B]">
            {[
              { user: 'S. Jenkins', query: 'What caused Boiler B201 failure in Q3?', module: 'RCA', time: '4m ago', status: 'answered' },
              { user: 'M. Chen', query: 'Show maintenance history of Pump P101', module: 'Copilot', time: '18m ago', status: 'answered' },
              { user: 'D. Miller', query: 'What safety procedures apply to chemical storage?', module: 'Compliance', time: '1h ago', status: 'answered' },
              { user: 'E. Rostova', query: 'Which assets have overdue inspections?', module: 'Assets', time: '2h ago', status: 'answered' },
            ].map((q, i) => (
              <div key={i} className="flex items-center gap-4 px-6 py-4 hover:bg-[#0F172A]/60 transition-colors cursor-pointer">
                <div className="w-7 h-7 rounded-full bg-[#1E293B] flex items-center justify-center text-[11px] font-semibold text-[#94A3B8] shrink-0">
                  {q.user.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] text-[#F8FAFC] truncate">{q.query}</p>
                  <p className="text-[12px] text-[#64748B] mt-0.5">{q.user}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[11px] font-medium bg-[#1E293B] text-[#94A3B8] px-2 py-0.5 rounded">{q.module}</span>
                  <p className="text-[11px] text-[#64748B] mt-1.5">{q.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Incidents */}
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E293B]">
            <h3 className="text-[16px] font-semibold text-[#F8FAFC]">Active Incidents</h3>
            <span className="text-[13px] font-semibold text-[#FBBF24] bg-[#FBBF24]/10 px-2 py-0.5 rounded">7 Open</span>
          </div>
          <div className="divide-y divide-[#1E293B]">
            {[
              { id: 'INC-891', title: 'Turbine A Vibration', level: 'Critical', time: '2h ago' },
              { id: 'INC-890', title: 'Pump B Seal Leak', level: 'High', time: '5h ago' },
              { id: 'INC-889', title: 'Conveyor Belt Jam', level: 'Medium', time: '1d ago' },
              { id: 'INC-888', title: 'Boiler Pressure Spike', level: 'Low', time: '2d ago' },
            ].map((inc, i) => {
              const levelStyle = {
                Critical: 'text-[#EF4444] bg-[#EF4444]/10',
                High: 'text-[#FBBF24] bg-[#FBBF24]/10',
                Medium: 'text-[#0EA5E9] bg-[#0EA5E9]/10',
                Low: 'text-[#94A3B8] bg-[#1E293B]',
              };
              return (
                <div key={i} className="flex items-center gap-3 px-6 py-3.5 hover:bg-[#0F172A]/60 transition-colors cursor-pointer group">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${inc.level === 'Critical' ? 'bg-[#EF4444]' : inc.level === 'High' ? 'bg-[#FBBF24]' : inc.level === 'Medium' ? 'bg-[#0EA5E9]' : 'bg-[#334155]'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] text-[#F8FAFC] truncate">{inc.title}</p>
                    <p className="text-[11px] text-[#64748B] mt-0.5">{inc.id} · {inc.time}</p>
                  </div>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded shrink-0 ${levelStyle[inc.level]}`}>{inc.level}</span>
                </div>
              );
            })}
          </div>
          <div className="px-6 py-3 border-t border-[#1E293B]">
            <button className="text-[13px] text-[#3B82F6] hover:underline font-medium flex items-center gap-1">
              View all incidents <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
