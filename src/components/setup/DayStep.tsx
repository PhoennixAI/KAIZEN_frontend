import React, { useState } from 'react';

interface DayStepProps {
  onNext: () => void;
  onBack: () => void;
  info?: any;
}

// Simple toggle component for this step
const Toggle = ({ isOn, onToggle }: { isOn: boolean; onToggle: () => void }) => (
  <button 
    onClick={onToggle}
    className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out flex ${isOn ? 'bg-olive' : 'bg-slate/20'}`}
  >
    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${isOn ? 'translate-x-6' : 'translate-x-0'}`}></div>
  </button>
);

export default function DayStep({ onNext, onBack, info }: DayStepProps) {
  const [workReminder, setWorkReminder] = useState(true);
  const [standupReminder, setStandupReminder] = useState(true);
  const [focusMode, setFocusMode] = useState(true);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full">
      <h1 className="text-3xl sm:text-4xl font-light mb-2">Your day</h1>
      <p className="text-slate-light text-base sm:text-lg mb-8 max-w-[550px] leading-relaxed">
        Kairos runs your morning brief automatically. Set reminders and focus patterns to match how you work.
      </p>

      {info?.text && (
        <div className="bg-olive/10 border border-olive/20 rounded-lg p-4 mb-8 text-sm text-ink-2 leading-relaxed">
          {info.text}
        </div>
      )}

      <div className="space-y-0 divide-y divide-slate/10 mb-8 border-t border-b border-slate/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5 sm:py-6">
          <div>
            <h4 className="font-medium mb-1">Kairos morning brief</h4>
            <p className="text-[11px] font-mono text-slate/60 uppercase tracking-widest">Runs automatically every working day — no trigger needed</p>
          </div>
          <span className="font-mono text-olive font-medium tracking-wider text-left sm:text-right">07:00 am</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5 sm:py-6">
          <div>
            <h4 className="font-medium mb-1">Work start reminder</h4>
            <p className="text-[11px] font-mono text-slate/60 uppercase tracking-widest">A quiet nudge before your day begins</p>
          </div>
          <div className="flex items-center gap-4 self-end sm:self-auto">
            <input type="text" className="input-field w-24 text-center shadow-xs bg-white dark:bg-[#1C2124] h-9" defaultValue="09:00" />
            <Toggle isOn={workReminder} onToggle={() => setWorkReminder(!workReminder)} />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5 sm:py-6">
          <div>
            <h4 className="font-medium mb-1">Daily standup reminder</h4>
            <p className="text-[11px] font-mono text-slate/60 uppercase tracking-widest">Notifies you 5 minutes before</p>
          </div>
          <div className="flex items-center gap-4 self-end sm:self-auto">
            <input type="text" className="input-field w-24 text-center shadow-xs bg-white dark:bg-[#1C2124] h-9" defaultValue="10:00" />
            <Toggle isOn={standupReminder} onToggle={() => setStandupReminder(!standupReminder)} />
          </div>
        </div>

        <div className="flex items-start sm:items-center justify-between gap-4 py-5 sm:py-6">
          <div className="min-w-0">
            <h4 className="font-medium mb-1">Focus mode</h4>
            <p className="text-[11px] font-mono text-slate/60 uppercase tracking-widest">3-hour protected blocks — messages held, not lost</p>
          </div>
          <Toggle isOn={focusMode} onToggle={() => setFocusMode(!focusMode)} />
        </div>
      </div>

      <div className="bg-[#EAE8E2]/40 dark:bg-[#1C2124] rounded-xl p-5 sm:p-6 mb-10 border border-slate/5 dark:border-slate/10">
        <h5 className="font-mono text-[10px] uppercase tracking-widest text-slate mb-4">Kairos covers every morning</h5>
        <ul className="space-y-3">
          {['Unprocessed inbox items', "Today's top 3 priorities", 'Pipeline and project status', 'Team updates and flags'].map((item, i) => (
            <li key={i} className="flex items-center gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-olive shrink-0"></div>
              <span className="text-sm text-slate-dark dark:text-slate-light">{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:gap-4 border-t border-slate/10 pt-6 mt-10">
        <button 
          onClick={onNext}
          className="btn-primary px-8 w-full sm:w-auto justify-center"
        >
          Continue <span>→</span>
        </button>
        <button 
          onClick={onBack}
          className="h-10 px-6 rounded-full border border-slate/20 text-slate dark:text-slate-light text-xs font-mono tracking-widest uppercase hover:bg-white dark:hover:bg-ink-2 hover:border-slate/40 transition-all shadow-xs bg-[#F7F6F2] dark:bg-ink-2 w-full sm:w-auto justify-center flex items-center"
        >
          Back
        </button>
      </div>
    </div>
  );
}
