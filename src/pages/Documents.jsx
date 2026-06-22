import React, { useState } from 'react';
import { Upload, FileText, Search, Filter, Eye, X, CheckCircle2, Clock, AlertCircle, MoreVertical, File } from 'lucide-react';

const MOCK_DOCS = [
  { id: 1, name: 'LOTO_Procedure_v4.pdf', type: 'PDF', size: '2.4 MB', date: 'Jun 20, 2026', asset: 'Pump P101', department: 'Safety', status: 'Indexed' },
  { id: 2, name: 'Turbine_A_Maintenance_Q3.xlsx', type: 'XLS', size: '1.1 MB', date: 'Jun 18, 2026', asset: 'Turbine A', department: 'Maintenance', status: 'Indexed' },
  { id: 3, name: 'Chem_Storage_SOP.docx', type: 'DOCX', size: '880 KB', date: 'Jun 15, 2026', asset: 'Chemical Store', department: 'EHS', status: 'Non-Compliant' },
  { id: 4, name: 'Boiler_B201_Inspection.pdf', type: 'PDF', size: '3.7 MB', date: 'Jun 12, 2026', asset: 'Boiler B201', department: 'Operations', status: 'Processing' },
  { id: 5, name: 'Conveyor_C1_Overhaul_Report.pdf', type: 'PDF', size: '5.2 MB', date: 'Jun 10, 2026', asset: 'Conveyor C1', department: 'Engineering', status: 'Indexed' },
  { id: 6, name: 'Q2_Audit_Report_OSHA.pdf', type: 'PDF', size: '7.8 MB', date: 'May 28, 2026', asset: 'All Assets', department: 'Compliance', status: 'Indexed' },
];

