import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Send,
  Plus,
  MessageSquare,
  ShieldCheck,
  Copy,
  Check,
  Trash2,
  Bot,
  User,
} from 'lucide-react';
import { INITIAL_CHAT_SESSIONS, SUGGESTED_PROMPTS } from '../data/demoData';
import { ChatMessage, ChatSession } from '../types';
import { askSentinelAI, BackendHealthStatus } from '../services/api';

interface SentinelAIPageProps {
  backendStatus: BackendHealthStatus;
  onToast: (title: string, message: string, type?: 'info' | 'success' | 'warning' | 'critical') => void;
}

/** Lightweight safe markdown renderer for Sentinel AI responses (no dangerouslySetInnerHTML) */
const FormattedMessage: React.FC<{ text: string }> = ({ text }) => {
  const blocks = text.split(/(```[\s\S]*?```)/g);

  const renderInline = (line: string) => {
    const tokens = line.split(/(\*\*.*?\*\*|`[^`]+`)/g);
    return tokens.map((tok, i) => {
      if (tok.startsWith('**') && tok.endsWith('**')) {
        return <strong key={i} className="font-semibold text-white">{tok.slice(2, -2)}</strong>;
      }
      if (tok.startsWith('`') && tok.endsWith('`')) {
        return (
          <code key={i} className="rounded bg-[#070B16] border border-slate-700/70 px-1.5 py-0.5 font-mono text-[11px] text-[#20DDF0]">
            {tok.slice(1, -1)}
          </code>
        );
      }
      return <span key={i}>{tok}</span>;
    });
  };

  return (
    <div className="space-y-2 text-[13px] leading-relaxed text-slate-200">
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9]+\n/, '');
          return (
            <pre
              key={bIdx}
              className="rounded-xl border border-[#20DDF0]/25 bg-[#060A14] p-3 font-mono text-[11px] text-[#C6F4FF] overflow-x-auto leading-relaxed"
            >
              {inner.trim()}
            </pre>
          );
        }

        const lines = block.split('\n');
        // Simple markdown table detection
        const tableLines = lines.filter((l) => l.trim().startsWith('|'));
        if (tableLines.length >= 2) {
          const nonTableBefore: string[] = [];
          const tbl: string[] = [];
          const nonTableAfter: string[] = [];
          let seenTable = false;
          for (const l of lines) {
            if (l.trim().startsWith('|')) {
              seenTable = true;
              if (!l.includes('---')) tbl.push(l);
            } else if (!seenTable) {
              nonTableBefore.push(l);
            } else {
              nonTableAfter.push(l);
            }
          }
          const rows = tbl.map((r) =>
            r.split('|').slice(1, -1).map((c) => c.trim())
          );
          return (
            <div key={bIdx} className="space-y-2">
              {nonTableBefore.filter(Boolean).map((l, i) => (
                <p key={i} className={l.startsWith('### ') ? 'font-display text-sm font-bold text-[#20DDF0]' : ''}>
                  {renderInline(l.replace(/^###\s+/, ''))}
                </p>
              ))}
              <div className="overflow-x-auto rounded-xl border border-slate-700/70">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#0B1220] text-slate-300">
                    <tr>
                      {rows[0]?.map((h, i) => (
                        <th key={i} className="px-3 py-2 font-semibold border-b border-slate-700/70">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 bg-[#070B16]/70">
                    {rows.slice(1).map((r, ri) => (
                      <tr key={ri}>
                        {r.map((cell, ci) => (
                          <td key={ci} className="px-3 py-2">
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {nonTableAfter.filter(Boolean).map((l, i) => (
                <p key={i}>{renderInline(l)}</p>
              ))}
            </div>
          );
        }

        return (
          <div key={bIdx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return null;
              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={lIdx} className="font-display text-[14px] font-bold text-[#20DDF0] pt-1">
                    {renderInline(trimmed.slice(4))}
                  </h4>
                );
              }
              if (trimmed.startsWith('> ')) {
                return (
                  <blockquote
                    key={lIdx}
                    className="border-l-2 border-[#9575FF]/60 pl-3 py-0.5 text-[11px] italic text-slate-400"
                  >
                    {renderInline(trimmed.slice(2))}
                  </blockquote>
                );
              }
              if (/^(\d+\.|-)\s+/.test(trimmed)) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-1">
                    <span className="text-[#20DDF0] font-mono text-xs mt-0.5">
                      {trimmed.match(/^(\d+\.|-)/)?.[0] === '-' ? '•' : trimmed.match(/^\d+\./)?.[0]}
                    </span>
                    <span className="flex-1">{renderInline(trimmed.replace(/^(\d+\.|-)\s+/, ''))}</span>
                  </div>
                );
              }
              return <p key={lIdx}>{renderInline(trimmed)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
};

export const SentinelAIPage: React.FC<SentinelAIPageProps> = ({ backendStatus, onToast }) => {
  const [sessions, setSessions] = useState<ChatSession[]>(INITIAL_CHAT_SESSIONS);
  const [activeId, setActiveId] = useState<string>(INITIAL_CHAT_SESSIONS[0].id);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const activeSession = sessions.find((s) => s.id === activeId) ?? sessions[0];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages.length, typing]);

  const createNewSession = () => {
    const id = `sess-${Date.now()}`;
    const newSess: ChatSession = {
      id,
      title: 'New Security Investigation',
      updatedAt: 'Just now',
      messages: [
        {
          id: `m-${Date.now()}`,
          role: 'assistant',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          provider: backendStatus.geminiConfigured ? 'Gemini API (Backend Proxy)' : 'Demo Intelligence Engine',
          confidence: 96,
          tags: ['Ready'],
          content:
            'New **Sentinel AI** session initialized. Ask me to investigate a threat, analyze IAM drift, explain a CVE, or build a cloud cost optimization plan.',
        },
      ],
    };
    setSessions((prev) => [newSess, ...prev]);
    setActiveId(id);
  };

  const deleteSession = (id: string) => {
    if (sessions.length <= 1) return;
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      if (activeId === id) setActiveId(next[0].id);
      return next;
    });
  };

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;
    setInput('');

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: nowLabel,
    };

    const currentHistory = activeSession.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? {
              ...s,
              title: s.messages.length <= 1 ? trimmed.slice(0, 34) + (trimmed.length > 34 ? '…' : '') : s.title,
              updatedAt: 'Just now',
              messages: [...s.messages, userMsg],
            }
          : s
      )
    );

    setTyping(true);
    await new Promise((r) => setTimeout(r, 650));

    const reply = await askSentinelAI(trimmed, currentHistory);
    const botMsg: ChatMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content: reply.content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      provider: reply.provider,
      confidence: reply.confidence,
      tags: reply.tags,
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id ? { ...s, messages: [...s.messages, botMsg] } : s
      )
    );
    setTyping(false);
  };

  const copyText = (id: string, content: string) => {
    navigator.clipboard?.writeText(content);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 1500);
    onToast('Copied Response', 'Assistant response copied to clipboard.', 'info');
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 pb-6 h-[calc(100vh-116px)] min-h-[620px]">
      {/* Chat History Sidebar */}
      <aside className="xl:col-span-3 panel flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-[#0D1628]/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display text-sm font-semibold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#9575FF]" /> Conversations
            </span>
            <span className="font-mono text-[10px] text-slate-400">{sessions.length}</span>
          </div>
          <button
            onClick={createNewSession}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4285FF] to-[#9575FF] py-2 text-xs font-semibold text-white hover:brightness-110 transition-all"
          >
            <Plus className="h-3.5 w-3.5" /> New Investigation
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
          {sessions.map((s) => {
            const active = s.id === activeSession.id;
            return (
              <div
                key={s.id}
                onClick={() => setActiveId(s.id)}
                className={`group cursor-pointer flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 border transition-all ${
                  active
                    ? 'border-[#20DDF0]/35 bg-[#17243A] text-white'
                    : 'border-transparent text-slate-400 hover:bg-[#111B2E] hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <MessageSquare className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#20DDF0]' : 'text-slate-500'}`} />
                  <span className="min-w-0">
                    <span className="block text-xs font-medium truncate">{s.title}</span>
                    <span className="block text-[10px] text-slate-500">{s.updatedAt}</span>
                  </span>
                </span>
                {sessions.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteSession(s.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 rounded p-1 text-slate-500 hover:text-[#FF6B81]"
                    aria-label="Delete session"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Security Notice */}
        <div className="p-3 border-t border-slate-800 bg-[#070B16]/70">
          <div className="flex items-start gap-2 text-[10px] text-slate-400 leading-snug">
            <ShieldCheck className="h-4 w-4 text-[#20D6A0] shrink-0 mt-0.5" />
            <span>
              <strong className="text-slate-200">Zero Browser Keys:</strong> Gemini API calls proxy exclusively through Spring Boot (<code className="text-[#20DDF0]">/api/v1/assistant/chat</code>).
            </span>
          </div>
        </div>
      </aside>

      {/* Main Chat Canvas */}
      <section className="xl:col-span-9 panel flex flex-col overflow-hidden">
        {/* Chat header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-800 bg-[#0D1628]/80">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#20DDF0]/25 via-[#4285FF]/20 to-[#9575FF]/30 border border-[#20DDF0]/35">
              <Bot className="h-5 w-5 text-[#20DDF0]" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-white flex items-center gap-2">
                SENTINEL AI
                <span className="h-2 w-2 rounded-full bg-[#20D6A0] animate-pulse" />
              </h2>
              <p className="text-[10px] text-slate-400">
                {backendStatus.geminiConfigured
                  ? 'Live Gemini API via Spring Boot Backend Proxy'
                  : 'Demo Intelligence Engine · Ready for Backend Gemini Proxy'}
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#9575FF]/35 bg-[#9575FF]/12 px-2.5 py-0.5 font-mono text-[10px] text-[#CBB8FF]">
            Context: 148 Cloud Assets (Demo)
          </span>
        </div>

        {/* Messages stream */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5 bg-[#070B16]/45">
          {activeSession.messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                  m.role === 'user'
                    ? 'bg-[#4285FF]/20 border-[#4285FF]/40 text-white'
                    : 'bg-gradient-to-br from-[#20DDF0]/20 to-[#9575FF]/25 border-[#20DDF0]/40 text-[#20DDF0]'
                }`}
              >
                {m.role === 'user' ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              </div>

              <div
                className={`max-w-[82%] rounded-2xl border px-4 py-3.5 ${
                  m.role === 'user'
                    ? 'bg-[#172A4D]/85 border-[#4285FF]/40 text-white'
                    : 'bg-[#0E1729]/95 border-slate-700/70'
                }`}
              >
                {m.role === 'assistant' ? (
                  <FormattedMessage text={m.content} />
                ) : (
                  <p className="text-[13px] leading-relaxed">{m.content}</p>
                )}

                <div className="mt-3 pt-2 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono">{m.timestamp}</span>
                    {m.tags?.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-[#17243A] px-1.5 py-0.5 font-mono text-[9px] text-[#20DDF0]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  {m.role === 'assistant' && (
                    <button
                      onClick={() => copyText(m.id, m.content)}
                      className="inline-flex items-center gap-1 text-slate-400 hover:text-white"
                    >
                      {copiedMsgId === m.id ? (
                        <>
                          <Check className="h-3 w-3 text-[#20D6A0]" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copy
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {typing && (
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#20DDF0]/20 to-[#9575FF]/25 border border-[#20DDF0]/40 text-[#20DDF0]">
                <Sparkles className="h-4 w-4 animate-pulse" />
              </div>
              <div className="rounded-2xl border border-[#20DDF0]/25 bg-[#0E1729] px-4 py-3 flex items-center gap-2">
                <span className="text-xs text-slate-300">Analyzing posture & threat graph</span>
                <span className="flex gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#20DDF0] animate-bounce" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4285FF] animate-bounce [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#9575FF] animate-bounce [animation-delay:240ms]" />
                </span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Suggested prompts */}
        <div className="px-5 pt-3 pb-1 border-t border-slate-800/80 bg-[#0B1220]/90 flex gap-2 overflow-x-auto">
          {SUGGESTED_PROMPTS.map((p, i) => (
            <button
              key={i}
              onClick={() => sendPrompt(p)}
              className="shrink-0 rounded-full border border-slate-700/80 bg-[#111B2E] hover:border-[#20DDF0]/50 hover:text-[#20DDF0] px-3 py-1 text-[11px] text-slate-300 transition-colors"
            >
              {p.slice(0, 48)}{p.length > 48 ? '…' : ''}
            </button>
          ))}
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="p-4 bg-[#0B1220] flex items-center gap-2.5"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Sentinel AI about threats, IAM policies, CVEs, or cloud spend..."
            className="flex-1 rounded-xl border border-slate-700/80 bg-[#070B16] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#20DDF0]/60 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || typing}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#20DDF0] to-[#4285FF] px-4 py-2.5 text-sm font-semibold text-[#070B16] hover:brightness-110 disabled:opacity-50 transition-all"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </section>
    </div>
  );
};
