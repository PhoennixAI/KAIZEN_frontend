'use client';

import React, { useState } from 'react';
import {
  Plus, Pin, Search, MoreHorizontal, Sparkles, Bold, Italic, Underline,
  Strikethrough, Link2, List, ListOrdered, Code, Type, AtSign, Smile,
  Paperclip, Trash2, Send, Clock, X, ChevronDown, Copy, RotateCcw,
  CheckCircle2, FileText, Image as ImageIcon, PanelLeft, PanelRight
} from 'lucide-react';
import { useAuthUser } from './useAuthUser';
import { toast } from '@/lib/toast';

interface Message {
  id: string;
  senderName: string;
  avatarInitials: string;
  avatarBg: string;
  timestamp: string;
  text: string;
  highlightWords?: string[];
}

interface Channel {
  id: string;
  name: string;
  category: 'WORK' | 'CLIENTS' | 'GENERAL';
  topic: string;
  unreadCount?: number;
}

interface DirectMessageUser {
  id: string;
  name: string;
  avatarInitials: string;
  status: 'online' | 'away' | 'offline';
}

const INITIAL_CHANNELS: Channel[] = [
  { id: 'delivery-build', name: 'delivery-build', category: 'WORK', topic: 'Auth screens, onboarding stepper, design system', unreadCount: 2 },
  { id: 'pipeline-review', name: 'pipeline-review', category: 'WORK', topic: 'Pipeline review & deal stages' },
  { id: 'standup', name: 'standup', category: 'WORK', topic: 'Daily async updates' },
  { id: 'client-meridian', name: 'client-meridian', category: 'CLIENTS', topic: 'Meridian Group deployment', unreadCount: 1 },
  { id: 'client-apex', name: 'client-apex', category: 'CLIENTS', topic: 'Apex Holdings contract' },
  { id: 'general', name: 'general', category: 'GENERAL', topic: 'Company-wide announcements' },
  { id: 'random', name: 'random', category: 'GENERAL', topic: 'Watercooler & social' },
];

const INITIAL_DMS: DirectMessageUser[] = [
  { id: 'precious', name: 'Precious', avatarInitials: 'PO', status: 'online' },
  { id: 'mayah', name: 'Mayah', avatarInitials: 'MS', status: 'online' },
  { id: 'george', name: 'George', avatarInitials: 'GS', status: 'away' },
  { id: 'lena', name: 'Lena', avatarInitials: 'LO', status: 'online' },
];

const INITIAL_MESSAGES: Record<string, Message[]> = {
  'delivery-build': [
    {
      id: 'm1',
      senderName: 'Precious',
      avatarInitials: 'PO',
      avatarBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
      timestamp: '10:12',
      text: "ONB-002 stepper wired up — QA'ing the auth screens next. The triple-tab login is rendering correctly across all breakpoints.",
      highlightWords: ['ONB-002'],
    },
    {
      id: 'm2',
      senderName: 'Valerie',
      avatarInitials: 'VW',
      avatarBg: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
      timestamp: '10:15',
      text: 'Good — ping me before it ships to Delivery. I want to eyeball the INVITE_REQUIRED state on the Staff tab.',
      highlightWords: ['INVITE_REQUIRED'],
    },
    {
      id: 'm3',
      senderName: 'Precious',
      avatarInitials: 'PO',
      avatarBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
      timestamp: '10:18',
      text: 'Will do. Also — the Account Identifier field on Client tab is validated against the CRM now. If the org doesn\'t exist in Pipeline, it shows the "Contact us" fallback.',
      highlightWords: ['Account Identifier'],
    },
    {
      id: 'm4',
      senderName: 'Mayah',
      avatarInitials: 'MS',
      avatarBg: 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
      timestamp: '10:24',
      text: "Design system update: I've pushed the corrected slate active states to the Figma kit. All active items now use the vertical white capsule indicator.",
    },
  ],
};

