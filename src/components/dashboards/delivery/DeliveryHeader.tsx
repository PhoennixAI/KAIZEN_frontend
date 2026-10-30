'use client';

import React, { useState, useEffect } from 'react';
import {
  ChevronDown,
  Star,
  Lock,
  Share2,
  Flame,
  Sparkles,
  Plus
} from 'lucide-react';
import { DeliveryTab, DeliveryProject } from './types';
import { toast } from '@/lib/toast';

import { toggleProjectStar } from '@/lib/deliveryApi';

interface DeliveryHeaderProps {
  selectedProjectId?: string;
  selectedProjectName: string;
  selectedSprintName?: string;
  selectedSprintProgress?: number;
  isStarred?: boolean;
  onToggleStar?: () => void;
  activeTab: DeliveryTab;
  onSelectTab: (tab: DeliveryTab) => void;
  onOpenSprintModal: () => void;
  onOpenKairos?: () => void;
  projects?: DeliveryProject[];
  onSelectProject?: (id: string, project?: DeliveryProject) => void;
}

export function DeliveryHeader({
  selectedProjectId,
  selectedProjectName,
  selectedSprintName,
  selectedSprintProgress,
  isStarred: isStarredProp,
  onToggleStar,
  activeTab,
  onSelectTab,
  onOpenSprintModal,
  onOpenKairos,
  projects,
  onSelectProject,
}: DeliveryHeaderProps) {
  const [isStarred, setIsStarred] = useState(isStarredProp ?? true);
  const [status, setStatus] = useState<'on_track' | 'at_risk' | 'delayed'>('on_track');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [showProjectDropdown, setShowProjectDropdown] = useState(false);

  useEffect(() => {
    if (isStarredProp !== undefined) {
      setIsStarred(isStarredProp);
    }
  }, [isStarredProp]);

  const handleToggleStar = async () => {
    if (onToggleStar) {
      onToggleStar();
      return;
    }
    const nextStarred = !isStarred;
    setIsStarred(nextStarred);
    if (selectedProjectId) {
      try {
        await toggleProjectStar(selectedProjectId, nextStarred);
        toast.info(
          nextStarred ? 'Added to Favourites' : 'Removed from Favourites',
          `"${selectedProjectName}" ${nextStarred ? 'marked as favourite' : 'removed from favourites'}.`
        );
        window.dispatchEvent(new CustomEvent('delivery:activity_updated'));
        window.dispatchEvent(new CustomEvent('delivery:refresh_projects'));
      } catch (err: any) {
        setIsStarred(!nextStarred);
        toast.error('Error', err.message || 'Could not update star status');
      }
    }
  };

  // Upper navigation tabs
  const tabs: { id: DeliveryTab; label: string; badge?: string }[] = [
    { id: 'projects', label: 'Projects' },
    { id: 'overview', label: 'Overview' },
    { id: 'list', label: 'List' },
    { id: 'board', label: 'Kaban' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'workload', label: 'Workload', badge: '113%' },
    { id: 'portfolios', label: 'Portfolios' },
    { id: 'backlog', label: 'Backlog' },
    { id: 'files', label: 'Files' },
    { id: 'archive', label: 'Archive' },
  ];

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    toast.info('Link Copied', 'Delivery board link copied to clipboard.');
  };

  return (
    <header className="bg-white dark:bg-[#1A1F22] border-b border-stone/30 dark:border-stone/20 shrink-0 select-none z-20">
      {/* 1. TOP BAR */}
      <div className="px-6 py-2.5 flex items-center justify-between border-b border-stone/20 dark:border-stone/10">
        
        {/* Left Side: Project Switcher, Star, Isolated, Status, Avatars */}
        <div className="flex items-center gap-3">
          {/* Project selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowProjectDropdown(!showProjectDropdown)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-stone/30 dark:border-stone/20 bg-[#F9F8F5] dark:bg-[#22272A] hover:border-stone/50 transition-colors cursor-pointer"
              title="Switch project"
            >
              <div className="w-5 h-5 rounded-md bg-[#3E4F55] text-white flex items-center justify-center font-mono text-[11px] font-bold">
                {selectedProjectName ? selectedProjectName[0] : 'K'}
              </div>
              <span className="font-serif text-xs font-bold text-ink dark:text-off-white">
                {selectedProjectName}
              </span>
              <ChevronDown className={`w-3 h-3 text-ink-4 transition-transform ${showProjectDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showProjectDropdown && projects && projects.length > 0 && (
              <div className="absolute top-10 left-0 w-64 max-h-80 overflow-y-auto bg-white dark:bg-[#1E2427] border border-stone/30 dark:border-stone/20 rounded-xl shadow-2xl py-1 z-40 animate-fadeIn">
                <div className="px-3 py-1.5 text-[10px] font-mono text-ink-4 uppercase tracking-wider font-semibold border-b border-stone/15 dark:border-stone/10 flex items-center justify-between">
                  <span>Projects</span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab('projects');
                      setShowProjectDropdown(false);
                    }}
                    className="text-[#4A5D64] hover:underline"
                  >
                    View All
                  </button>
                </div>
                {projects.map((p) => {
                  const isCur = p.id === selectedProjectId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        if (onSelectProject) {
                          onSelectProject(p.id, p);
                        }
                        if (activeTab === 'projects') {
                          onSelectTab('board');
                        }
                        setShowProjectDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 hover:bg-stone/10 flex items-center gap-2 font-serif text-xs transition-colors ${
                        isCur
                          ? 'font-bold text-ink dark:text-off-white bg-stone/15 dark:bg-stone/10'
                          : 'text-ink-2 dark:text-slate-light'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: p.iconColor || '#3E4F55' }}
                      />
                      <span className="truncate flex-1">{p.name}</span>
                      {isCur && <span className="font-mono text-[10px] text-olive font-semibold">Active</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Favorite Star */}
          <button
            type="button"
            onClick={handleToggleStar}
            className="p-1.5 rounded-lg border border-stone/30 dark:border-stone/20 hover:bg-stone/10 transition-colors cursor-pointer text-ink-4 hover:text-[#F5B745]"
            title={isStarred ? 'Unstar project' : 'Star project'}
          >
            <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-[#F5B745] text-[#F5B745]' : ''}`} />
          </button>

          {/* Isolated Pill */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#37454A] text-white font-mono text-[10.5px] font-medium tracking-wide shadow-2xs">
            <Lock className="w-3 h-3 text-white/80" />
            <span>Isolated</span>
          </div>

          {/* Status Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowStatusDropdown(!showStatusDropdown)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold tracking-wider uppercase bg-[#E5EFDB] dark:bg-[#2A3B22] text-[#4E752D] dark:text-[#A7D180] border border-[#D1E3C0] dark:border-[#384F2E] cursor-pointer"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#4E752D] dark:bg-[#A7D180]" />
              <span>{status.replace('_', ' ')}</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {showStatusDropdown && (
              <div className="absolute top-8 left-0 w-32 bg-white dark:bg-[#1E2427] border border-stone/30 dark:border-stone/20 rounded-xl shadow-lg py-1 z-30 font-mono text-xs">
                {(['on_track', 'at_risk', 'delayed'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setStatus(s);
                      setShowStatusDropdown(false);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-stone/10 capitalize text-ink dark:text-off-white"
                  >
                    {s.replace('_', ' ')}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Team Avatars Stack */}
          <div className="flex items-center -space-x-1.5 ml-1">
            <div className="w-6 h-6 rounded-full bg-[#7B5EA7] text-white flex items-center justify-center font-mono text-[10px] font-semibold border-2 border-white dark:border-[#1A1F22] shadow-2xs" title="Precious">
              P
            </div>
            <div className="w-6 h-6 rounded-full bg-[#3E4F55] text-white flex items-center justify-center font-mono text-[10px] font-semibold border-2 border-white dark:border-[#1A1F22] shadow-2xs" title="Valerie Wilcox">
              VW
            </div>
            <div className="w-6 h-6 rounded-full bg-[#3F968A] text-white flex items-center justify-center font-mono text-[10px] font-semibold border-2 border-white dark:border-[#1A1F22] shadow-2xs" title="Mayah Smith">
              MS
            </div>
            <div className="w-6 h-6 rounded-full bg-[#C89B3F] text-white flex items-center justify-center font-mono text-[10px] font-semibold border-2 border-white dark:border-[#1A1F22] shadow-2xs" title="Kairos AI">
              KI
            </div>
            <button
              type="button"
              className="w-6 h-6 rounded-full bg-stone/20 dark:bg-stone/10 hover:bg-stone/30 text-ink-4 hover:text-ink flex items-center justify-center font-mono text-xs border-2 border-white dark:border-[#1A1F22] transition-colors cursor-pointer"
              title="Add member"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Right Side: Share, Sprint trigger button, Kairos button, User avatar */}
        <div className="flex items-center gap-3">
          
          {/* Share Button */}
          <button
            type="button"
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone/30 dark:border-stone/20 text-xs font-serif font-medium text-ink-2 dark:text-slate-light hover:text-ink dark:hover:text-off-white hover:bg-stone/10 transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>

          {/* SPRINT BUTTON (CRITICAL TRIGGER FOR SPRINT MODAL) */}
          <button
            type="button"
            onClick={onOpenSprintModal}
            className="group flex items-center gap-2 px-3 py-1.5 rounded-xl border border-stone/30 dark:border-stone/20 bg-[#FAF9F5] dark:bg-[#202528] hover:border-[#F5B745]/60 hover:bg-[#FDFBF7] dark:hover:bg-[#262C30] transition-all cursor-pointer shadow-2xs"
            title="Click to open Sprint Lifecycle & Transition modal"
          >
            <Flame className="w-3.5 h-3.5 text-[#F5B745] fill-[#F5B745]" />
            <span className="font-mono text-xs font-bold text-ink dark:text-off-white">
              {selectedSprintName || 'Sprint 12'}
            </span>
            {/* Progress indicator */}
            <div className="w-12 h-1.5 rounded-full bg-stone/30 dark:bg-stone/20 overflow-hidden">
              <div
                className="h-full bg-[#4E752D] rounded-full transition-all"
                style={{ width: `${selectedSprintProgress ?? 58}%` }}
              />
            </div>
            <span className="font-mono text-[10.5px] font-semibold text-ink-4">
              {selectedSprintProgress ?? 58}%
            </span>
            <ChevronDown className="w-3 h-3 text-ink-4 group-hover:text-ink transition-colors" />
          </button>

          {/* Kairos AI Button */}
          <button
            type="button"
            onClick={onOpenKairos}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone/30 dark:border-stone/20 bg-white dark:bg-[#202528] text-xs font-mono font-medium text-ink dark:text-off-white hover:border-olive transition-colors cursor-pointer shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-olive" />
            <span>⌘K Kairos</span>
          </button>

          {/* User Avatar */}
          <div className="relative">
            <div className="w-7 h-7 rounded-full bg-[#3E4F55] text-white flex items-center justify-center font-mono text-xs font-semibold overflow-hidden shadow-xs cursor-pointer">
              <span>VW</span>
            </div>
            <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-[#47B881] border border-white dark:border-[#1A1F22]" />
          </div>
        </div>
      </div>

      {/* 2. UPPER HORIZONTAL TABS (STRICTLY NO 'PROJECTS' TAB AS REQUESTED) */}
      <div className="px-6 flex items-center gap-1 overflow-x-auto scrollbar-none">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`relative py-3 px-3 font-serif text-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                isActive
                  ? 'text-ink dark:text-off-white font-bold'
                  : 'text-ink-4 hover:text-ink dark:hover:text-off-white font-medium'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-1.5 py-0.2 rounded-full text-[9px] font-mono font-bold bg-red-500/15 text-red-600 dark:text-red-400">
                  {tab.badge}
                </span>
              )}
              {/* Bottom active underline */}
              {isActive && (
                <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#3E4F55] dark:bg-white rounded-t-full" />
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
}
