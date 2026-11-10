'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { SubTask } from './StaffOnboardingModal';
import { scrollBehavior } from '@/lib/accessibility';

export type CompleteProfileSection = 'photo' | 'bio' | 'hours' | 'handle';

interface CompleteProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSection?: CompleteProfileSection;
  subTasks: SubTask[];
  onToggleSubTask: (taskId: string) => void;
  onSaveAll: () => void;
  userName?: string;
}

export function CompleteProfileModal({
  isOpen,
  onClose,
  initialSection = 'photo',
  subTasks,
  onToggleSubTask,
  onSaveAll,
  userName = 'Lena',
}: CompleteProfileModalProps) {
  const [activeSection, setActiveSection] = useState<CompleteProfileSection>(initialSection);

  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [bio, setBio] = useState<string>('');
  const [startHour, setStartHour] = useState('09');
  const [startMinute, setStartMinute] = useState('00');
  const [startPeriod, setStartPeriod] = useState('AM');
  const [endHour, setEndHour] = useState('05');
  const [endMinute, setEndMinute] = useState('00');
  const [endPeriod, setEndPeriod] = useState('PM');
  const [timezone, setTimezone] = useState('Europe / London (GMT+1)');
  const [displayName, setDisplayName] = useState(`${userName} Okafor`);
  const [handle, setHandle] = useState(`@${userName}`);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const bioRef = useRef<HTMLDivElement>(null);
  const hoursRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);

  const taskPhoto = subTasks.find((t) => t.id === '2-1') || subTasks[0];
  const taskBio = subTasks.find((t) => t.id === '2-2') || subTasks[1];
  const taskHours = subTasks.find((t) => t.id === '2-3') || subTasks[2];
  const taskHandle = subTasks.find((t) => t.id === '2-4') || subTasks[3];

  const completedCount = [
    taskPhoto?.completed,
    taskBio?.completed,
    taskHours?.completed,
    taskHandle?.completed,
  ].filter(Boolean).length;
  const progressPercent = Math.min(100, Math.round((completedCount / 4) * 100));

  useEffect(() => {
    if (!isOpen) return;
    setActiveSection(initialSection);

    const timer = setTimeout(() => {
      scrollToSection(initialSection);
    }, 80);

    return () => clearTimeout(timer);
  }, [isOpen, initialSection]);

  const scrollToSection = (sec: CompleteProfileSection) => {
    setActiveSection(sec);
    let targetRef: React.RefObject<HTMLDivElement | null> | null = null;
    if (sec === 'photo') targetRef = photoRef;
    if (sec === 'bio') targetRef = bioRef;
    if (sec === 'hours') targetRef = hoursRef;
    if (sec === 'handle') targetRef = handleRef;

    if (targetRef && targetRef.current) {
      targetRef.current.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setPhotoUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/65 backdrop-blur-xs transition-opacity duration-300 animate-fadeIn overflow-y-auto">
      <div 
        className="relative w-full max-w-[1180px] bg-[#F8F7F3] dark:bg-[#15191B] border border-stone-300/70 dark:border-stone-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#1F2426] dark:text-off-white my-auto max-h-[95vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP HEADER */}
        <div className="px-6 sm:px-8 pt-5 pb-4 flex items-start justify-between bg-[#F8F7F3] dark:bg-[#15191B] z-10 shrink-0">
          <div>
            <div className="font-mono text-[10.5px] uppercase tracking-widest text-[#6B7477] dark:text-ink-4 mb-1">
              ONBOARDING RECORD &middot; STEP 2 OF 6
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-[#1F2426] dark:text-off-white leading-tight">
              Complete your profile
            </h1>
            <p className="font-body italic text-xs sm:text-[13.5px] text-[#6B7477] dark:text-ink-4 mt-0.5">
              Photo, bio, working hours, and preferences
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-200/50 dark:hover:bg-stone-800/50 flex items-center justify-center text-[#6B7477] dark:text-ink-4 hover:text-[#1F2426] dark:hover:text-white transition-colors cursor-pointer shadow-2xs"
            aria-label="Close complete profile"
          >
            <X className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* PROGRESS TRACK ACCENT BAR */}
        <div className="w-full bg-[#E5E4DC] dark:bg-stone-800 h-[3.5px] relative overflow-hidden shrink-0">
          <div
            className="h-full bg-[#47B881] transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* MAIN BODY */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" ref={scrollContainerRef}>
          {/* LEFT SIDEBAR NAVIGATION */}
          <div className="lg:col-span-3 space-y-2 lg:sticky lg:top-0">
            <div className="font-mono text-xs text-[#6B7477] dark:text-ink-4 mb-2.5 pl-1">
              Profile setup - 4 parts
            </div>

            <button
              type="button"
              onClick={() => scrollToSection('photo')}
              className={`w-full p-3 sm:py-3.5 sm:px-4 rounded-xl border transition-all cursor-pointer flex items-center gap-3 text-left ${
                activeSection === 'photo'
                  ? 'bg-[#DCE1E1] dark:bg-[#1F2729] border-stone-400/40 dark:border-stone-700 shadow-2xs'
                  : 'bg-[#EFEFE8]/70 dark:bg-[#1A1F22]/70 border-transparent hover:bg-[#EAEAE2] dark:hover:bg-[#22292C]'
              }`}
            >
              {taskPhoto?.completed ? (
                <div className="w-5 h-5 rounded-full bg-[#47B881] text-white flex items-center justify-center shrink-0 shadow-2xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              ) : (
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center font-mono text-[11px] shrink-0 ${
                  activeSection === 'photo'
                    ? 'border-[#556970] text-[#556970] dark:border-stone-300 dark:text-white font-semibold'
                    : 'border-stone-400/80 text-[#6B7477] dark:text-ink-4'
                }`}>
                  1
                </div>
              )}
              <span className="font-display text-base font-semibold tracking-wide text-[#1F2426] dark:text-off-white">
                Profile Photo
              </span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('bio')}
              className={`w-full p-3 sm:py-3.5 sm:px-4 rounded-xl border transition-all cursor-pointer flex items-center gap-3 text-left ${
                activeSection === 'bio'
                  ? 'bg-[#DCE1E1] dark:bg-[#1F2729] border-stone-400/40 dark:border-stone-700 shadow-2xs'
                  : 'bg-[#EFEFE8]/70 dark:bg-[#1A1F22]/70 border-transparent hover:bg-[#EAEAE2] dark:hover:bg-[#22292C]'
              }`}
            >
              {taskBio?.completed ? (
                <div className="w-5 h-5 rounded-full bg-[#47B881] text-white flex items-center justify-center shrink-0 shadow-2xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              ) : (
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center font-mono text-[11px] shrink-0 ${
                  activeSection === 'bio'
                    ? 'border-[#556970] text-[#556970] dark:border-stone-300 dark:text-white font-semibold'
                    : 'border-stone-400/80 text-[#6B7477] dark:text-ink-4'
                }`}>
                  2
                </div>
              )}
              <span className="font-display text-base font-semibold tracking-wide text-[#1F2426] dark:text-off-white">
                Working Bio
              </span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('hours')}
              className={`w-full p-3 sm:py-3.5 sm:px-4 rounded-xl border transition-all cursor-pointer flex items-center gap-3 text-left ${
                activeSection === 'hours'
                  ? 'bg-[#DCE1E1] dark:bg-[#1F2729] border-stone-400/40 dark:border-stone-700 shadow-2xs'
                  : 'bg-[#EFEFE8]/70 dark:bg-[#1A1F22]/70 border-transparent hover:bg-[#EAEAE2] dark:hover:bg-[#22292C]'
              }`}
            >
              {taskHours?.completed ? (
                <div className="w-5 h-5 rounded-full bg-[#47B881] text-white flex items-center justify-center shrink-0 shadow-2xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              ) : (
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center font-mono text-[11px] shrink-0 ${
                  activeSection === 'hours'
                    ? 'border-[#556970] text-[#556970] dark:border-stone-300 dark:text-white font-semibold'
                    : 'border-stone-400/80 text-[#6B7477] dark:text-ink-4'
                }`}>
                  3
                </div>
              )}
              <span className="font-display text-base font-semibold tracking-wide text-[#1F2426] dark:text-off-white">
                Hours &amp; Timezone
              </span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('handle')}
              className={`w-full p-3 sm:py-3.5 sm:px-4 rounded-xl border transition-all cursor-pointer flex items-center gap-3 text-left ${
                activeSection === 'handle'
                  ? 'bg-[#DCE1E1] dark:bg-[#1F2729] border-stone-400/40 dark:border-stone-700 shadow-2xs'
                  : 'bg-[#EFEFE8]/70 dark:bg-[#1A1F22]/70 border-transparent hover:bg-[#EAEAE2] dark:hover:bg-[#22292C]'
              }`}
            >
              {taskHandle?.completed ? (
                <div className="w-5 h-5 rounded-full bg-[#47B881] text-white flex items-center justify-center shrink-0 shadow-2xs">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              ) : (
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center font-mono text-[11px] shrink-0 ${
                  activeSection === 'handle'
                    ? 'border-[#556970] text-[#556970] dark:border-stone-300 dark:text-white font-semibold'
                    : 'border-stone-400/80 text-[#6B7477] dark:text-ink-4'
                }`}>
                  4
                </div>
              )}
              <span className="font-display text-base font-semibold tracking-wide text-[#1F2426] dark:text-off-white">
                Kaizen Handle
              </span>
            </button>
          </div>

          {/* RIGHT COLUMN CONTENT */}
          <div className="lg:col-span-9 space-y-7">
            {/* WHY IT MATTERS HERO CARD */}
            <div 
              className="p-5 sm:p-6 rounded-xl relative overflow-hidden shadow-xs text-white flex flex-col justify-center min-h-[105px] border border-stone-600/20"
              style={{ background: 'linear-gradient(80.6deg, #556970 47.88%, #aba944)' }}
            >
              <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-wide text-white mb-1 leading-snug">
                Why it matters
              </h2>
              <p className="font-body italic text-xs sm:text-[13.5px] text-[#F0F2F1] leading-relaxed max-w-2xl">
                These settings make {userName || 'Lena'} findable, respectful of availability, and ready for useful collaboration from her first week.
              </p>
            </div>

            {/* SECTION 1: ADD A PROFILE PHOTO */}
            <div ref={photoRef} id="section-photo" className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B7477] dark:text-ink-4">
                  TEAM PRESENCE
                </span>
                {taskPhoto?.completed ? (
                  <span className="bg-[#E6F4EA] dark:bg-[#1B3624] text-[#137333] dark:text-[#81C995] text-[10.5px] font-mono font-medium px-2 py-0.5 rounded border border-[#CEEAD6] dark:border-[#2B5938]">
                    Recorded
                  </span>
                ) : (
                  <span className="bg-[#F1F3F4] dark:bg-[#252C30] text-[#5F6368] dark:text-stone-400 text-[10.5px] font-mono px-2 py-0.5 rounded border border-[#DADCE0] dark:border-stone-700">
                    Pending
                  </span>
                )}
              </div>

              <h3 className="font-display text-2xl font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                Add a profile photo
              </h3>

              <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone-300/70 dark:border-stone-800 p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="relative shrink-0">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt="Profile preview"
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover border border-stone-300 dark:border-stone-700 shadow-2xs"
                    />
                  ) : (
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-gradient-to-br from-[#2D3748] to-[#1A202C] text-white flex items-center justify-center font-display text-2xl font-bold border border-stone-300 dark:border-stone-700 shadow-2xs overflow-hidden">
                      <img
                        src="/avatars/valerie.jpg"
                        alt="Profile placeholder"
                        className="w-full h-full object-cover grayscale opacity-85"
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = 'none';
                        }}
                      />
                      <span className="absolute">LO</span>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-display text-base font-semibold tracking-wide text-[#1F2426] dark:text-off-white">
                      Visible to your team in Kaizen OS
                    </div>
                    <span className="font-mono text-[10px] text-[#6B7477] bg-stone-100 dark:bg-[#252B2E] px-2 py-0.5 rounded border border-stone-200 dark:border-stone-700">
                      Required
                    </span>
                  </div>
                  <p className="font-body text-xs sm:text-[13px] text-[#6B7477] dark:text-stone-300 mt-1">
                    Choose a clear profile photo for your team directory and collaboration presence.
                  </p>

                  <div className="flex items-center gap-2 mt-3">
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1 rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#20272A] text-xs font-body text-[#1F2426] dark:text-off-white hover:bg-stone-50 dark:hover:bg-[#252D30] transition-colors shadow-2xs cursor-pointer font-medium"
                    >
                      Upload Image
                    </button>
                    {photoUrl && (
                      <button
                        type="button"
                        onClick={() => setPhotoUrl(null)}
                        className="text-xs font-body text-[#6B7477] hover:text-[#1F2426] dark:hover:text-white px-2 py-1 transition-colors cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4">
                  {taskPhoto?.completed
                    ? `Recorded · Saved ${taskPhoto.completedAt || '25 Aug 2026, 07:45'}`
                    : 'Not yet recorded'}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleSubTask('2-1')}
                  className={`px-3 py-1.5 rounded font-body text-xs transition-colors ${
                    taskPhoto?.completed
                      ? 'bg-[#BDC1C6] dark:bg-[#3C4449] text-white cursor-default'
                      : 'bg-[#556970] hover:bg-[#46575D] text-white cursor-pointer shadow-2xs font-medium'
                  }`}
                >
                  {taskPhoto?.completed ? 'Photo saved' : 'Save photo'}
                </button>
              </div>
            </div>

            {/* SECTION 2: WRITE A SHORT WORKING BIO */}
            <div ref={bioRef} id="section-bio" className="space-y-3 pt-3 border-t border-stone-200 dark:border-stone-800/80">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B7477] dark:text-ink-4">
                  WORK CONTEXT
                </span>
                {taskBio?.completed ? (
                  <span className="bg-[#E6F4EA] dark:bg-[#1B3624] text-[#137333] dark:text-[#81C995] text-[10.5px] font-mono font-medium px-2 py-0.5 rounded border border-[#CEEAD6] dark:border-[#2B5938]">
                    Recorded
                  </span>
                ) : (
                  <span className="bg-[#F1F3F4] dark:bg-[#252C30] text-[#5F6368] dark:text-stone-400 text-[10.5px] font-mono px-2 py-0.5 rounded border border-[#DADCE0] dark:border-stone-700">
                    Pending
                  </span>
                )}
              </div>

              <h3 className="font-display text-2xl font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                Write a short working bio
              </h3>

              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-[#6B7477] dark:text-ink-4 mb-1.5">
                  WORKING BIO
                </label>
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="What are you here to own and learn?"
                  className="w-full rounded-xl border border-stone-300/70 dark:border-stone-800 bg-white dark:bg-[#1A1F22] p-4 font-body text-[13.5px] text-[#1F2426] dark:text-off-white placeholder:text-stone-400 focus:outline-hidden focus:ring-1 focus:ring-[#556970] resize-none shadow-2xs"
                />
                <p className="font-body text-xs text-[#6B7477] dark:text-ink-4 mt-1.5">
                  Visible to your team and used by Kairos to add useful context to work and meeting suggestions.
                </p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4">
                  {taskBio?.completed
                    ? `Recorded · Saved ${taskBio.completedAt || '25 Aug 2026, 07:45'}`
                    : 'Not yet recorded'}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleSubTask('2-2')}
                  className={`px-3 py-1.5 rounded font-body text-xs transition-colors ${
                    taskBio?.completed
                      ? 'bg-[#BDC1C6] dark:bg-[#3C4449] text-white cursor-default'
                      : 'bg-[#556970] hover:bg-[#46575D] text-white cursor-pointer shadow-2xs font-medium'
                  }`}
                >
                  {taskBio?.completed ? 'Bio saved' : 'Save bio'}
                </button>
              </div>
            </div>

            {/* SECTION 3: SET WORKING HOURS AND TIMEZONE */}
            <div ref={hoursRef} id="section-hours" className="space-y-3 pt-3 border-t border-stone-200 dark:border-stone-800/80">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B7477] dark:text-ink-4">
                  AVAILABILITY
                </span>
                {taskHours?.completed ? (
                  <span className="bg-[#E6F4EA] dark:bg-[#1B3624] text-[#137333] dark:text-[#81C995] text-[10.5px] font-mono font-medium px-2 py-0.5 rounded border border-[#CEEAD6] dark:border-[#2B5938]">
                    Recorded
                  </span>
                ) : (
                  <span className="bg-[#F1F3F4] dark:bg-[#252C30] text-[#5F6368] dark:text-stone-400 text-[10.5px] font-mono px-2 py-0.5 rounded border border-[#DADCE0] dark:border-stone-700">
                    Pending
                  </span>
                )}
              </div>

              <h3 className="font-display text-2xl font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                Set working hours and timezone
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone-300/70 dark:border-stone-800 p-4 shadow-2xs">
                  <label className="block font-display text-sm font-semibold tracking-wide text-[#1F2426] dark:text-off-white mb-2">
                    Start Time
                  </label>
                  <div className="flex items-center gap-2">
                    <select
                      value={startHour}
                      onChange={(e) => setStartHour(e.target.value)}
                      className="flex-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#20272A] p-2.5 font-mono text-sm text-[#1F2426] dark:text-off-white focus:outline-hidden"
                    >
                      {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map((h) => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                    <select
                      value={startMinute}
                      onChange={(e) => setStartMinute(e.target.value)}
                      className="flex-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#20272A] p-2.5 font-mono text-sm text-[#1F2426] dark:text-off-white focus:outline-hidden"
                    >
                      {['00', '15', '30', '45'].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                    <select
                      value={startPeriod}
                      onChange={(e) => setStartPeriod(e.target.value)}
                      className="flex-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#20272A] p-2.5 font-mono text-sm text-[#1F2426] dark:text-off-white focus:outline-hidden"
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone-300/70 dark:border-stone-800 p-4 shadow-2xs">
                  <label className="block font-display text-sm font-semibold tracking-wide text-[#1F2426] dark:text-off-white mb-2">
                    End Time
                  </label>
                  <div className="flex items-center gap-2">
                    <select
                      value={endHour}
                      onChange={(e) => setEndHour(e.target.value)}
                      className="flex-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#20272A] p-2.5 font-mono text-sm text-[#1F2426] dark:text-off-white focus:outline-hidden"
                    >
                      {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map((h) => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                    <select
                      value={endMinute}
                      onChange={(e) => setEndMinute(e.target.value)}
                      className="flex-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#20272A] p-2.5 font-mono text-sm text-[#1F2426] dark:text-off-white focus:outline-hidden"
                    >
                      {['00', '15', '30', '45'].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                    <select
                      value={endPeriod}
                      onChange={(e) => setEndPeriod(e.target.value)}
                      className="flex-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#20272A] p-2.5 font-mono text-sm text-[#1F2426] dark:text-off-white focus:outline-hidden"
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-display text-sm font-semibold tracking-wide text-[#1F2426] dark:text-off-white mb-1.5">
                  Primary Timezone
                </label>
                <div className="relative">
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full rounded-xl border border-stone-300/70 dark:border-stone-800 bg-white dark:bg-[#1A1F22] p-3.5 font-mono text-sm text-[#1F2426] dark:text-off-white appearance-none focus:outline-hidden shadow-2xs pr-10"
                  >
                    <option value="Europe / London (GMT+1)">Europe / London (GMT+1)</option>
                    <option value="Africa / Lagos (WAT, GMT+1)">Africa / Lagos (WAT, GMT+1)</option>
                    <option value="America / New_York (EST, GMT-5)">America / New_York (EST, GMT-5)</option>
                    <option value="America / Los_Angeles (PST, GMT-8)">America / Los_Angeles (PST, GMT-8)</option>
                    <option value="Europe / Berlin (CET, GMT+1)">Europe / Berlin (CET, GMT+1)</option>
                    <option value="Asia / Singapore (SGT, GMT+8)">Asia / Singapore (SGT, GMT+8)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#6B7477] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="bg-[#F1EFE0] dark:bg-[#2A2B20] border border-[#DDD9BF] dark:border-[#424430] p-3.5 sm:p-4 rounded-xl">
                <p className="font-body text-xs sm:text-[12.5px] text-[#7A7550] dark:text-[#C5BE8A] leading-relaxed">
                  Kaizen OS uses your selected hours and timezone for calendar invitations, huddle suggestions, and availability signals. It does not expose private calendar detail.
                </p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4">
                  {taskHours?.completed
                    ? `Recorded · Saved ${taskHours.completedAt || '25 Aug 2026, 07:45'}`
                    : 'Not yet recorded'}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleSubTask('2-3')}
                  className={`px-3 py-1.5 rounded font-body text-xs transition-colors ${
                    taskHours?.completed
                      ? 'bg-[#BDC1C6] dark:bg-[#3C4449] text-white cursor-default'
                      : 'bg-[#556970] hover:bg-[#46575D] text-white cursor-pointer shadow-2xs font-medium'
                  }`}
                >
                  {taskHours?.completed ? 'Availability saved' : 'Save availability'}
                </button>
              </div>
            </div>

            {/* SECTION 4: CONFIRM YOUR KAIZEN HANDLE */}
            <div ref={handleRef} id="section-handle" className="space-y-3 pt-3 border-t border-stone-200 dark:border-stone-800/80">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B7477] dark:text-ink-4">
                  IDENTITY
                </span>
                {taskHandle?.completed ? (
                  <span className="bg-[#E6F4EA] dark:bg-[#1B3624] text-[#137333] dark:text-[#81C995] text-[10.5px] font-mono font-medium px-2 py-0.5 rounded border border-[#CEEAD6] dark:border-[#2B5938]">
                    Recorded
                  </span>
                ) : (
                  <span className="bg-[#F1F3F4] dark:bg-[#252C30] text-[#5F6368] dark:text-stone-400 text-[10.5px] font-mono px-2 py-0.5 rounded border border-[#DADCE0] dark:border-stone-700">
                    Pending
                  </span>
                )}
              </div>

              <h3 className="font-display text-2xl font-bold tracking-wide text-[#1F2426] dark:text-off-white">
                Confirm your Kaizen handle
              </h3>

              <div>
                <label className="block font-display text-sm font-semibold tracking-wide text-[#1F2426] dark:text-off-white mb-1.5">
                  Display name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-xl border border-stone-300/70 dark:border-stone-800 bg-white dark:bg-[#1A1F22] p-3.5 font-body text-sm text-[#1F2426] dark:text-off-white focus:outline-hidden shadow-2xs"
                />
              </div>

              <div>
                <label className="block font-display text-sm font-semibold tracking-wide text-[#1F2426] dark:text-off-white mb-1.5">
                  Kaizen handle
                </label>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  className="w-full rounded-xl border border-stone-300/70 dark:border-stone-800 bg-white dark:bg-[#1A1F22] p-3.5 font-mono text-sm text-[#1F2426] dark:text-off-white focus:outline-hidden shadow-2xs"
                />
                <p className="font-body text-xs text-[#6B7477] dark:text-ink-4 mt-1.5">
                  Used for mentions, notifications, and durable decision records.
                </p>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4">
                  {taskHandle?.completed
                    ? `Recorded · Saved ${taskHandle.completedAt || '25 Aug 2026, 07:45'}`
                    : 'Not yet recorded'}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleSubTask('2-4')}
                  className={`px-3 py-1.5 rounded font-body text-xs transition-colors ${
                    taskHandle?.completed
                      ? 'bg-[#BDC1C6] dark:bg-[#3C4449] text-white cursor-default'
                      : 'bg-[#556970] hover:bg-[#46575D] text-white cursor-pointer shadow-2xs font-medium'
                  }`}
                >
                  {taskHandle?.completed ? 'Handle saved' : 'Save handle'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className="px-6 sm:px-8 py-4 bg-[#F8F7F3] dark:bg-[#15191B] border-t border-stone-300/60 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div className="font-mono text-xs text-[#6B7477] dark:text-ink-4 order-2 sm:order-1 text-center sm:text-left">
            {completedCount} of 4 profile elements saved &middot; Saved 25 Aug 2026, 07:45
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto order-1 sm:order-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none border border-[#556970] dark:border-stone-400 text-[#1F2426] dark:text-off-white hover:bg-stone-200/40 dark:hover:bg-stone-800/40 px-6 py-2.5 rounded-xl font-body text-sm font-medium transition-colors cursor-pointer text-center"
            >
              Back to overview
            </button>

            <button
              type="button"
              onClick={onSaveAll}
              className="flex-1 sm:flex-none bg-[#556970] hover:bg-[#46575D] text-white px-6 py-2.5 rounded-xl font-body text-sm font-medium transition-colors shadow-xs cursor-pointer flex items-center justify-center font-medium"
            >
              Save all changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