const INITIAL_AI_CHAT = [
  {
    id: 'ai1',
    sender: 'kairos',
    text: "Morning, Valerie. Three items need you today — PAI-POL-001 sign-off, the NVIDIA debrief at 2pm, and Precious's build review at 11.",
    timestamp: '08:00',
  },
  {
    id: 'ai2',
    sender: 'user',
    text: "What's blocking Precious right now?",
    timestamp: '08:02',
  },
  {
    id: 'ai3',
    sender: 'kairos',
    text: "Nothing — ONB-002 is wired, she's QA'ing PUB-001 → PUB-004 next. No blockers logged in #delivery-build. Her capacity is at 95%.",
    timestamp: '08:03',
  },
];

export function AdminMessagesDashboard() {
  const user = useAuthUser('admin');
  const [activeChannelId, setActiveChannelId] = useState<string>('delivery-build');
  const [activeDmId, setActiveDmId] = useState<string | null>(null);
  const [isChannelsOpen, setIsChannelsOpen] = useState(true);
  const [isKairosOpen, setIsKairosOpen] = useState(true);

  const [messages, setMessages] = useState<Record<string, Message[]>>(INITIAL_MESSAGES);
  const [composerText, setComposerText] = useState('');

  // AI Assistant State
  const [aiChat, setAiChat] = useState(INITIAL_AI_CHAT);
  const [aiInputText, setAiInputText] = useState('');
  const [selectedModel, setSelectedModel] = useState('Claude Sonnet 5');
  const [showIntegrationBanner, setShowIntegrationBanner] = useState(true);

  const currentChannel = INITIAL_CHANNELS.find(c => c.id === activeChannelId);
  const currentDm = INITIAL_DMS.find(d => d.id === activeDmId);

  const currentFeed = activeDmId
    ? (messages[activeDmId] || [])
    : (messages[activeChannelId] || []);

  const handleSendMessage = () => {
    if (!composerText.trim()) return;
    const fullName = user ? `${user.first_name} ${user.last_name}`.trim() : 'Valerie';
    const initials = user ? `${user.first_name[0] || ''}${user.last_name[0] || ''}`.toUpperCase() : 'VW';
    const targetKey = activeDmId || activeChannelId;
    const newMsg: Message = {
      id: `m_${Date.now()}`,
      senderName: fullName,
      avatarInitials: initials || 'VW',
      avatarBg: 'bg-[#556970] text-white',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: composerText,
    };

    setMessages(prev => ({
      ...prev,
      [targetKey]: [...(prev[targetKey] || []), newMsg],
    }));

    setComposerText('');
  };

  const handleAiSend = (prompt?: string) => {
    const textToSend = prompt || aiInputText;
    if (!textToSend.trim()) return;

    const userEntry = {
      id: `ai_u_${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    let replyText = "I've processed your request for #delivery-build. All tasks are currently on schedule.";
    if (textToSend.toLowerCase().includes('summarise')) {
      replyText = "Summary: Precious completed ONB-002 stepper auth screens. Mayah updated Figma design system active capsule indicators.";
    } else if (textToSend.toLowerCase().includes('attention')) {
      replyText = "Items needing attention: 1) PAI-POL-001 policy sign-off. 2) NVIDIA debrief at 2pm. 3) Build review at 11am.";
    } else if (textToSend.toLowerCase().includes('agenda')) {
      replyText = "Drafted Agenda: 1. NVIDIA Q3 milestone recap. 2. API latency targets. 3. Action items & owners.";
    }

    const aiEntry = {
      id: `ai_k_${Date.now()}`,
      sender: 'kairos',
      text: replyText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setAiChat(prev => [...prev, userEntry, aiEntry]);
    if (!prompt) setAiInputText('');
  };

  const handleAiDraftInComposer = () => {
    setComposerText("Here's the summary update for #delivery-build: ONB-002 stepper is completed and ready for QA testing.");
    toast.success("Draft Generated", "Kairos generated a draft in your message composer.");
  };

  return (
    <div className="h-[calc(100vh-6.5rem)] flex flex-col md:flex-row bg-white dark:bg-ink rounded-2xl border border-stone/60 dark:border-stone/20 overflow-hidden shadow-sm">
      {/* COLUMN 1: Channels & Direct Messages Left Sidebar */}
      {isChannelsOpen && (
        <div className="w-full md:w-60 bg-white dark:bg-[#1A1F22] border-r border-stone/40 dark:border-stone/20 flex flex-col shrink-0 transition-all duration-300">
          {/* Header */}
          <div className="p-4 flex items-center justify-between border-b border-stone/30 dark:border-stone/20">
          <span className="font-mono text-xs uppercase tracking-widest text-ink dark:text-off-white font-semibold">Channels</span>
          <button className="p-1 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 text-ink-4 hover:text-ink dark:hover:text-off-white transition-colors" title="Create Channel">
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Channels List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-5 text-xs font-mono">
          {/* WORK Group */}
          <div>
            <div className="px-2 pb-1.5 text-[10px] uppercase tracking-widest text-ink-4 font-semibold">WORK</div>
            <div className="space-y-0.5">
              {INITIAL_CHANNELS.filter(c => c.category === 'WORK').map(ch => {
                const isSelected = !activeDmId && activeChannelId === ch.id;
                return (
                  <button
                    key={ch.id}
                    onClick={() => { setActiveChannelId(ch.id); setActiveDmId(null); }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-colors text-left ${
                      isSelected
                        ? 'bg-stone/40 dark:bg-stone/30 font-semibold text-ink dark:text-white'
                        : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-stone/10'
                    }`}
                  >
                    <span className="truncate flex items-center gap-1.5">
                      <span className="text-ink-4">#</span>
                      <span>{ch.name}</span>
                    </span>
                    {ch.unreadCount && (
                      <span className="w-4 h-4 rounded-full bg-slate-dark text-white dark:bg-olive dark:text-ink text-[10px] font-bold flex items-center justify-center">
                        {ch.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* CLIENTS Group */}
          <div>
            <div className="px-2 pb-1.5 text-[10px] uppercase tracking-widest text-ink-4 font-semibold">CLIENTS</div>
            <div className="space-y-0.5">
              {INITIAL_CHANNELS.filter(c => c.category === 'CLIENTS').map(ch => {
                const isSelected = !activeDmId && activeChannelId === ch.id;
                return (
                  <button
                    key={ch.id}
                    onClick={() => { setActiveChannelId(ch.id); setActiveDmId(null); }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-colors text-left ${
                      isSelected
                        ? 'bg-stone/40 dark:bg-stone/30 font-semibold text-ink dark:text-white'
                        : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-stone/10'
                    }`}
                  >
                    <span className="truncate flex items-center gap-1.5">
                      <span className="text-ink-4">#</span>
                      <span>{ch.name}</span>
                    </span>
                    {ch.unreadCount && (
                      <span className="w-4 h-4 rounded-full bg-slate-dark text-white dark:bg-olive dark:text-ink text-[10px] font-bold flex items-center justify-center">
                        {ch.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* GENERAL Group */}
          <div>
            <div className="px-2 pb-1.5 text-[10px] uppercase tracking-widest text-ink-4 font-semibold">GENERAL</div>
            <div className="space-y-0.5">
              {INITIAL_CHANNELS.filter(c => c.category === 'GENERAL').map(ch => {
                const isSelected = !activeDmId && activeChannelId === ch.id;
                return (
                  <button
                    key={ch.id}
                    onClick={() => { setActiveChannelId(ch.id); setActiveDmId(null); }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-colors text-left ${
                      isSelected
                        ? 'bg-stone/40 dark:bg-stone/30 font-semibold text-ink dark:text-white'
                        : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-stone/10'
                    }`}
                  >
                    <span className="truncate flex items-center gap-1.5">
                      <span className="text-ink-4">#</span>
                      <span>{ch.name}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* DIRECT MESSAGES Group */}
          <div>
            <div className="px-2 pb-1.5 text-[10px] uppercase tracking-widest text-ink-4 font-semibold">DIRECT MESSAGES</div>
            <div className="space-y-0.5">
              {INITIAL_DMS.map(dm => {
                const isSelected = activeDmId === dm.id;
                return (
                  <button
                    key={dm.id}
                    onClick={() => setActiveDmId(dm.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-colors text-left ${
                      isSelected
                        ? 'bg-stone/40 dark:bg-stone/30 font-semibold text-ink dark:text-white'
                        : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-stone/10'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded bg-stone/40 text-ink dark:text-off-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {dm.avatarInitials}
                      </span>
                      <span>{dm.name}</span>
                    </div>
                    <span className={`w-2 h-2 rounded-full ${
                      dm.status === 'online' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      )}

      {/* COLUMN 2: Main Chat Room & Composer */}
      <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-ink-2">
        {/* Header */}
        <div className="px-6 py-3.5 border-b border-stone/30 dark:border-stone/20 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-stone font-mono text-lg">#</span>
            <h3 className="font-mono font-bold text-base text-ink dark:text-white truncate">
              {activeDmId ? currentDm?.name : currentChannel?.name}
            </h3>
            {currentChannel?.topic && !activeDmId && (
              <span className="hidden sm:inline-block font-mono text-xs text-ink-4 truncate border-l border-stone/30 pl-3">
                {currentChannel.topic}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-ink-4">
            <button className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 hover:text-ink dark:hover:text-off-white transition-colors">
              <Pin className="w-4 h-4" />
            </button>
            <button className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 hover:text-ink dark:hover:text-off-white transition-colors">
              <Search className="w-4 h-4" />
            </button>
            <button className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 hover:text-ink dark:hover:text-off-white transition-colors">
              <MoreHorizontal className="w-4 h-4" />
            </button>
            <div className="w-px h-4 bg-stone/30 mx-1" />
            <button 
              onClick={() => setIsKairosOpen(!isKairosOpen)} 
              className={`p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 transition-colors ${isKairosOpen ? 'text-olive' : 'text-ink-4 hover:text-ink dark:hover:text-off-white'}`}
              title="Toggle Kairos"
            >
              <PanelRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {currentFeed.map(msg => (
            <div key={msg.id} className="flex items-start gap-3 group">
              <div className={`w-8 h-8 rounded-lg ${msg.avatarBg} flex items-center justify-center font-mono text-xs font-bold shrink-0 mt-0.5 shadow-xs`}>
                {msg.avatarInitials}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-body font-semibold text-sm text-ink dark:text-white">{msg.senderName}</span>
                  <span className="font-mono text-[10px] text-ink-4">{msg.timestamp}</span>
                </div>
                <p className="font-body text-sm text-ink/90 dark:text-off-white leading-relaxed">
                  {msg.text.split(/(\b[A-Z0-9_-]{3,}\b)/g).map((part, idx) => {
                    const isCode = msg.highlightWords?.includes(part) || /^[A-Z]{3,}-[0-9]+$/.test(part);
                    return isCode ? (
                      <code key={idx} className="px-1.5 py-0.5 mx-0.5 rounded bg-stone/40 dark:bg-stone/30 font-mono text-xs text-ink dark:text-off-white">
                        {part}
                      </code>
                    ) : (
                      part
                    );
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Rich Message Composer */}
        <div className="p-4 border-t border-stone/30 dark:border-stone/20 bg-fog/30 dark:bg-slate-dark/10 space-y-3">
          {/* AI Prompt Button & Format Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone/20 dark:border-stone/20 pb-2">
            <button
              onClick={handleAiDraftInComposer}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-olive/15 hover:bg-olive/25 text-[#556970] dark:text-olive font-mono text-xs font-medium transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Ctrl+J to draft with Kairos</span>
            </button>

            <div className="flex items-center gap-1 text-ink-4">
              <button className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><Bold className="w-3.5 h-3.5" /></button>
              <button className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><Italic className="w-3.5 h-3.5" /></button>
              <button className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><Underline className="w-3.5 h-3.5" /></button>
              <button className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><Strikethrough className="w-3.5 h-3.5" /></button>
              <span className="w-px h-3 bg-stone/30 mx-1" />
              <button className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><Link2 className="w-3.5 h-3.5" /></button>
              <button className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><List className="w-3.5 h-3.5" /></button>
              <button className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><ListOrdered className="w-3.5 h-3.5" /></button>
              <button className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><Code className="w-3.5 h-3.5" /></button>
            </div>
          </div>

          {/* Textarea Input */}
          <textarea
            rows={3}
            placeholder={`Message #${activeDmId ? currentDm?.name : currentChannel?.name}...`}
            value={composerText}
            onChange={(e) => setComposerText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            className="w-full bg-transparent border-0 outline-none text-sm font-body text-ink dark:text-white placeholder:text-ink-4 resize-none"
          />

          {/* Bottom Toolbar & Action buttons */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2 text-ink-4">
              <button className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30"><Type className="w-4 h-4" /></button>
              <button className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30"><AtSign className="w-4 h-4" /></button>
              <button className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30"><Smile className="w-4 h-4" /></button>
              <button className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30"><ImageIcon className="w-4 h-4" /></button>
              <button className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30"><Paperclip className="w-4 h-4" /></button>
              <button className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 text-rose-500"><Trash2 className="w-4 h-4" /></button>
            </div>

            <div className="flex items-center gap-2">
              <button className="btn-secondary text-xs py-1.5 px-3">Send later</button>
              <button onClick={handleSendMessage} className="btn-primary text-xs py-1.5 px-4 gap-1.5 bg-[#556970] hover:bg-[#3E4F55]">
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Integrations Bar */}
          {showIntegrationBanner && (
            <div className="flex items-center justify-between pt-2 border-t border-stone/20 text-[11px] font-mono text-ink-4">
              <div className="flex items-center gap-2">
                <span className="uppercase tracking-wider font-semibold">GET CONNECTED</span>
                <div className="flex items-center gap-1.5 ml-2">
                  <span className="w-5 h-5 rounded bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px]">Δ</span>
                  <span className="w-5 h-5 rounded bg-red-100 text-red-700 flex items-center justify-center font-bold text-[10px]">M</span>
                  <span className="w-5 h-5 rounded bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-[10px]">✦</span>
                  <span className="w-5 h-5 rounded bg-stone-200 text-stone-800 dark:bg-stone-700 dark:text-stone-200 flex items-center justify-center font-bold text-[10px]">N</span>
                </div>
              </div>
              <button onClick={() => setShowIntegrationBanner(false)} className="hover:text-ink dark:hover:text-off-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* COLUMN 3: AI Assistant Right Panel ("Kairos") */}
      {isKairosOpen && (
        <div className="w-full md:w-80 bg-white dark:bg-[#1A1F22] border-l border-stone/40 dark:border-stone/20 flex flex-col shrink-0 transition-all duration-300">
          {/* Header */}
          <div className="p-4 border-b border-stone/30 dark:border-stone/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-olive" />
            <span className="font-mono text-sm font-bold text-ink dark:text-white">Kairos</span>
          </div>

          <div className="relative">
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="bg-stone/30 dark:bg-stone/20 text-ink dark:text-off-white font-mono text-xs px-2.5 py-1 rounded-lg border-0 outline-none cursor-pointer appearance-none pr-6"
            >
              <option value="Claude Sonnet 5">Claude Sonnet 5</option>
              <option value="Gemini Pro 1.5">Gemini Pro 1.5</option>
              <option value="GPT-4o">GPT-4o</option>
            </select>
            <ChevronDown className="w-3 h-3 text-ink-4 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* AI Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-body">
          {aiChat.map((chat) => (
            <div key={chat.id} className="space-y-1">
              <div className="flex items-center justify-between font-mono text-[10px] text-ink-4">
                <span>{chat.sender === 'kairos' ? 'Kairos AI' : 'You'}</span>
                <span>{chat.timestamp}</span>
              </div>
              <div
                className={`p-3.5 rounded-xl text-xs leading-relaxed ${
                  chat.sender === 'kairos'
                    ? 'bg-stone/30 dark:bg-stone/20 text-ink dark:text-off-white'
                    : 'bg-[#556970] text-white ml-6'
                }`}
              >
                {chat.text}
              </div>
              {chat.sender === 'user' && (
                <div className="flex items-center gap-2 justify-end text-ink-4 pt-0.5">
                  <button className="hover:text-ink dark:hover:text-off-white"><Copy className="w-3 h-3" /></button>
                  <button className="hover:text-ink dark:hover:text-off-white"><RotateCcw className="w-3 h-3" /></button>
                </div>
              )}
            </div>
          ))}

          {/* Quick Prompt Suggestions */}
          <div className="pt-2 space-y-2">
            <button
              onClick={() => handleAiSend('Summarise my unread messages')}
              className="w-full text-left px-3 py-2 rounded-xl border border-stone/40 dark:border-stone/20 bg-white/50 dark:bg-stone/10 hover:bg-stone/20 transition-colors font-mono text-[11px] text-ink dark:text-off-white"
            >
              Summarise my unread messages
            </button>
            <button
              onClick={() => handleAiSend('What needs my attention today?')}
              className="w-full text-left px-3 py-2 rounded-xl border border-stone/40 dark:border-stone/20 bg-white/50 dark:bg-stone/10 hover:bg-stone/20 transition-colors font-mono text-[11px] text-ink dark:text-off-white"
            >
              What needs my attention today?
            </button>
            <button
              onClick={() => handleAiSend('Draft the 2pm debrief agenda')}
              className="w-full text-left px-3 py-2 rounded-xl border border-stone/40 dark:border-stone/20 bg-white/50 dark:bg-stone/10 hover:bg-stone/20 transition-colors font-mono text-[11px] text-ink dark:text-off-white"
            >
              Draft the 2pm debrief agenda
            </button>
          </div>

          {/* Channel Context Card */}
          <div className="p-3.5 rounded-xl border border-stone/40 dark:border-stone/20 bg-white/60 dark:bg-stone/10 space-y-2 mt-4">
            <div className="font-mono text-[10px] uppercase tracking-widest text-ink-4 font-semibold">CHANNEL CONTEXT</div>
            <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
              <span className="px-2 py-1 rounded bg-stone/20 text-ink dark:text-off-white">6 active tasks</span>
              <span className="px-2 py-1 rounded bg-stone/20 text-ink dark:text-off-white">2 PRs open</span>
              <span className="px-2 py-1 rounded bg-stone/20 text-ink dark:text-off-white">Sprint: Week 12</span>
              <span className="px-2 py-1 rounded bg-stone/20 text-ink dark:text-off-white">No blockers</span>
            </div>
          </div>
        </div>

        {/* Kairos Input */}
        <div className="p-3 border-t border-stone/30 dark:border-stone/20 bg-white/40 dark:bg-stone/10">
          <div className="relative flex items-center">
            <input
              type="text"
              placeholder="+ Ask Kairos anything..."
              value={aiInputText}
              onChange={(e) => setAiInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAiSend();
                }
              }}
              className="w-full bg-white dark:bg-ink-2 border border-stone/40 dark:border-stone/20 rounded-xl px-3 py-2 pr-9 text-xs font-mono outline-none text-ink dark:text-white placeholder:text-ink-4"
            />
            <button
              onClick={() => handleAiSend()}
              className="absolute right-1.5 w-6 h-6 rounded-lg bg-[#556970] text-white flex items-center justify-center hover:bg-[#3E4F55] transition-colors"
            >
              <Send className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}
