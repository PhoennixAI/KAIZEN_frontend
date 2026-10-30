'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { toast } from '@/lib/toast';

interface RequestChangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetName?: string;
  documentTitle?: string;
  onSubmit?: (feedback: { categories: string[]; comment: string }) => void;
}

export function RequestChangeModal({
  isOpen,
  onClose,
  targetName = 'Precious Onwukwe',
  documentTitle = 'Approve PAI-POL-001 Employee Handbook',
  onSubmit,
}: RequestChangeModalProps) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['Policy']);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedCategories(['Policy']);
      setComment('');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const categories = ['Policy', 'Typo', 'Legal', 'Process'];

  const toggleCategory = (cat: string) => {
    setSelectedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const handleSendFeedback = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      if (onSubmit) {
        onSubmit({ categories: selectedCategories, comment });
      } else {
        toast.success('Feedback Sent', `Change request dispatched to ${targetName}.`);
        onClose();
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-ink/50 dark:bg-black/70 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-md bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/50 dark:border-stone/20 shadow-2xl overflow-hidden flex flex-col animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-stone/30 dark:border-stone/15 flex items-center justify-between shrink-0">
          <h2 className="font-serif text-lg font-semibold text-ink dark:text-off-white">
            {documentTitle}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-stone/40 dark:border-stone/20 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-white hover:bg-stone/10 dark:hover:bg-stone/5 transition-colors"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Requesting changes from */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#B5B49E] dark:text-ink-4 font-bold mb-1">
              REQUESTING CHANGES FROM
            </div>
            <div className="font-serif text-base font-medium text-ink dark:text-off-white">
              {targetName}
            </div>
          </div>

          {/* What needs to change? */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#B5B49E] dark:text-ink-4 font-bold mb-2">
              WHAT NEEDS TO CHANGE?
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const isSelected = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategory(cat)}
                    className={`px-4 py-1 rounded-full font-serif text-xs transition-colors border ${
                      isSelected
                        ? 'bg-[#EFEFE8] dark:bg-[#2A3135] text-ink dark:text-off-white border-[#556970] font-medium shadow-2xs'
                        : 'bg-transparent text-ink-3 dark:text-ink-4 border-stone/40 dark:border-stone/20 hover:border-stone/70'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comment */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#B5B49E] dark:text-ink-4 font-bold mb-2">
              COMMENT FOR {targetName.toUpperCase()}
            </div>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="summarize what needs to change..."
              className="w-full p-4 rounded-xl border border-stone/40 dark:border-stone/20 bg-white dark:bg-[#181D1F] text-ink dark:text-off-white placeholder:text-ink-4 font-serif text-sm outline-none focus:border-[#556970] transition-colors resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4.5 border-t border-stone/30 dark:border-stone/15 flex items-center gap-3 shrink-0 bg-white dark:bg-[#1A1F22]">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl border border-stone/60 dark:border-stone/30 text-ink dark:text-off-white hover:bg-stone/10 dark:hover:bg-stone/5 font-serif text-sm font-medium transition-colors text-center"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSendFeedback}
            className="flex-1 py-3 px-4 rounded-xl bg-[#556970] hover:bg-[#46575D] disabled:opacity-50 text-white font-serif text-sm font-medium transition-colors shadow-xs text-center"
          >
            {isSubmitting ? 'Sending...' : 'Send Feedback'}
          </button>
        </div>

      </div>
    </div>
  );
}