const StatusBadge = ({ status }) => {
  const styles = {
    Indexed: 'text-[#22C55E] bg-[#22C55E]/10',
    Processing: 'text-[#FBBF24] bg-[#FBBF24]/10',
    'Non-Compliant': 'text-[#EF4444] bg-[#EF4444]/10',
  };
  const icons = {
    Indexed: <CheckCircle2 className="w-3 h-3" />,
    Processing: <Clock className="w-3 h-3" />,
    'Non-Compliant': <AlertCircle className="w-3 h-3" />,
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium ${styles[status]}`}>
      {icons[status]} {status}
    </span>
  );
};

export default function Documents() {
  const [isDragging, setIsDragging] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedDoc, setSelectedDoc] = useState(null);

  const filtered = MOCK_DOCS.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.asset.toLowerCase().includes(search.toLowerCase()) ||
    d.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-[calc(100vh-8rem)] -m-8">
      
      {/* Main Panel */}
      <div className={`flex-1 flex flex-col transition-all ${selectedDoc ? 'w-[calc(100%-400px)]' : 'w-full'}`}>
        
        {/* Header */}
        <div className="px-8 py-6 border-b border-[#1E293B] bg-[#020617]">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-[24px] font-semibold text-[#F8FAFC] tracking-tight">Document Intelligence</h1>
              <p className="text-[#94A3B8] text-[14px] mt-1">{MOCK_DOCS.length} documents indexed · Last sync 4 minutes ago</p>
            </div>
            <button className="bg-[#3B82F6] hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-[14px] font-medium transition-colors flex items-center gap-2">
              <Upload className="w-4 h-4" /> Upload Documents
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                type="text"
                placeholder="Search documents..."
                className="w-full bg-[#0F172A] border border-[#1E293B] rounded-lg py-2 pl-9 pr-4 text-[14px] text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6] transition-colors placeholder:text-[#64748B]"
              />
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-[#0F172A] border border-[#1E293B] rounded-lg text-[14px] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#334155] transition-colors font-medium">
              <Filter className="w-4 h-4" /> Filter
            </button>
          </div>
        </div>

        {/* Upload Zone */}
        <div
          onDragEnter={() => setIsDragging(true)}
          onDragLeave={() => setIsDragging(false)}
          onDrop={() => setIsDragging(false)}
          onDragOver={e => e.preventDefault()}
          className={`mx-8 mt-6 border-2 border-dashed rounded-xl p-6 text-center transition-colors ${isDragging ? 'border-[#3B82F6] bg-[#3B82F6]/5' : 'border-[#1E293B] hover:border-[#334155]'}`}
        >
          <Upload className={`w-6 h-6 mx-auto mb-2 ${isDragging ? 'text-[#3B82F6]' : 'text-[#64748B]'}`} />
          <p className="text-[14px] font-medium text-[#F8FAFC]">Drop files here or <span className="text-[#3B82F6] cursor-pointer hover:underline">browse</span></p>
          <p className="text-[12px] text-[#64748B] mt-1">Supports PDF, DOCX, XLS — OCR enabled for scanned documents</p>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto px-8 py-6">
          <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-[#1E293B] bg-[#0F172A]">
                  <th className="px-5 py-3.5 text-[12px] font-semibold text-[#64748B] uppercase tracking-wider">Document</th>
                  <th className="px-5 py-3.5 text-[12px] font-semibold text-[#64748B] uppercase tracking-wider">Asset</th>
                  <th className="px-5 py-3.5 text-[12px] font-semibold text-[#64748B] uppercase tracking-wider">Department</th>
                  <th className="px-5 py-3.5 text-[12px] font-semibold text-[#64748B] uppercase tracking-wider">Date</th>
                  <th className="px-5 py-3.5 text-[12px] font-semibold text-[#64748B] uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3.5 text-[12px] font-semibold text-[#64748B] uppercase tracking-wider"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]">
                {filtered.map(doc => (
                  <tr key={doc.id} className="hover:bg-[#1E293B]/40 transition-colors cursor-pointer group" onClick={() => setSelectedDoc(doc)}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#1E293B] flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4 text-[#64748B]" />
                        </div>
                        <div>
                          <p className="text-[14px] font-medium text-[#F8FAFC]">{doc.name}</p>
                          <p className="text-[12px] text-[#64748B]">{doc.type} · {doc.size}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[14px] text-[#94A3B8]">{doc.asset}</td>
                    <td className="px-5 py-4 text-[14px] text-[#94A3B8]">{doc.department}</td>
                    <td className="px-5 py-4 text-[14px] text-[#94A3B8]">{doc.date}</td>
                    <td className="px-5 py-4"><StatusBadge status={doc.status} /></td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 rounded hover:bg-[#1E293B] text-[#64748B] hover:text-[#F8FAFC] transition-colors"><Eye className="w-4 h-4" /></button>
                        <button className="p-1.5 rounded hover:bg-[#1E293B] text-[#64748B] hover:text-[#F8FAFC] transition-colors"><MoreVertical className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="py-20 text-center">
                <File className="w-8 h-8 mx-auto mb-3 text-[#334155]" />
                <p className="text-[15px] font-medium text-[#94A3B8]">No documents found</p>
                <p className="text-[13px] text-[#64748B] mt-1">Try adjusting your search or upload a new document.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Preview Panel */}
      {selectedDoc && (
        <div className="w-[400px] border-l border-[#1E293B] bg-[#0F172A] flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E293B]">
            <h3 className="text-[15px] font-semibold text-[#F8FAFC]">Document Details</h3>
            <button onClick={() => setSelectedDoc(null)} className="p-1.5 rounded-lg hover:bg-[#1E293B] text-[#64748B] hover:text-[#F8FAFC] transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            <div className="w-16 h-16 rounded-xl bg-[#1E293B] flex items-center justify-center mb-6">
              <FileText className="w-8 h-8 text-[#64748B]" />
            </div>
            <h4 className="text-[16px] font-semibold text-[#F8FAFC] mb-1 break-all">{selectedDoc.name}</h4>
            <p className="text-[13px] text-[#64748B] mb-6">{selectedDoc.type} · {selectedDoc.size}</p>
            
            <div className="space-y-4 mb-8">
              {[
                { label: 'Asset', value: selectedDoc.asset },
                { label: 'Department', value: selectedDoc.department },
                { label: 'Uploaded', value: selectedDoc.date },
                { label: 'Status', value: selectedDoc.status },
              ].map((row, i) => (
                <div key={i} className="flex justify-between items-center py-3 border-b border-[#1E293B]">
                  <span className="text-[13px] text-[#64748B]">{row.label}</span>
                  <span className="text-[13px] font-medium text-[#F8FAFC]">{row.value}</span>
                </div>
              ))}
            </div>

            <div className="bg-[#020617] border border-[#1E293B] rounded-xl p-5">
              <h4 className="text-[13px] font-semibold text-[#94A3B8] uppercase tracking-wider mb-3">AI Insights</h4>
              <div className="space-y-3 text-[13px] text-[#94A3B8] leading-relaxed">
                <p>· Document references <strong className="text-[#F8FAFC]">OSHA 1910.147</strong> and covers Lockout/Tagout procedures for all pump variants.</p>
                <p>· <strong className="text-[#22C55E]">No compliance gaps</strong> detected against current regulatory standards.</p>
                <p>· Linked to <strong className="text-[#F8FAFC]">4 assets</strong> in the knowledge graph.</p>
              </div>
            </div>
          </div>
          <div className="p-6 border-t border-[#1E293B] flex gap-3">
            <button className="flex-1 bg-[#3B82F6] hover:bg-blue-600 text-white py-2.5 rounded-lg text-[14px] font-medium transition-colors">
              Open in Copilot
            </button>
            <button className="px-4 py-2.5 bg-[#1E293B] hover:bg-[#334155] text-[#94A3B8] hover:text-[#F8FAFC] rounded-lg text-[14px] font-medium transition-colors">
              Download
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
