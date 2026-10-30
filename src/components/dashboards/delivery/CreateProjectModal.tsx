'use client';

import React, { useState } from 'react';
import {
  X,
  FolderPlus,
  Flame,
  ChevronDown,
  Loader2
} from 'lucide-react';
import { createDeliveryProject } from '@/lib/deliveryApi';
import { DeliveryProject } from './types';
import { toast } from '@/lib/toast';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProjectCreated?: (project: DeliveryProject) => void;
  defaultOwner?: string;
}

const ACCENT_COLORS = [
  '#37474F', // Dark slate charcoal
  '#6750A4', // Purple
  '#D9534F', // Coral red
  '#A4B04C', // Moss / olive-yellow
  '#5CB85C', // Fresh green
  '#F08040', // Coral orange
  '#4E656B', // Slate teal (default active)
  '#3F7A22', // Forest green
  '#857C34', // Olive gold
  '#4A90E2', // Blue
];

export function CreateProjectModal({
  isOpen,
  onClose,
  onProjectCreated,
  defaultOwner = 'Valerie Wilcox',
}: CreateProjectModalProps) {
  const [projectName, setProjectName] = useState('');
  const [projectCode, setProjectCode] = useState('');
  const [portfolioGroup, setPortfolioGroup] = useState('enterprise-os');
  const [description, setDescription] = useState('');
  const [owner, setOwner] = useState(defaultOwner);
  const [dates, setDates] = useState('Sep 15 — Nov 30, 2026');
  const [accentColor, setAccentColor] = useState('#4E656B');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectName.trim()) {
      toast.error('Validation Error', 'Please enter a project name.');
      return;
    }

    try {
      setIsSubmitting(true);
      const code = projectCode.trim() || projectName.trim().substring(0, 3).toUpperCase();
      
      const newProject = await createDeliveryProject({
        name: projectName.trim(),
        code,
        portfolioId: portfolioGroup,
        description: description.trim(),
        owner: owner.trim(),
        dates: dates.trim(),
        accentColor,
        iconColor: accentColor,
      });

      toast.success(
        'Project Created',
        `"${newProject.name}" added to workspace and initial sprint contract generated.`
      );

      // Trigger updates across delivery workspace
      window.dispatchEvent(new CustomEvent('delivery:refresh_projects'));
      window.dispatchEvent(new CustomEvent('delivery:activity_updated'));

      if (onProjectCreated) {
        onProjectCreated(newProject);
      }

      onClose();
    } catch (err: any) {
      console.error('Failed to create project:', err);
      toast.error('Failed to create project', err.message || 'An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-project-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/60 backdrop-blur-xs animate-fadeIn overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#FAF9F5] dark:bg-[#1A1F22] border border-stone-300/80 dark:border-stone-700/80 rounded-3xl shadow-2xl p-6 sm:p-7 space-y-4 sm:space-y-5 animate-scaleUp my-auto select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 sm:gap-3.5">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#3E4F55] flex items-center justify-center text-[#8EA362] shadow-2xs shrink-0">
              <FolderPlus className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={1.8} />
            </div>
            <div>
              <h2
                id="create-project-title"
                className="font-serif text-xl sm:text-2xl font-bold text-ink dark:text-off-white tracking-tight leading-tight"
              >
                Create Project
              </h2>
              <p className="font-mono text-xs text-ink-4 mt-0.5">
                Add a delivery initiative to your workspace
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Project Form */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {/* PROJECT NAME */}
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-4 font-semibold mb-1.5">
              Project Name *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g. NVIDIA NIM Gateway"
              className="w-full bg-[#F3F2EB] dark:bg-[#202528] border border-stone-200/90 dark:border-stone-700 rounded-xl px-4 py-2.5 sm:py-3 font-serif text-sm text-ink dark:text-off-white placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-[#4A5D64] dark:focus:border-stone-400 transition-colors"
            />
          </div>

          {/* PROJECT CODE & PORTFOLIO GROUP */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-4 font-semibold mb-1.5">
                Project Code
              </label>
              <input
                type="text"
                value={projectCode}
                onChange={(e) => setProjectCode(e.target.value)}
                placeholder="e.g. NIM"
                className="w-full bg-[#F3F2EB] dark:bg-[#202528] border border-stone-200/90 dark:border-stone-700 rounded-xl px-4 py-2.5 sm:py-3 font-mono text-sm text-ink dark:text-off-white placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-[#4A5D64] dark:focus:border-stone-400 transition-colors uppercase"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-4 font-semibold mb-1.5">
                Portfolio Group
              </label>
              <div className="relative">
                <select
                  value={portfolioGroup}
                  onChange={(e) => setPortfolioGroup(e.target.value)}
                  className="w-full bg-white dark:bg-[#202528] border border-stone-400/80 dark:border-stone-600 rounded-xl px-4 py-2.5 sm:py-3 pr-10 font-serif text-sm text-ink dark:text-off-white focus:outline-none focus:border-[#4A5D64] dark:focus:border-stone-400 transition-colors cursor-pointer appearance-none shadow-2xs"
                >
                  <option value="enterprise-os">Enterprise OS &amp; Internal Systems</option>
                  <option value="client-ecosystems">Client Ecosystems &amp; Products</option>
                  <option value="investor-governance">Investor &amp; Leadership Governance</option>
                  <option value="strategic-initiatives">Strategic Initiatives</option>
                </select>
                <ChevronDown className="w-4 h-4 text-ink-4 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* DESCRIPTION */}
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-4 font-semibold mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of mission and milestones..."
              className="w-full bg-[#F3F2EB] dark:bg-[#202528] border border-stone-200/90 dark:border-stone-700 rounded-xl px-4 py-2.5 sm:py-3 font-serif text-sm text-ink dark:text-off-white placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-[#4A5D64] dark:focus:border-stone-400 transition-colors resize-none leading-relaxed"
            />
          </div>

          {/* PROJECT OWNER & DATES */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-4 font-semibold mb-1.5">
                Project Owner
              </label>
              <input
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="Valerie Wilcox"
                className="w-full bg-[#F3F2EB] dark:bg-[#202528] border border-stone-200/90 dark:border-stone-700 rounded-xl px-4 py-2.5 sm:py-3 font-serif text-sm text-ink dark:text-off-white placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-[#4A5D64] dark:focus:border-stone-400 transition-colors"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-4 font-semibold mb-1.5">
                Dates
              </label>
              <input
                type="text"
                value={dates}
                onChange={(e) => setDates(e.target.value)}
                placeholder="Sep 15 — Nov 30, 2026"
                className="w-full bg-[#F3F2EB] dark:bg-[#202528] border border-stone-200/90 dark:border-stone-700 rounded-xl px-4 py-2.5 sm:py-3 font-serif text-sm text-ink dark:text-off-white placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:border-[#4A5D64] dark:focus:border-stone-400 transition-colors"
              />
            </div>
          </div>

          {/* ACCENT COLOR */}
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-4 font-semibold mb-2.5">
              Accent Color
            </label>
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 py-1">
              {ACCENT_COLORS.map((c) => {
                const isSelected = accentColor.toLowerCase() === c.toLowerCase();
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAccentColor(c)}
                    className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? 'ring-2 ring-offset-2 ring-[#455A64] dark:ring-stone-300 dark:ring-offset-[#1A1F22] scale-110 shadow-sm'
                        : 'hover:scale-105 opacity-90 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c }}
                    title={`Select accent color ${c}`}
                  />
                );
              })}
            </div>
          </div>

          {/* Bottom Divider */}
          <div className="border-t border-stone-200/80 dark:border-stone-800 pt-3 sm:pt-4" />

          {/* Modal Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 font-mono text-xs text-[#6F8635] dark:text-[#A7D180]">
              <Flame className="w-4 h-4 shrink-0 text-[#6F8635] dark:text-[#A7D180]" />
              <span>Auto-creates initial sprint contract</span>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-mono text-stone-500 hover:text-ink dark:hover:text-off-white transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting || !projectName.trim()}
                className="px-6 py-2.5 rounded-xl bg-[#455A64] hover:bg-[#37474F] text-white text-sm font-serif font-bold tracking-wide flex items-center gap-2 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <span>Create Project</span>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
