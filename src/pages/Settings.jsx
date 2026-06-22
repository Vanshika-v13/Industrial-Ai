import React, { useState, useEffect } from 'react';
import { Building2, Users, Key, Shield, Plus, Search, CheckCircle2, Clock, MoreVertical, Activity, ListOrdered, Download, Lock, Globe } from 'lucide-react';
import { settingsAPI } from '../api/services';
import { getInitials, timeAgo } from '../utils/formatters';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('users');
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    settingsAPI.get()
      .then(({ data }) => setSettings(data.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const tabs = [
    { id: 'org', label: 'Organization', icon: Building2 },
    { id: 'users', label: 'Users & Roles', icon: Users },
    { id: 'access', label: 'Access Control', icon: Key },
    { id: 'security', label: 'Security & Audit', icon: Shield },
  ];

  if (error) {
    return <div className="flex items-center justify-center h-64"><p className="text-[#EF4444]">{error}</p></div>;
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] -m-8">
      <div className="w-56 border-r border-[#1E293B] bg-[#020617] flex flex-col p-3">
        <div className="px-3 py-4 mb-2">
          <h2 className="text-[16px] font-semibold text-[#F8FAFC]">Settings</h2>
          <p className="text-[12px] text-[#64748B] mt-0.5">Enterprise Admin Controls</p>
        </div>
        <div className="space-y-1">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-[14px] font-medium ${activeTab === tab.id ? 'bg-[#3B82F6]/10 text-[#3B82F6]' : 'text-[#94A3B8] hover:bg-[#0F172A] hover:text-[#F8FAFC]'}`}>
              <tab.icon className="w-[18px] h-[18px]" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 bg-[#020617]">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-8 bg-[#1E293B] rounded w-64" />
            <div className="h-48 bg-[#1E293B] rounded-xl" />
          </div>
        ) : (
          <>
            {activeTab === 'org' && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-[24px] font-semibold text-[#F8FAFC]">Organization Settings</h3>
                  <p className="text-[15px] text-[#94A3B8] mt-1">Manage organizational units and enterprise profiles.</p>
                </div>
                <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-2">
                      <Globe className="w-[18px] h-[18px] text-[#94A3B8]" />
                      <h4 className="text-[16px] font-semibold text-[#F8FAFC]">Active Organization</h4>
                    </div>
                    <button className="text-[13px] font-medium text-[#3B82F6] hover:underline">Switch Org</button>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-[#020617] border border-[#1E293B] rounded-xl mb-6">
                    <div className="w-10 h-10 rounded-lg bg-[#3B82F6] flex items-center justify-center text-white font-bold">GM</div>
                    <div>
                      <h5 className="text-[15px] font-semibold text-[#F8FAFC]">{settings?.organization?.name}</h5>
                      <p className="text-[13px] text-[#64748B]">Enterprise ID: {settings?.organization?.enterpriseId}</p>
                    </div>
                    <span className="ml-auto text-[12px] font-semibold bg-[#3B82F6]/10 text-[#3B82F6] border border-[#3B82F6]/20 px-2.5 py-1 rounded-md">{settings?.organization?.plan}</span>
                  </div>
                  <h4 className="text-[15px] font-semibold text-[#F8FAFC] mb-4">Organizational Units</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(settings?.divisions || []).map((div, i) => (
                      <div key={i} className={`p-4 rounded-xl border cursor-pointer transition-colors ${div.active ? 'border-[#3B82F6]/40 bg-[#3B82F6]/5' : 'border-[#1E293B] hover:border-[#334155]'}`}>
                        <p className="text-[15px] font-semibold text-[#F8FAFC] mb-1">{div.name}</p>
                        <p className="text-[13px] text-[#64748B]">{div.users} Users · {div.plants} Plants</p>
                      </div>
                    ))}
                    <div className="p-4 rounded-xl border border-dashed border-[#334155] flex items-center justify-center text-[#64748B] hover:text-[#94A3B8] hover:border-[#475569] cursor-pointer transition-colors">
                      <Plus className="w-4 h-4 mr-2" /> Add Division
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div className="space-y-8">
                <div className="flex justify-between items-end">
                  <div>
                    <h3 className="text-[24px] font-semibold text-[#F8FAFC]">User & Role Management</h3>
                    <p className="text-[15px] text-[#94A3B8] mt-1">Manage team members, roles, and platform access.</p>
                  </div>
                  <button className="flex items-center gap-2 bg-[#3B82F6] hover:bg-blue-600 text-white px-4 py-2.5 rounded-lg text-[14px] font-semibold transition-colors">
                    <Plus className="w-4 h-4" /> Invite User
                  </button>
                </div>
                <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl overflow-hidden">
                  <div className="flex gap-3 p-4 border-b border-[#1E293B]">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input type="text" placeholder="Search users..." className="w-full bg-[#020617] border border-[#1E293B] rounded-lg py-2 pl-9 pr-4 text-[14px] text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6] transition-colors placeholder:text-[#64748B]" />
                    </div>
                    <select className="bg-[#020617] border border-[#1E293B] rounded-lg px-3 py-2 text-[14px] text-[#94A3B8] focus:outline-none focus:border-[#3B82F6]">
                      <option>All Roles</option>
                      <option>Plant Engineer</option>
                      <option>Safety Officer</option>
                      <option>Admin</option>
                    </select>
                  </div>
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-[#1E293B] text-[12px] font-semibold text-[#64748B] uppercase tracking-wider">
                        <th className="px-6 py-3.5">User</th>
                        <th className="px-6 py-3.5">Role</th>
                        <th className="px-6 py-3.5">Division</th>
                        <th className="px-6 py-3.5">Status</th>
                        <th className="px-6 py-3.5"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E293B]">
                      {(settings?.users || []).map((user, i) => (
                        <tr key={user.id || i} className="hover:bg-[#1E293B]/40 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#1E293B] flex items-center justify-center text-[12px] font-semibold text-[#94A3B8]">
                                {getInitials(user.name)}
                              </div>
                              <div>
                                <p className="text-[14px] font-medium text-[#F8FAFC]">{user.name}</p>
                                <p className="text-[12px] text-[#64748B]">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-[13px] font-medium text-[#94A3B8] bg-[#1E293B] px-2.5 py-1 rounded-md">{user.role}</span>
                          </td>
                          <td className="px-6 py-4 text-[14px] text-[#94A3B8]">{user.department}</td>
                          <td className="px-6 py-4">
                            {user.isActive !== false
                              ? <span className="flex items-center gap-1.5 text-[13px] font-medium text-[#22C55E]"><CheckCircle2 className="w-3.5 h-3.5" /> Active</span>
                              : <span className="flex items-center gap-1.5 text-[13px] font-medium text-[#FBBF24]"><Clock className="w-3.5 h-3.5" /> Invited</span>}
                          </td>
                          <td className="px-6 py-4">
                            <button className="p-1.5 rounded hover:bg-[#1E293B] text-[#64748B] hover:text-[#F8FAFC] transition-colors">
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'access' && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-[24px] font-semibold text-[#F8FAFC]">Document & Asset Access Control</h3>
                  <p className="text-[15px] text-[#94A3B8] mt-1">Configure permission boundaries based on roles and document metadata.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-5">
                      <Lock className="w-[18px] h-[18px] text-[#94A3B8]" />
                      <h4 className="text-[16px] font-semibold text-[#F8FAFC]">Confidentiality Tiers</h4>
                    </div>
                    <div className="space-y-3">
                      {(settings?.confidentialityTiers || []).map((t, i) => (
                        <div key={i} className="p-4 bg-[#020617] border border-[#1E293B] rounded-xl">
                          <div className="flex items-center justify-between mb-2">
                            <span className={`text-[12px] font-bold uppercase border px-2 py-0.5 rounded ${i === 0 ? 'text-[#EF4444] bg-[#EF4444]/10 border-[#EF4444]/20' : 'text-[#FBBF24] bg-[#FBBF24]/10 border-[#FBBF24]/20'}`}>{t.tier}</span>
                            <span className="text-[12px] text-[#64748B]">{t.count}</span>
                          </div>
                          <p className="text-[13px] text-[#94A3B8] mb-2">{t.description}</p>
                          <p className="text-[13px] font-medium text-[#F8FAFC]">Access: {t.access}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-5">
                      <Key className="w-[18px] h-[18px] text-[#94A3B8]" />
                      <h4 className="text-[16px] font-semibold text-[#F8FAFC]">Data Source Integration</h4>
                    </div>
                    <div className="space-y-3">
                      {(settings?.integrations || []).map((src, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-[#020617] border border-[#1E293B] rounded-xl">
                          <div>
                            <p className="text-[14px] font-semibold text-[#F8FAFC]">{src.name}</p>
                            <p className="text-[12px] text-[#64748B]">{src.description}</p>
                          </div>
                          <div className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors ${src.enabled ? 'bg-[#3B82F6]' : 'bg-[#334155]'}`}>
                            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${src.enabled ? 'right-1' : 'left-1'}`} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-8">
                <div className="flex justify-between items-end">
                  <div>
                    <h3 className="text-[24px] font-semibold text-[#F8FAFC]">Security & Audit Trail</h3>
                    <p className="text-[15px] text-[#94A3B8] mt-1">Monitor platform activity, AI queries, and authentication events.</p>
                  </div>
                  <button className="flex items-center gap-2 border border-[#1E293B] hover:border-[#334155] bg-[#0F172A] text-[#94A3B8] hover:text-[#F8FAFC] px-4 py-2.5 rounded-lg text-[14px] font-medium transition-colors">
                    <Download className="w-4 h-4" /> Export Logs
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { label: 'MFA Enforcement', value: settings?.security?.mfaEnforcement || '100%', valueStyle: 'text-[#22C55E]' },
                    { label: 'Failed Logins (24h)', value: String(settings?.security?.failedLogins24h ?? 0), valueStyle: 'text-[#F8FAFC]' },
                    { label: 'AI Queries Processed', value: String(settings?.security?.aiQueriesProcessed ?? 0), valueStyle: 'text-[#3B82F6]' },
                  ].map((m, i) => (
                    <div key={i} className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-5">
                      <p className="text-[13px] text-[#94A3B8] font-medium mb-2">{m.label}</p>
                      <p className={`text-[28px] font-semibold leading-none ${m.valueStyle}`}>{m.value}</p>
                    </div>
                  ))}
                </div>
                <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl overflow-hidden">
                  <div className="px-6 py-4 border-b border-[#1E293B] flex items-center gap-2">
                    <ListOrdered className="w-[18px] h-[18px] text-[#94A3B8]" />
                    <h3 className="text-[16px] font-semibold text-[#F8FAFC]">System Audit Log</h3>
                  </div>
                  <div className="divide-y divide-[#1E293B]">
                    {(settings?.auditLogs || []).map((log, i) => (
                      <div key={i} className="flex items-center gap-4 px-6 py-4 hover:bg-[#1E293B]/40 transition-colors">
                        <div className={`w-2 h-2 rounded-full shrink-0 ${log.success ? 'bg-[#22C55E]' : 'bg-[#EF4444]'}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-[14px] font-semibold text-[#F8FAFC]">{log.action}</p>
                          <p className="text-[12px] text-[#64748B] mt-0.5"><span className="text-[#94A3B8]">{log.user}</span> · {log.target}</p>
                        </div>
                        <p className="text-[12px] text-[#64748B] shrink-0">{log.createdAt ? timeAgo(log.createdAt) : ''}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
