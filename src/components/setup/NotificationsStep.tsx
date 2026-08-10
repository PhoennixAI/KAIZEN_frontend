import React, { useState } from 'react';

interface NotificationsStepProps {
  onNext: () => void;
  onBack: () => void;
  info?: any;
}

const Toggle = ({ isOn, onToggle, disabled = false }: { isOn: boolean; onToggle?: () => void; disabled?: boolean }) => (
  <button 
    onClick={disabled ? undefined : onToggle}
    disabled={disabled}
    className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out flex ${
      disabled 
        ? 'bg-olive/50 cursor-not-allowed opacity-70' 
        : isOn 
          ? 'bg-olive cursor-pointer' 
          : 'bg-slate/20 cursor-pointer'
    }`}
  >
    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${isOn ? 'translate-x-6' : 'translate-x-0'}`}></div>
  </button>
);

export default function NotificationsStep({ onNext, onBack, info }: NotificationsStepProps) {
  const [prefs, setPrefs] = useState({
    direct: true,
    tasks: true,
    deadlines: true,
    agents: true,
    marketing: false,
    product: false,
    system: false
  });

  const toggle = (key: keyof typeof prefs) => {
    setPrefs(p => ({ ...p, [key]: !p[key] }));
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full">
      <h1 className="text-3xl sm:text-4xl font-light mb-2">Notifications</h1>
      <p className="text-slate-light text-base sm:text-lg mb-6 max-w-[550px] leading-relaxed">
        We've set sensible defaults. Adjust any time in Settings → Notifications.
      </p>

      {info?.text && (
        <div className="bg-olive/10 border border-olive/20 rounded-lg p-4 mb-8 text-sm text-ink-2 leading-relaxed">
          {info.text}
        </div>
      )}

      <div className="mb-9">
        <h4 className="font-mono text-[10px] uppercase tracking-widest text-slate dark:text-slate-light mb-3">Default On (Required)</h4>
        <div className="space-y-0 divide-y divide-slate/10 border-t border-b border-slate/10">
          <div className="flex items-center justify-between gap-4 py-3.5 sm:py-4">
            <h4 className="font-medium text-[14px] sm:text-[15px]">Direct messages</h4>
            <Toggle isOn={prefs.direct} disabled={true} />
          </div>
          <div className="flex items-center justify-between gap-4 py-3.5 sm:py-4">
            <h4 className="font-medium text-[14px] sm:text-[15px]">Task assignments</h4>
            <Toggle isOn={prefs.tasks} disabled={true} />
          </div>
          <div className="flex items-center justify-between gap-4 py-3.5 sm:py-4">
            <h4 className="font-medium text-[14px] sm:text-[15px]">Deadline reminders</h4>
            <Toggle isOn={prefs.deadlines} disabled={true} />
          </div>
          <div className="flex items-start sm:items-center justify-between gap-4 py-3.5 sm:py-4">
            <div className="min-w-0">
              <h4 className="font-medium text-[14px] sm:text-[15px] mb-1">Agent completions</h4>
              <p className="text-[11px] font-mono text-slate/70 dark:text-slate-light uppercase tracking-widest">When Kairos, Scout, or Scribe finish a task</p>
            </div>
            <Toggle isOn={prefs.agents} disabled={true} />
          </div>
        </div>
      </div>

      <div className="mb-9">
        <h4 className="font-mono text-[10px] uppercase tracking-widest text-slate dark:text-slate-light mb-3">Default Off</h4>
        <div className="space-y-0 divide-y divide-slate/10 border-t border-b border-slate/10">
          <div className="flex items-center justify-between gap-4 py-3.5 sm:py-4">
            <h4 className="font-medium text-[14px] sm:text-[15px]">Marketing updates</h4>
            <Toggle isOn={prefs.marketing} onToggle={() => toggle('marketing')} />
          </div>
          <div className="flex items-center justify-between gap-4 py-3.5 sm:py-4">
            <h4 className="font-medium text-[14px] sm:text-[15px]">Product announcements</h4>
            <Toggle isOn={prefs.product} onToggle={() => toggle('product')} />
          </div>
          <div className="flex items-center justify-between gap-4 py-3.5 sm:py-4">
            <h4 className="font-medium text-[14px] sm:text-[15px]">Non-urgent system alerts</h4>
            <Toggle isOn={prefs.system} onToggle={() => toggle('system')} />
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5 sm:py-6 border-b border-slate/10 mb-8">
        <h4 className="font-mono text-[10px] uppercase tracking-widest text-slate dark:text-slate-light">Quiet Hours</h4>
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="bg-slate/10 dark:bg-ink-2 px-4 py-1.5 rounded text-sm font-mono tracking-wider text-slate-dark dark:text-slate-light">
            20:00 — 08:00
          </div>
          <span className="text-[11px] font-mono text-slate/70 dark:text-slate-light uppercase tracking-widest">Editable in Settings</span>
        </div>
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
