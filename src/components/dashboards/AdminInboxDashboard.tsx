'use client';

import React, { useState } from 'react';
import { useAuthUser } from './useAuthUser';
import { LoadingScreen } from './DashboardShell';
import { Bell, Inbox, AtSign, CheckCircle2, Clock, MessageSquare, Plus, FileText, Calendar } from 'lucide-react';

const mockInboxData = [
  { id: '1', type: 'notification', title: 'PAI-POL-001 Employee Handbook requires your sign-off', sender: 'Precious', time: '10 mins ago', status: 'unread', category: 'Delivery', isActionable: true, content: 'Precious submitted the final draft for review.' },
  { id: '2', type: 'notification', title: 'NVIDIA NIM eval debrief — 2:00pm today', sender: 'System', time: '1 hour ago', status: 'unread', category: 'Calendar', isActionable: false, content: 'Agenda: performance benchmarks...' },
  { id: '3', type: 'capture', title: 'Discuss Meridian Corp invoice block', sender: 'Self', time: '2 hours ago', status: 'pending', category: 'Pipeline', isActionable: true, content: 'Gate 2 invoice overdue by 3 days.' },
  { id: '4', type: 'mention', title: 'Design system update', sender: 'Mayah', time: 'Yesterday', status: 'read', category: 'Team', isActionable: false, content: "I've pushed the corrected slate active states to the CRM." },
  { id: '5', type: 'capture', title: 'Review Q3 Objectives', sender: 'Self', time: '2 days ago', status: 'completed', category: 'Management', isActionable: true, content: 'Check progress against Atlas goals.' }
];

export function AdminInboxDashboard() {
  const user = useAuthUser('admin', 'view_inbox');
  const [activeTab, setActiveTab] = useState<'notifications' | 'capture' | 'mentions'>('notifications');
  const [items, setItems] = useState(mockInboxData);

  if (!user) return <LoadingScreen />;

  const getFilteredItems = () => {
    switch(activeTab) {
      case 'notifications': return items.filter(i => i.type === 'notification');
      case 'capture': return items.filter(i => i.type === 'capture');
      case 'mentions': return items.filter(i => i.type === 'mention');
      default: return items;
    }
  };

  const displayedItems = getFilteredItems();

  const markAsRead = (id: string) => {
    setItems(items.map(i => i.id === id ? { ...i, status: 'read' } : i));
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-body text-2xl font-light text-ink dark:text-off-white flex items-center gap-3">
            <Inbox className="w-6 h-6 text-olive" />
            Inbox
          </h1>
          <p className="font-mono text-xs text-ink-4 uppercase tracking-widest mt-1">Unified task & alert center</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-secondary text-xs bg-white dark:bg-[#1A1F22]">Mark all as read</button>
          {activeTab === 'capture' && (
            <button className="btn-primary text-xs gap-2">
              <Plus className="w-3.5 h-3.5" />
              New Capture
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 mb-4 border-b border-stone/30 dark:border-stone/20 pb-0">
        <button
          onClick={() => setActiveTab('notifications')}
          className={`px-4 py-2 font-mono text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors ${activeTab === 'notifications' ? 'border-olive text-olive' : 'border-transparent text-ink-4 hover:text-ink dark:hover:text-off-white'}`}
        >
          <div className="flex items-center gap-2">
            <Bell className="w-3.5 h-3.5" />
            Notifications
            <span className="bg-olive/20 text-olive px-1.5 py-0.5 rounded text-[9px]">2</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('capture')}
          className={`px-4 py-2 font-mono text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors ${activeTab === 'capture' ? 'border-olive text-olive' : 'border-transparent text-ink-4 hover:text-ink dark:hover:text-off-white'}`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Capture
            <span className="bg-stone/20 text-ink-4 px-1.5 py-0.5 rounded text-[9px]">2</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('mentions')}
          className={`px-4 py-2 font-mono text-xs uppercase tracking-wider font-semibold border-b-2 transition-colors ${activeTab === 'mentions' ? 'border-olive text-olive' : 'border-transparent text-ink-4 hover:text-ink dark:hover:text-off-white'}`}
        >
          <div className="flex items-center gap-2">
            <AtSign className="w-3.5 h-3.5" />
            Mentions
          </div>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-2">
        {displayedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-ink-4 space-y-3">
            <Inbox className="w-10 h-10 opacity-20" />
            <p className="font-mono text-xs uppercase tracking-widest">No items found</p>
          </div>
        ) : (
          displayedItems.map(item => (
            <div key={item.id} className={`p-4 rounded-xl border transition-colors flex items-start gap-4 ${item.status === 'unread' || item.status === 'pending' ? 'bg-white dark:bg-[#1A1F22] border-stone/60 dark:border-stone/30 shadow-xs' : 'bg-fog/30 dark:bg-[#1A1F22]/50 border-stone/30 dark:border-stone/10'}`}>
              <div className="mt-1 shrink-0">
                {item.type === 'notification' ? <Bell className={`w-4 h-4 ${item.status === 'unread' ? 'text-olive' : 'text-ink-4'}`} /> :
                 item.type === 'capture' ? <CheckCircle2 className={`w-4 h-4 ${item.status === 'pending' ? 'text-blue-500' : 'text-emerald-500'}`} /> :
                 <MessageSquare className="w-4 h-4 text-purple-500" />}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-4 mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`font-semibold text-sm truncate ${item.status === 'unread' || item.status === 'pending' ? 'text-ink dark:text-off-white' : 'text-ink-4'}`}>
                      {item.title}
                    </span>
                    <span className="shrink-0 bg-stone/20 dark:bg-stone/10 text-ink-4 px-2 py-0.5 rounded font-mono text-[9px] uppercase tracking-wider">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-[10px] text-ink-4 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.time}
                    </span>
                  </div>
                </div>
                <div className="text-sm font-body text-ink-4 mb-3 line-clamp-2">
                  <span className="font-semibold text-ink-3 dark:text-off-white/70">{item.sender}: </span>
                  {item.content}
                </div>
                
                {item.isActionable && item.status !== 'completed' && item.status !== 'read' && (
                  <div className="flex items-center gap-2">
                    <button onClick={() => markAsRead(item.id)} className="px-3 py-1.5 bg-olive text-white rounded text-[10px] font-mono font-semibold uppercase tracking-wider hover:bg-olive-dark transition-colors">
                      {item.type === 'capture' ? 'Mark Completed' : 'Acknowledge'}
                    </button>
                    <button className="px-3 py-1.5 bg-stone/20 text-ink-4 dark:text-off-white rounded text-[10px] font-mono font-semibold uppercase tracking-wider hover:bg-stone/30 transition-colors">
                      View Details
                    </button>
                  </div>
                )}
              </div>
              
              {(item.status === 'unread' || item.status === 'pending') && (
                <div className="w-2 h-2 rounded-full bg-olive shrink-0 mt-2" />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
