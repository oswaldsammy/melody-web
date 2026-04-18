'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

interface Message { id: string; sender_id: string; body: string; created_at: string; }

export function ChatWindow({ conversationId, initialMessages, currentUserId, backHref }: {
  conversationId: string;
  initialMessages: Message[];
  currentUserId: string;
  backHref: string;
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView(); }, [messages]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase.channel(`conv-${conversationId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
        (payload) => setMessages((prev) => [...prev, payload.new as Message])
      ).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [conversationId]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setText('');
    setSending(true);
    const supabase = createClient();
    await supabase.from('messages').insert({ conversation_id: conversationId, sender_id: currentUserId, body });
    setSending(false);
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)]">
      {/* Header */}
      <div className="border-b border-border-default px-6 py-4">
        <Link href={backHref} className="text-brand-primary hover:underline text-sm">← Back</Link>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
        {messages.map((m) => {
          const mine = m.sender_id === currentUserId;
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl ${mine ? 'bg-brand-primary' : 'bg-bg-surface border border-border-default'}`}>
                <p className="text-text-primary text-sm">{m.body}</p>
                <p className="text-xs mt-1 opacity-60 text-text-primary">
                  {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="border-t border-border-default px-6 py-4 flex items-end gap-3">
        <textarea
          placeholder="Message…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e as any); } }}
          rows={1}
          className="flex-1 bg-bg-surface border border-border-default rounded-xl px-4 py-3 text-text-primary placeholder:text-text-muted focus:border-brand-primary transition-colors resize-none"
        />
        <button type="submit" disabled={!text.trim() || sending}
          className="w-11 h-11 rounded-full bg-brand-primary hover:bg-brand-dark disabled:opacity-40 flex items-center justify-center transition-colors shrink-0">
          <span className="text-text-primary font-bold">↑</span>
        </button>
      </form>
    </div>
  );
}
