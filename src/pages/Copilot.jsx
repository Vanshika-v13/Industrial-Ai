import React, { useState, useRef } from 'react';
import { MessageSquare, Send, FileText, ChevronRight, RotateCcw } from 'lucide-react';

const SAMPLE_CONVERSATION = [
  {
    role: 'user',
    content: 'What caused Boiler B201 failure in October 2023?',
  },
  {
    role: 'assistant',
    content: 'Based on cross-referencing the **Incident Report INC-2023-891**, the **Q2 Overhaul Log**, and the **September Inspection Report**, the root cause of Boiler B201\'s failure was a **misconfigured automated lubrication system** delivering 15% below the required volume for high-load operation.\n\nThe September inspection noted an early temperature anomaly (+4°C) that was deferred rather than actioned, which accelerated the degradation timeline by an estimated 3–4 weeks.',
    confidence: 96,
    sources: [
      { name: 'INC-2023-891 Incident Report', type: 'Incident' },
      { name: 'Q2 2023 Overhaul Log — Boiler B201', type: 'Maintenance' },
      { name: 'Sep 2023 Inspection Report', type: 'Inspection' },
    ],
    followups: [
      'Show full maintenance history for Boiler B201',
      'What corrective actions were taken?',
      'Are similar assets at risk?',
    ]
  }
];

export default function Copilot() {
  const [messages, setMessages] = useState(SAMPLE_CONVERSATION);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const endRef = useRef(null);

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);
    setTimeout(() => {
      setIsThinking(false);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `I found several references to **"${input}"** across your indexed documents. Based on the available maintenance records and SOPs, here is a synthesized answer from the knowledge base.\n\nThis response is generated from ${Math.floor(Math.random() * 40) + 15} relevant documents. Please review the cited sources for full context.`,
        confidence: Math.floor(Math.random() * 20) + 78,
        sources: [
          { name: 'SOP-142 Rev. 4', type: 'SOP' },
          { name: 'Q3 Maintenance Log', type: 'Maintenance' },
        ],
        followups: [
          'Show related procedures',
          'Which assets are affected?',
          'Generate a summary report',
        ]
      }]);
    }, 1800);
  };

  const handleFollowup = (q) => {
    setInput(q);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] -m-8">
      
      {/* Sidebar: Conversation History */}
      <div className="w-64 border-r border-[#1E293B] bg-[#020617] flex flex-col">
        <div className="p-4 border-b border-[#1E293B] flex items-center justify-between">
          <h2 className="text-[14px] font-semibold text-[#F8FAFC]">Conversations</h2>
          <button className="text-[#94A3B8] hover:text-[#F8FAFC] transition-colors">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {[
            { label: 'Boiler B201 failure analysis', time: 'Today' },
            { label: 'Pump P101 maintenance history', time: 'Yesterday' },
            { label: 'Chemical storage procedures', time: 'Jun 20' },
          ].map((conv, i) => (
            <div key={i} className={`px-3 py-2.5 rounded-lg cursor-pointer mb-1 ${i === 0 ? 'bg-[#1E293B]' : 'hover:bg-[#0F172A]'} transition-colors`}>
              <p className="text-[13px] text-[#F8FAFC] font-medium truncate">{conv.label}</p>
              <p className="text-[11px] text-[#64748B] mt-0.5">{conv.time}</p>
            </div>
          ))}
        </div>
        <div className="p-3 border-t border-[#1E293B]">
          <button onClick={() => setMessages([])} className="w-full flex items-center gap-2 px-3 py-2 text-[13px] font-medium text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#0F172A] rounded-lg transition-colors">
            <MessageSquare className="w-4 h-4" />
            New Conversation
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-[#020617]">
        
        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-xl bg-[#0F172A] border border-[#1E293B] flex items-center justify-center mb-6">
                <MessageSquare className="w-6 h-6 text-[#3B82F6]" />
              </div>
              <h3 className="text-[18px] font-semibold text-[#F8FAFC] mb-3">AI Knowledge Copilot</h3>
              <p className="text-[15px] text-[#94A3B8] max-w-sm">Ask questions about your assets, maintenance records, safety procedures, or any operational knowledge.</p>
              <div className="mt-8 grid grid-cols-1 gap-3 w-full max-w-lg">
                {['What caused Boiler B201 failure?', 'Show maintenance history of Pump P101', 'What safety procedures apply to chemical storage?'].map((q, i) => (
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
                  {/* Answer */}
                  <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-[#3B82F6]/10 flex items-center justify-center">
                          <MessageSquare className="w-3.5 h-3.5 text-[#3B82F6]" />
                        </div>
                        <span className="text-[13px] font-semibold text-[#3B82F6]">IndustrialBrain AI</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] text-[#94A3B8]">Confidence</span>
                        <span className="text-[13px] font-semibold text-[#22C55E]">{msg.confidence}%</span>
                      </div>
                    </div>
                    <div className="text-[15px] text-[#F8FAFC] leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: msg.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                  </div>

                  {/* Sources */}
                  {msg.sources && (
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

                  {/* Follow-up */}
                  {msg.followups && (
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
          <div ref={endRef} />
        </div>

        {/* Input Bar */}
        <div className="border-t border-[#1E293B] bg-[#020617] p-6">
          <div className="max-w-4xl mx-auto flex gap-3">
            <div className="flex-1 relative">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="Ask anything about your assets, maintenance records, or SOPs..."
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
