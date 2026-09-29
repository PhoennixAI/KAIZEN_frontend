'use client';

import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { toast } from '@/lib/toast';

interface PreviewDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequestChanges: () => void;
  onApprove?: () => void;
}

export function PreviewDocumentModal({
  isOpen,
  onClose,
  onRequestChanges,
  onApprove,
}: PreviewDocumentModalProps) {
  const [currentPage, setCurrentPage] = useState(2);
  const [zoom, setZoom] = useState(100);
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const totalPages = 4;

  const pagesContent = [
    {
      page: 1,
      sections: [
        { title: '1. Welcome & Introduction', text: 'Welcome to PhoennixAI / Kaizen OS team. This handbook outlines core operating principles, expectations, and workspace standards.' },
        { title: '2. Working Hours & Core Sync', text: 'Standard core hours are 10:00 to 16:00 GMT. Flexible work arrangements apply subject to delivery commitments.' },
        { title: '3. Equipment & Home Setup', text: 'Each employee receives £1,500 upon joining for home office setup. Refresh budget of £500 annually after Year 1.' },
      ]
    },
    {
      page: 2,
      sections: [
        { title: '4. Probation Period', text: '3 months from start date. Monthly check-ins with line manager. Formal review at week 10. Notice period during probation: 1 week.' },
        { title: '5. Sick Leave', text: "Up to 10 paid sick days per year, no doctor's note required for absences under 3 days. Manager and HR notified via Kaizen OS on the first day of absence." },
        { title: '6. Parental Leave', text: '16 weeks paid primary caregiver leave, 4 weeks paid secondary caregiver leave. Flexible return-to-work options available for the first 3 months back.' },
      ]
    },
    {
      page: 3,
      sections: [
        { title: '7. Annual Leave & Bank Holidays', text: '28 days paid leave + UK bank holidays. Carry-over: max 5 days into next year. Requests via Kaizen OS Calendar.' },
        { title: '8. Learning & Professional Development', text: '£1,000 personal learning stipend annually for courses, books, and conference attendance.' },
      ]
    },
    {
      page: 4,
      sections: [
        { title: '9. Confidentiality & IP Security', text: 'All intellectual property, proprietary models, and codebase creations belong exclusively to PhoennixAI.' },
        { title: '10. Disciplinary & Grievance Policy', text: 'Structured three-stage resolution process prioritizing transparent feedback, coaching, and mediation.' },
      ]
    }
  ];

  const currentContent = pagesContent.find(p => p.page === currentPage) || pagesContent[1];

  const handleApprove = () => {
    if (onApprove) {
      onApprove();
    } else {
      toast.success('Document Approved', 'PAI-POL-001 Employee Handbook approved successfully.');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-60 bg-[#F7F6F1] dark:bg-[#121618] flex flex-col justify-between overflow-hidden animate-fadeIn">
      
      {/* Top Navigation Bar */}
      <div className="bg-white dark:bg-[#1A1F22] border-b border-stone/40 dark:border-stone/20 px-6 py-3.5 flex items-center justify-between gap-4 shrink-0 shadow-2xs">
        <div className="font-display text-xl font-bold tracking-wide text-ink dark:text-off-white min-w-0 truncate">
          PAI-POL-001 Employee Handbook
        </div>

        {/* Center Search and Navigation */}
        <div className="flex items-center gap-2">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-ink-4 absolute left-3" />
            <input
              type="text"
              placeholder="Search this page..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#ECEAE2] dark:bg-[#252C30] text-ink dark:text-off-white placeholder:text-ink-4 text-xs font-mono py-1.5 pl-8 pr-3 rounded-lg border border-transparent focus:border-stone/40 outline-none w-48 sm:w-64"
            />
          </div>
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="p-1.5 rounded-lg border border-stone/40 dark:border-stone/20 text-ink-4 hover:text-ink dark:hover:text-white disabled:opacity-40"
            title="Previous match"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="p-1.5 rounded-lg border border-stone/40 dark:border-stone/20 text-ink-4 hover:text-ink dark:hover:text-white disabled:opacity-40"
            title="Next match"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right Zoom and Exit */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 font-mono text-xs text-ink-4">
            <button 
              onClick={() => setZoom(z => Math.max(70, z - 10))}
              className="p-1 hover:text-ink dark:hover:text-white"
              title="Zoom out"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span>{zoom}%</span>
            <button 
              onClick={() => setZoom(z => Math.min(150, z + 10))}
              className="p-1 hover:text-ink dark:hover:text-white"
              title="Zoom in"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="bg-[#556970] hover:bg-[#46575D] text-white font-body text-xs font-medium px-4 py-2 rounded-lg transition-colors shadow-2xs"
          >
            Exit to dashboard
          </button>
        </div>
      </div>

      {/* Main Document Canvas View */}
      <div className="flex-1 overflow-y-auto p-6 sm:p-10 flex flex-col items-center justify-center">
        <div 
          style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
          className="transition-transform duration-150 w-full max-w-xl bg-white dark:bg-[#1A1F22] rounded-3xl p-8 sm:p-12 shadow-xl border border-stone/40 dark:border-stone/20 space-y-6"
        >
          {currentContent.sections.map((section, idx) => (
            <div key={idx} className="space-y-1.5">
              <h3 className="font-display text-xl font-bold tracking-wide text-ink dark:text-off-white">
                {section.title}
              </h3>
              <p className="font-body text-sm text-ink/90 dark:text-off-white/90 leading-relaxed">
                {section.text}
              </p>
            </div>
          ))}
        </div>

        {/* Page navigation indicator */}
        <div className="flex items-center gap-3 mt-6">
          <button
            type="button"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="inline-flex items-center gap-1 font-mono text-xs text-ink-4 hover:text-ink dark:hover:text-white disabled:opacity-40 px-2 py-1"
          >
            <ChevronLeft className="w-3 h-3" /> Prev
          </button>
          <span className="font-mono text-xs text-ink-4">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="inline-flex items-center gap-1 font-mono text-xs text-ink-4 hover:text-ink dark:hover:text-white disabled:opacity-40 px-2 py-1"
          >
            Next <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="bg-[#EFEFE8] dark:bg-[#1A1F22] border-t border-stone/40 dark:border-stone/20 py-4 px-6 flex items-center justify-center gap-4 shrink-0">
        <button
          type="button"
          onClick={onRequestChanges}
          className="w-48 sm:w-64 py-3 rounded-xl border border-[#556970] text-[#556970] dark:text-off-white bg-white dark:bg-[#15191B] font-body text-sm font-medium hover:bg-stone/10 dark:hover:bg-stone/5 transition-colors text-center"
        >
          Request changes
        </button>
        <button
          type="button"
          onClick={handleApprove}
          className="w-48 sm:w-64 py-3 rounded-xl bg-[#556970] hover:bg-[#46575D] text-white font-body text-sm font-medium transition-colors shadow-xs text-center"
        >
          Approve document
        </button>
      </div>

    </div>
  );
}
