'use client';

import React, { useState } from 'react';
import { X, FileText } from 'lucide-react';
import { toast } from '@/lib/toast';

interface ApprovalScreenModalProps {
  isOpen: boolean;
  onClose: () => void;
  document?: {
    id?: string;
    title?: string;
    subtitle?: string;
    author?: string;
    date?: string;
    attachmentName?: string;
    fileSize?: string;
    previewContent?: string;
    summary?: string;
  } | null;
  onViewFullDocument?: () => void;
  onRequestChanges: () => void;
  onApprove?: () => void;
}

export function ApprovalScreenModal({
  isOpen,
  onClose,
  document,
  onViewFullDocument,
  onRequestChanges,
  onApprove,
}: ApprovalScreenModalProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen) return null;

  const displayTitle = document?.title
    ? (document.title.toLowerCase().startsWith('approve') || document.title.toLowerCase().startsWith('sign off')
        ? document.title
        : `Approve ${document.title}`)
    : 'Approve PAI-POL-001 Employee Handbook';

  const authorName = document?.author || 'Precious Onwukwe';
  const displayDate = document?.date || 'Submitted Today';
  const attachmentName = document?.attachmentName || (document?.title ? `${document.title.replace(/\s+/g, '_')}.pdf` : 'PAI-POL-001_Employee_Handbook_v2.3.pdf');
  const previewContent = document?.previewContent || 'Each employee receives £1,500 upon joining for home office setup. Refresh budget of £500 annually after Year 1. Receipts required within 30 days.';
  const displaySummary = document?.summary || document?.subtitle || 'Policy and operations documentation submitted for formal administrative review and signoff.';

  const handleDownload = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      toast.success('Download Complete', `${attachmentName} saved to downloads.`);
    }, 600);
  };

  const handleApprove = () => {
    if (onApprove) {
      onApprove();
    } else {
      toast.success('Document Approved', `${displayTitle} has been signed and approved.`);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/50 dark:bg-black/70 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-lg bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/50 dark:border-stone/20 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-stone/30 dark:border-stone/15 flex items-center justify-between shrink-0">
          <h2 className="font-serif text-lg font-semibold text-ink dark:text-off-white">
            {displayTitle}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-stone/40 dark:border-stone/20 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-white hover:bg-stone/10 dark:hover:bg-stone/5 transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* Status */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#B5B49E] dark:text-ink-4 font-bold mb-1">
              STATUS
            </div>
            <div className="font-serif text-base font-semibold text-[#8F8D3C] dark:text-[#C5C46E]">
              Pending your approval
            </div>
          </div>

          {/* Requested by */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#B5B49E] dark:text-ink-4 font-bold mb-1">
              REQUESTED BY
            </div>
            <div className="font-serif text-base text-ink dark:text-off-white">
              {authorName}
            </div>
          </div>

          {/* Date */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#B5B49E] dark:text-ink-4 font-bold mb-1">
              DATE
            </div>
            <div className="font-serif text-base text-ink dark:text-off-white">
              {displayDate}
            </div>
          </div>

          {/* Attachment */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#B5B49E] dark:text-ink-4 font-bold mb-2">
              ATTACHMENT
            </div>
            <div className="p-3.5 rounded-xl bg-[#ECEAE2] dark:bg-[#252C30] border border-stone/30 dark:border-stone/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="w-5 h-5 text-ink-3 dark:text-off-white shrink-0" />
                <div className="min-w-0">
                  <div className="font-mono text-xs font-semibold text-ink dark:text-off-white truncate">
                    {attachmentName}
                  </div>
                  <div className="font-mono text-[10px] text-ink-4 uppercase tracking-wider mt-0.5 truncate">
                    {document?.fileSize || '1.2 MB'} &middot; UPLOADED BY {authorName.toUpperCase()}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownload}
                disabled={isDownloading}
                className="px-3.5 py-1.5 rounded-lg bg-white dark:bg-[#1A1F22] border border-stone/40 dark:border-stone/20 text-ink dark:text-off-white font-mono text-xs font-medium hover:bg-stone/10 dark:hover:bg-stone/5 transition-colors shrink-0 shadow-2xs"
              >
                {isDownloading ? 'Downloading...' : 'Download'}
              </button>
            </div>
          </div>

          {/* Document Preview */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#B5B49E] dark:text-ink-4 font-bold mb-2">
              DOCUMENT PREVIEW
            </div>
            <div className="p-4 rounded-xl border border-stone/40 dark:border-stone/20 bg-white dark:bg-[#181D1F] space-y-3 font-serif text-sm leading-relaxed text-ink/90 dark:text-off-white/90">
              <p>{previewContent}</p>
              <div className="pt-2 text-xs italic text-ink-4 border-t border-stone/20 dark:border-stone/10">
                &mdash; Showing document extract. Complete document available for verification.
              </div>
            </div>

            {onViewFullDocument && (
              <div className="flex justify-end mt-2">
                <button
                  type="button"
                  onClick={onViewFullDocument}
                  className="font-serif text-xs text-[#8F8D3C] dark:text-[#C5C46E] hover:underline font-medium"
                >
                  View full document
                </button>
              </div>
            )}
          </div>

          {/* Summary */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#B5B49E] dark:text-ink-4 font-bold mb-1">
              SUMMARY
            </div>
            <p className="font-serif text-sm text-ink dark:text-off-white leading-relaxed">
              {displaySummary}
            </p>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="px-6 py-4.5 border-t border-stone/30 dark:border-stone/15 flex items-center gap-3 shrink-0 bg-white dark:bg-[#1A1F22]">
          <button
            type="button"
            onClick={onRequestChanges}
            className="flex-1 py-3 px-4 rounded-xl border border-stone/60 dark:border-stone/30 text-ink dark:text-off-white hover:bg-stone/10 dark:hover:bg-stone/5 font-serif text-sm font-medium transition-colors text-center"
          >
            Request Changes
          </button>
          <button
            type="button"
            onClick={handleApprove}
            className="flex-1 py-3 px-4 rounded-xl bg-[#556970] hover:bg-[#46575D] text-white font-serif text-sm font-medium transition-colors shadow-xs text-center"
          >
            Approve Document
          </button>
        </div>

      </div>
    </div>
  );
}
