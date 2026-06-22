import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, Search, Filter, Eye, X, CheckCircle2, Clock, AlertCircle, MoreVertical, File, Trash2 } from 'lucide-react';
import { documentsAPI } from '../api/services';
import { showToast } from '../utils/toast';

const StatusBadge = ({ status }) => {
  const styles = {
    Indexed: 'text-[#22C55E] bg-[#22C55E]/10',
    Processing: 'text-[#FBBF24] bg-[#FBBF24]/10',
    'Non-Compliant': 'text-[#EF4444] bg-[#EF4444]/10',
    Failed: 'text-[#EF4444] bg-[#EF4444]/10',
  };
  const icons = {
    Indexed: <CheckCircle2 className="w-3 h-3" />,
    Processing: <Clock className="w-3 h-3" />,
    'Non-Compliant': <AlertCircle className="w-3 h-3" />,
    Failed: <AlertCircle className="w-3 h-3" />,
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[12px] font-medium ${styles[status] || styles.Indexed}`}>
      {icons[status] || icons.Indexed} {status}
    </span>
  );
};

export default function Documents() {
  const navigate = useNavigate();
  const [isDragging, setIsDragging] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const fetchDocuments = async () => {
    try {
      setError(null);
      const { data } = await documentsAPI.getAll({ search: search || undefined });
      setDocuments(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchDocuments, search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [search]);

  const handleUpload = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);
        await documentsAPI.upload(formData);
      }
      await fetchDocuments();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleUpload(e.dataTransfer.files);
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this document?')) return;
    try {
      await documentsAPI.delete(id);
      if (selectedDoc?.id === id) setSelectedDoc(null);
      await fetchDocuments();
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleOpenInCopilot = () => {
    if (!selectedDoc?.id) {
      console.error('[Documents] Open in Copilot: no document selected');
      showToast('No document selected', 'error');
      return;
    }

    console.log('[Documents] Open in Copilot clicked:', {
      documentId: selectedDoc.id,
      documentName: selectedDoc.name,
    });

    navigate(`/dashboard/copilot?documentId=${selectedDoc.id}`, {
      state: {
        documentId: selectedDoc.id,
        documentName: selectedDoc.name,
        documentType: selectedDoc.type,
      },
    });
  };

  const getFilenameFromResponse = (response, fallbackName) => {
    const disposition = response.headers['content-disposition'];
    if (!disposition) return fallbackName;

    const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
    if (utf8Match) return decodeURIComponent(utf8Match[1]);

    const match = disposition.match(/filename="?([^"]+)"?/i);
    return match?.[1] || fallbackName;
  };

  const handleDownload = async () => {
    if (!selectedDoc?.id) {
      console.error('[Documents] Download: no document selected');
      showToast('No document selected', 'error');
      return;
    }

    setDownloading(true);
    console.log('[Documents] Download clicked:', {
      documentId: selectedDoc.id,
      documentName: selectedDoc.name,
    });

    try {
      const response = await documentsAPI.download(selectedDoc.id);
      const filename = getFilenameFromResponse(response, selectedDoc.name);

      const blob = new Blob([response.data], {
        type: response.headers['content-type'] || 'application/octet-stream',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      console.log('[Documents] Download completed:', filename);
      showToast(`Downloaded ${filename}`, 'success');
    } catch (err) {
      const message = err.parsedMessage || err.message || err.response?.data?.message || 'Download failed';
      console.error('[Documents] Download failed:', {
        documentId: selectedDoc.id,
        message,
        error: err,
      });
      setError(message);
      showToast(message, 'error');
    } finally {
      setDownloading(false);
    }
  };

  const filtered = documents;

  return (
    <div className="flex h-[calc(100vh-8rem)] -m-8">
      <input ref={fileInputRef} type="file" multiple accept=".pdf,.docx,.doc,.xlsx,.xls,.png,.jpg,.jpeg" className="hidden" onChange={(e) => handleUpload(e.target.files)} />

      <div className={`flex-1 flex flex-col transition-all ${selectedDoc ? 'w-[calc(100%-400px)]' : 'w-full'}`}>
        <div className="px-8 py-6 border-b border-[#1E293B] bg-[#020617]">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-[24px] font-semibold text-[#F8FAFC] tracking-tight">Document Intelligence</h1>
              <p className="text-[#94A3B8] text-[14px] mt-1">{documents.length} documents indexed · Last sync 4 minutes ago</p>
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="bg-[#3B82F6] hover:bg-blue-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-[14px] font-medium transition-colors flex items-center gap-2"
            >
              <Upload className="w-4 h-4" /> {uploading ? 'Uploading...' : 'Upload Documents'}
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
          {error && <p className="text-[#EF4444] text-[13px] mt-3">{error}</p>}
        </div>

        <div
          onDragEnter={() => setIsDragging(true)}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onDragOver={e => e.preventDefault()}
          className={`mx-8 mt-6 border-2 border-dashed rounded-xl p-6 text-center transition-colors ${isDragging ? 'border-[#3B82F6] bg-[#3B82F6]/5' : 'border-[#1E293B] hover:border-[#334155]'}`}
        >
          <Upload className={`w-6 h-6 mx-auto mb-2 ${isDragging ? 'text-[#3B82F6]' : 'text-[#64748B]'}`} />
          <p className="text-[14px] font-medium text-[#F8FAFC]">Drop files here or <span onClick={() => fileInputRef.current?.click()} className="text-[#3B82F6] cursor-pointer hover:underline">browse</span></p>
          <p className="text-[12px] text-[#64748B] mt-1">Supports PDF, DOCX, XLS — OCR enabled for scanned documents</p>
        </div>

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
                {loading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-5 py-4"><div className="h-4 bg-[#1E293B] rounded w-48" /></td>
                      <td className="px-5 py-4"><div className="h-4 bg-[#1E293B] rounded w-24" /></td>
                      <td className="px-5 py-4"><div className="h-4 bg-[#1E293B] rounded w-20" /></td>
                      <td className="px-5 py-4"><div className="h-4 bg-[#1E293B] rounded w-24" /></td>
                      <td className="px-5 py-4"><div className="h-6 bg-[#1E293B] rounded w-20" /></td>
                      <td className="px-5 py-4" />
                    </tr>
                  ))
                ) : (
                  filtered.map(doc => (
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
                          <button onClick={(e) => handleDelete(doc.id, e)} className="p-1.5 rounded hover:bg-[#1E293B] text-[#64748B] hover:text-[#EF4444] transition-colors"><Trash2 className="w-4 h-4" /></button>
                          <button className="p-1.5 rounded hover:bg-[#1E293B] text-[#64748B] hover:text-[#F8FAFC] transition-colors"><MoreVertical className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
            {!loading && filtered.length === 0 && (
              <div className="py-20 text-center">
                <File className="w-8 h-8 mx-auto mb-3 text-[#334155]" />
                <p className="text-[15px] font-medium text-[#94A3B8]">No documents found</p>
                <p className="text-[13px] text-[#64748B] mt-1">Try adjusting your search or upload a new document.</p>
              </div>
            )}
          </div>
        </div>
      </div>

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
                {selectedDoc.aiInsights?.references?.length > 0 && (
                  <p>· Document references <strong className="text-[#F8FAFC]">{selectedDoc.aiInsights.references.join(', ')}</strong>.</p>
                )}
                <p>· <strong className={selectedDoc.status === 'Non-Compliant' ? 'text-[#EF4444]' : 'text-[#22C55E]'}>{selectedDoc.aiInsights?.complianceNote || 'Analysis pending'}</strong></p>
                <p>· Linked to <strong className="text-[#F8FAFC]">{selectedDoc.aiInsights?.linkedAssets || 1} assets</strong> in the knowledge graph.</p>
              </div>
            </div>
          </div>
          <div className="p-6 border-t border-[#1E293B] flex gap-3">
            <button
              onClick={handleOpenInCopilot}
              className="flex-1 bg-[#3B82F6] hover:bg-blue-600 text-white py-2.5 rounded-lg text-[14px] font-medium transition-colors"
            >
              Open in Copilot
            </button>
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="px-4 py-2.5 bg-[#1E293B] hover:bg-[#334155] text-[#94A3B8] hover:text-[#F8FAFC] rounded-lg text-[14px] font-medium transition-colors disabled:opacity-50"
            >
              {downloading ? 'Downloading...' : 'Download'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
