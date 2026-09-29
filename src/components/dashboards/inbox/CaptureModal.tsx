'use client';

import React, { useState, useRef } from 'react';
import { X, ChevronDown, Image as ImageIcon } from 'lucide-react';
import { toast } from '@/lib/toast';

interface CaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: (data: any) => void;
}

export function CaptureModal({ isOpen, onClose, onSave }: CaptureModalProps) {
  const [activeTab, setActiveTab] = useState<'digital' | 'screenshot'>('digital');
  
  // Digital Note State
  const [thoughtTitle, setThoughtTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [digitalDestination, setDigitalDestination] = useState('Resources - Default for ideas and references');

  // Screenshot State
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [referenceContext, setReferenceContext] = useState('');
  const [screenshotDestination, setScreenshotDestination] = useState('Resources - Default for ideas and references');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (loadEvt) => {
        setScreenshotPreview(loadEvt.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScreenCapture = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getDisplayMedia) {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const video = document.createElement('video');
        video.srcObject = stream;
        video.play();

        video.onloadedmetadata = () => {
          setTimeout(() => {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/png');
            setScreenshotPreview(dataUrl);

            // Stop streams
            stream.getTracks().forEach(track => track.stop());
            toast.success('Screenshot captured', 'Visual reference attached.');
          }, 300);
        };
      } else {
        toast.error('Screen capture not supported', 'Please upload an image file instead.');
      }
    } catch (err) {
      console.warn('Screen capture cancelled or blocked', err);
    }
  };

  const handleSave = () => {
    if (activeTab === 'digital') {
      if (!thoughtTitle.trim() && !noteContent.trim()) {
        toast.error('Required fields', 'Please enter a title or note.');
        return;
      }
      onSave?.({
        type: 'digital',
        title: thoughtTitle,
        content: noteContent,
        destination: digitalDestination
      });
      toast.success('Capture saved', `"${thoughtTitle || 'Digital Note'}" sent to Inbox.`);
    } else {
      onSave?.({
        type: 'screenshot',
        preview: screenshotPreview,
        context: referenceContext,
        destination: screenshotDestination
      });
      toast.success('Capture saved', 'Screenshot reference sent to Inbox.');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-xl bg-white dark:bg-[#1A1F22] rounded-2xl shadow-2xl border border-stone/40 dark:border-stone/20 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 pb-4 flex items-start justify-between border-b border-stone/20 dark:border-stone/10">
          <div>
            <span className="font-mono text-xs text-[#ABA944] tracking-wide block mb-1">
              Ctrl Space · capture
            </span>
            <h2 className="font-display text-2xl sm:text-3xl text-ink dark:text-off-white font-bold tracking-tight">
              Capture before you lose the thought
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl border border-stone/40 dark:border-stone/20 flex items-center justify-center text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/10 transition-colors shrink-0 ml-4"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Tab Selector Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('digital')}
              className={`px-4 py-2 rounded-lg font-serif text-xs font-semibold transition-colors ${
                activeTab === 'digital'
                  ? 'bg-[#556970] text-white'
                  : 'border border-stone/40 dark:border-stone/20 text-ink dark:text-off-white hover:bg-stone/10'
              }`}
            >
              Digital Note
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('screenshot')}
              className={`px-4 py-2 rounded-lg font-serif text-xs font-semibold transition-colors ${
                activeTab === 'screenshot'
                  ? 'bg-[#556970] text-white'
                  : 'border border-stone/40 dark:border-stone/20 text-ink dark:text-off-white hover:bg-stone/10'
              }`}
            >
              Screenshot Reference
            </button>
          </div>

          {activeTab === 'digital' ? (
            /* Digital Note Tab */
            <div className="space-y-4">
              <div>
                <label className="font-serif text-xs text-ink-4 dark:text-stone/60 block mb-1.5">
                  Thought title
                </label>
                <input
                  type="text"
                  value={thoughtTitle}
                  onChange={(e) => setThoughtTitle(e.target.value)}
                  placeholder="What should future you remember?"
                  className="w-full px-4 py-3 rounded-xl border border-stone/40 dark:border-stone/20 bg-white dark:bg-[#15191B] font-serif text-sm text-ink dark:text-off-white placeholder:text-stone/70 dark:placeholder:text-stone/40 focus:outline-hidden focus:border-[#556970]"
                />
              </div>

              <div>
                <label className="font-serif text-xs text-ink-4 dark:text-stone/60 block mb-1.5">
                  Note
                </label>
                <textarea
                  rows={4}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write without deciding where it belongs yet."
                  className="w-full px-4 py-3 rounded-xl border border-stone/40 dark:border-stone/20 bg-white dark:bg-[#15191B] font-serif text-sm text-ink dark:text-off-white placeholder:text-stone/70 dark:placeholder:text-stone/40 focus:outline-hidden focus:border-[#556970] resize-none"
                />
              </div>

              <div>
                <label className="font-serif text-xs text-ink-4 dark:text-stone/60 block mb-1.5">
                  Initial destination
                </label>
                <div className="relative">
                  <select
                    value={digitalDestination}
                    onChange={(e) => setDigitalDestination(e.target.value)}
                    className="w-full appearance-none px-4 py-3 rounded-xl border border-stone/40 dark:border-stone/20 bg-white dark:bg-[#15191B] font-serif text-sm text-ink dark:text-off-white focus:outline-hidden focus:border-[#556970] pr-10"
                  >
                    <option value="Resources - Default for ideas and references">
                      Resources - Default for ideas and references
                    </option>
                    <option value="Project - Meridian Corp : Gate 2 Conversion">
                      Project - Meridian Corp : Gate 2 Conversion
                    </option>
                    <option value="Area - Ongoing responsibility">
                      Area - Ongoing responsibility
                    </option>
                    <option value="Archive - Inactive or retained record">
                      Archive - Inactive or retained record
                    </option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-ink-4 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <p className="font-serif text-[11px] text-ink-4 dark:text-stone/60 mt-2 leading-relaxed">
                  Scout will add retrieval labels if auto-indexing is enabled. You can edit or remove all suggested labels before a placement is approved.
                </p>
              </div>
            </div>
          ) : (
            /* Screenshot Reference Tab */
            <div className="space-y-4">
              {/* Dashed dropzone */}
              <div className="rounded-xl border border-dashed border-stone/50 dark:border-stone/30 p-5 bg-stone/5 dark:bg-stone/5">
                {screenshotPreview ? (
                  <div className="relative rounded-lg overflow-hidden border border-stone/30 mb-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={screenshotPreview} alt="Screenshot reference" className="w-full max-h-48 object-contain bg-black/5" />
                    <button
                      type="button"
                      onClick={() => setScreenshotPreview(null)}
                      className="absolute top-2 right-2 bg-black/70 text-white rounded-full p-1 hover:bg-black"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div>
                    <h4 className="font-serif text-sm font-semibold text-ink dark:text-off-white mb-1">
                      Attach a visual reference
                    </h4>
                    <p className="font-serif text-xs text-ink-4 dark:text-stone/60 leading-relaxed mb-4">
                      Choose an image or capture a screen. Your browser will ask for screen or window permission before any capture.
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-md bg-[#556970] text-white font-serif text-xs hover:bg-[#3E4F55] transition-colors"
                  >
                    Choose Image
                  </button>
                  <button
                    type="button"
                    onClick={handleScreenCapture}
                    className="px-3 py-1.5 rounded-md border border-stone/40 dark:border-stone/20 text-ink dark:text-off-white font-serif text-xs hover:bg-stone/10 transition-colors"
                  >
                    Capture Screen
                  </button>
                </div>
              </div>

              <div>
                <label className="font-serif text-xs text-ink-4 dark:text-stone/60 block mb-1.5">
                  What is this reference for?
                </label>
                <input
                  type="text"
                  value={referenceContext}
                  onChange={(e) => setReferenceContext(e.target.value)}
                  placeholder="Add context for retrieval later"
                  className="w-full px-4 py-3 rounded-xl border border-stone/40 dark:border-stone/20 bg-white dark:bg-[#15191B] font-serif text-sm text-ink dark:text-off-white placeholder:text-stone/70 dark:placeholder:text-stone/40 focus:outline-hidden focus:border-[#556970]"
                />
              </div>

              <div>
                <label className="font-serif text-xs text-ink-4 dark:text-stone/60 block mb-1.5">
                  Initial destination
                </label>
                <div className="relative">
                  <select
                    value={screenshotDestination}
                    onChange={(e) => setScreenshotDestination(e.target.value)}
                    className="w-full appearance-none px-4 py-3 rounded-xl border border-stone/40 dark:border-stone/20 bg-white dark:bg-[#15191B] font-serif text-sm text-ink dark:text-off-white focus:outline-hidden focus:border-[#556970] pr-10"
                  >
                    <option value="Resources - Default for ideas and references">
                      Resources - Default for ideas and references
                    </option>
                    <option value="Project - Meridian Corp : Gate 2 Conversion">
                      Project - Meridian Corp : Gate 2 Conversion
                    </option>
                    <option value="Area - Ongoing responsibility">
                      Area - Ongoing responsibility
                    </option>
                    <option value="Archive - Inactive or retained record">
                      Archive - Inactive or retained record
                    </option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-ink-4 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
                <p className="font-serif text-[11px] text-ink-4 dark:text-stone/60 mt-2 leading-relaxed">
                  Scout will add retrieval labels if auto-indexing is enabled. You can edit or remove all suggested labels before a placement is approved.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 px-6 border-t border-stone/20 dark:border-stone/10 flex justify-end bg-stone/5 dark:bg-stone/5">
          <button
            onClick={handleSave}
            className="px-6 py-2 rounded-lg bg-[#556970] hover:bg-[#3E4F55] text-white font-serif text-sm font-medium transition-colors shadow-xs"
          >
            Save Capture
          </button>
        </div>
      </div>
    </div>
  );
}
