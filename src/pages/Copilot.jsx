import React, { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageSquare, Send, FileText, ChevronRight, RotateCcw } from 'lucide-react';
import { copilotAPI, documentsAPI } from '../api/services';
import { timeAgo } from '../utils/formatters';
import { showToast } from '../utils/toast';

export default function Copilot() {
  const [searchParams] = useSearchParams();
  const documentId = searchParams.get('documentId');
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [documentContext, setDocumentContext] = useState(null);
  const [loadingDocument, setLoadingDocument] = useState(false);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    copilotAPI.getHistory()
      .then(({ data }) => setConversations(data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!documentId) {
      setDocumentContext(null);
      return;
    }

    let cancelled = false;
    setLoadingDocument(true);
    setError(null);
    console.log('[Copilot] Loading document context for:', documentId);

    documentsAPI.getById(documentId)
      .then(({ data }) => {
        if (cancelled) return;
        const doc = data.data || data.document;
        console.log('[Copilot] Document context loaded:', doc?.name);
        setDocumentContext(doc);
        setMessages([]);
        setActiveChatId(null);
      })
      .catch((err) => {
        if (cancelled) return;
        const message = err.response?.data?.message || 'Failed to load document context';
        console.error('[Copilot] Failed to load document context:', {
          documentId,
          message,
          error: err,
        });
        setError(message);
        showToast(message, 'error');
      })
      .finally(() => {
        if (!cancelled) setLoadingDocument(false);
      });

    return () => { cancelled = true; };
  }, [documentId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const loadChat = async (chatId) => {
    try {
      const { data } = await copilotAPI.getChat(chatId);
      setActiveChatId(chatId);
      setMessages(data.data.messages.map((m) => ({
        role: m.role,
        content: m.content,
        confidence: m.confidence,
        sources: m.sources,
        followups: m.followups,
      })));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load conversation');
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isThinking) return;
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    const question = input;
    setInput('');
    setIsThinking(true);
    setError(null);

    try {
      const { data } = await copilotAPI.query(question, activeChatId, documentId || undefined);
      const result = data.data;
      setActiveChatId(result.chatId);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: result.answer,
        confidence: result.confidence,
        sources: result.citations?.map(c => ({ name: c.name, type: c.type })) || [],
        followups: result.followups || [],
      }]);
      const historyRes = await copilotAPI.getHistory();
      setConversations(historyRes.data.data);
    } catch (err) {
      const message = err.response?.data?.message || 'Query failed';
      console.error('[Copilot] Query failed:', { documentId, message, error: err });
      setError(message);
      showToast(message, 'error');
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setIsThinking(false);
    }
  };

  const handleFollowup = (q) => setInput(q);

  const handleNewChat = () => {
    setMessages([]);
    setActiveChatId(null);
    setError(null);
  };

  const suggestedQuestions = documentContext
    ? [
        `Summarize the key points in ${documentContext.name}`,
        `What compliance or safety issues are mentioned in ${documentContext.name}?`,
        `What assets are referenced in ${documentContext.name}?`,
      ]
    : [
        'What caused Boiler B201 failure?',
        'Show maintenance history of Pump P101',
        'What safety procedures apply to chemical storage?',
      ];

  return (
    <div className="flex h-[calc(100vh-8rem)] -m-8">
      <div className="w-64 border-r border-[#1E293B] bg-[#020617] flex flex-col">
        <div className="p-4 border-b border-[#1E293B] flex items-center justify-between">
          <h2 className="text-[14px] font-semibold text-[#F8FAFC]">Conversations</h2>
          <button onClick={handleNewChat} className="text-[#94A3B8] hover:text-[#F8FAFC] transition-colors">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="px-3 py-2.5 rounded-lg mb-1 animate-pulse">
                <div className="h-4 bg-[#1E293B] rounded w-full mb-2" />
                <div className="h-3 bg-[#1E293B] rounded w-1/2" />
              </div>
            ))
          ) : conversations.length === 0 ? (
            <p className="text-[12px] text-[#64748B] px-3 py-2">No conversations yet</p>
          ) : (
            conversations.map((conv, i) => (
              <div
                key={conv.id}
                onClick={() => loadChat(conv.id)}
                className={`px-3 py-2.5 rounded-lg cursor-pointer mb-1 ${activeChatId === conv.id ? 'bg-[#1E293B]' : 'hover:bg-[#0F172A]'} transition-colors`}
              >
                <p className="text-[13px] text-[#F8FAFC] font-medium truncate">{conv.label}</p>
                <p className="text-[11px] text-[#64748B] mt-0.5">{timeAgo(conv.time)}</p>
              </div>
            ))
          )}
        </div>
        <div className="p-3 border-t border-[#1E293B]">
          <button onClick={handleNewChat} className="w-full flex items-center gap-2 px-3 py-2 text-[13px] font-medium text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#0F172A] rounded-lg transition-colors">
            <MessageSquare className="w-4 h-4" />
            New Conversation
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-[#020617]">
        <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8">
          {messages.length === 0 && !isThinking && (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-xl bg-[#0F172A] border border-[#1E293B] flex items-center justify-center mb-6">
                <MessageSquare className="w-6 h-6 text-[#3B82F6]" />
              </div>
              <h3 className="text-[18px] font-semibold text-[#F8FAFC] mb-3">AI Knowledge Copilot</h3>
              {loadingDocument ? (
                <p className="text-[15px] text-[#94A3B8] max-w-sm">Loading document context…</p>
              ) : documentContext ? (
                <p className="text-[15px] text-[#94A3B8] max-w-sm">
                  Ask questions about <strong className="text-[#F8FAFC]">{documentContext.name}</strong>. Responses are scoped to this document.
                </p>
              ) : (
                <p className="text-[15px] text-[#94A3B8] max-w-sm">Ask questions about your assets, maintenance records, safety procedures, or any operational knowledge.</p>
              )}
              <div className="mt-8 grid grid-cols-1 gap-3 w-full max-w-lg">
                {suggestedQuestions.map((q, i) => (
                  <button key={i} onClick={() => handleFollowup(q)} className="text-left px-4 py-3 bg-[#0F172A] border border-[#1E293B] rounded-lg text-[14px] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#334155] transition-colors">
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i}>
              {msg.role === 'user' ? (
                <div className="flex justify-end">
                  <div className="max-w-xl bg-[#3B82F6] text-white px-5 py-3 rounded-xl rounded-tr-sm text-[15px]">
                    {msg.content}
                  </div>
                </div>
              ) : (
                <div className="max-w-3xl">
                  <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-[#3B82F6]/10 flex items-center justify-center">
                          <MessageSquare className="w-3.5 h-3.5 text-[#3B82F6]" />
                        </div>
                        <span className="text-[13px] font-semibold text-[#3B82F6]">IndustrialBrain AI</span>
                      </div>
                      {msg.confidence && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] text-[#94A3B8]">Confidence</span>
                          <span className="text-[13px] font-semibold text-[#22C55E]">{msg.confidence}%</span>
                        </div>
                      )}
                    </div>
                    <div className="text-[15px] text-[#F8FAFC] leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: msg.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                  </div>

                  {msg.sources?.length > 0 && (
                    <div className="mt-3">
                      <p className="text-[12px] text-[#64748B] font-medium mb-2 ml-1">Sources referenced:</p>
                      <div className="flex flex-wrap gap-2">
                        {msg.sources.map((s, j) => (
                          <div key={j} className="flex items-center gap-2 px-3 py-1.5 bg-[#0F172A] border border-[#1E293B] rounded-lg hover:border-[#334155] transition-colors cursor-pointer">
                            <FileText className="w-3.5 h-3.5 text-[#64748B]" />
                            <span className="text-[12px] text-[#94A3B8]">{s.name}</span>
                            <span className="text-[10px] font-medium text-[#3B82F6]">{s.type}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {msg.followups?.length > 0 && (
                    <div className="mt-4">
                      <p className="text-[12px] text-[#64748B] font-medium mb-2 ml-1">Suggested follow-ups:</p>
                      <div className="flex flex-col gap-1.5">
                        {msg.followups.map((q, j) => (
                          <button key={j} onClick={() => handleFollowup(q)} className="flex items-center gap-2 text-left px-3 py-2 bg-[#0F172A] border border-[#1E293B] rounded-lg text-[13px] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#334155] transition-colors group w-fit">
                            <ChevronRight className="w-3 h-3 text-[#3B82F6] group-hover:translate-x-0.5 transition-transform" />
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {isThinking && (
            <div className="max-w-3xl">
              <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-[13px] text-[#64748B]">Searching knowledge base…</span>
                </div>
              </div>
            </div>
          )}
          {error && <p className="text-[#EF4444] text-[14px] text-center">{error}</p>}
          <div ref={endRef} />
        </div>

        <div className="border-t border-[#1E293B] bg-[#020617] p-6">
          <div className="max-w-4xl mx-auto flex gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder={documentContext
                  ? `Ask about ${documentContext.name}...`
                  : 'Ask anything about your assets, maintenance records, or SOPs...'}
                className="w-full bg-[#0F172A] border border-[#1E293B] rounded-lg py-3 px-4 text-[15px] text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6] transition-colors placeholder:text-[#64748B]"
              />
            </div>
            <button
              onClick={handleSend}
              disabled={!input.trim() || isThinking}
              className="bg-[#3B82F6] hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-white px-5 py-3 rounded-lg transition-colors flex items-center gap-2 font-medium text-[15px]"
            >
              <Send className="w-4 h-4" /> Send
            </button>
          </div>
          <p className="text-center text-[11px] text-[#64748B] mt-3">Responses are generated from your indexed document library. Always verify critical information against source documents.</p>
        </div>
      </div>
    </div>
  );
}
