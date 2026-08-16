'use client';

import React, { useState, useEffect } from 'react';
import { useAuthUser } from './useAuthUser';
import { LoadingScreen } from './DashboardShell';
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react';

const mockSteps = [
  {
    id: 1,
    title: 'Calendar review',
    description: "Check today's meetings and ensure preparation is complete for each.",
    context: 'Today: 4 meetings, 2 blocks of focus time.',
    actionLabel: 'Reviewed'
  },
  {
    id: 2,
    title: 'Inbox zero',
    description: 'Process all unread notifications, emails, and direct messages.',
    context: '6 unread notifications, 2 pending captures.',
    actionLabel: 'Cleared'
  },
  {
    id: 3,
    title: 'Priority setting',
    description: 'Identify the top 3 most important tasks to accomplish today.',
    context: 'Current top priority: PAI-POL-001 sign-off.',
    actionLabel: 'Prioritized'
  },
  {
    id: 4,
    title: 'Team check-in',
    description: 'Review team status and identify any immediate blockers.',
    context: 'George and Mayah have no blockers. Precious waiting on review.',
    actionLabel: 'Checked'
  },
  {
    id: 5,
    title: 'Blockers flag',
    description: 'Escalate or flag any issues preventing progress.',
    context: 'Meridian Corp invoice overdue by 3 days.',
    actionLabel: 'Flagged'
  },
  {
    id: 6,
    title: 'Commitment lock',
    description: "Finalize today's plan and communicate availability.",
    context: 'Ready to start the day.',
    actionLabel: 'Locked'
  }
];

export function AdminRitualDashboard() {
  const user = useAuthUser('admin', 'view_rituals');
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [elapsedTime, setElapsedTime] = useState('0 minutes');

  useEffect(() => {
    setStartTime(Date.now());
  }, []);

  if (!user) return <LoadingScreen />;

  const handleStepComplete = (id: number) => {
    if (!completedSteps.includes(id)) {
      const newCompleted = [...completedSteps, id];
      setCompletedSteps(newCompleted);
      
      if (newCompleted.length === mockSteps.length) {
        // Complete ritual
        if (startTime) {
          const diff = Date.now() - startTime;
          const mins = Math.floor(diff / 60000);
          const secs = ((diff % 60000) / 1000).toFixed(0);
          setElapsedTime(`${mins} minutes ${secs} seconds`);
        } else {
          setElapsedTime('6 minutes 42 seconds'); // mock fallback
        }
        setIsSuccess(true);
      }
    }
  };

  if (isSuccess) {
    return (
      <div className="max-w-2xl mx-auto h-[calc(100vh-8rem)] flex flex-col justify-center">
        <div className="bg-fog/30 dark:bg-[#1A1F22]/50 border border-emerald-500/30 rounded-2xl p-12 text-center space-y-6">
          <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-emerald-500">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h1 className="text-3xl font-body font-semibold text-ink dark:text-off-white">Ritual complete</h1>
          <p className="text-sm font-mono text-ink-4">Your day is set. Commitments locked. Go build something great.</p>
          <div className="text-[10px] font-mono text-ink-3 dark:text-ink-4 uppercase tracking-widest pt-4">
            Completed in {elapsedTime}
          </div>
          <div className="pt-6">
            <button onClick={() => window.location.href='/dashboard/admin'} className="px-6 py-3 bg-[#556970] text-white rounded-lg font-mono text-xs uppercase tracking-wider font-semibold hover:bg-[#3E4F55] transition-colors">
              Return to Home
            </button>
          </div>
        </div>
        
        <div className="mt-8">
          <h3 className="text-[10px] font-mono uppercase tracking-widest text-ink-4 mb-4">Today's Commitments</h3>
          <div className="bg-white dark:bg-[#1A1F22] border border-stone/30 dark:border-stone/20 rounded-xl p-6">
            <ul className="space-y-3 font-body text-sm text-ink dark:text-off-white">
              <li className="flex items-center gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-dark shrink-0" />
                Ship PAI-POL-001 sign-off to Precious
              </li>
              <li className="flex items-center gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-dark shrink-0" />
                Resolve Meridian Corp invoice blocker
              </li>
              <li className="flex items-center gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-dark shrink-0" />
                NVIDIA NIM eval decision (proceed / defer)
              </li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  const progressPercentage = (completedSteps.length / mockSteps.length) * 100;
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="max-w-3xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="font-body text-3xl font-light text-ink dark:text-off-white flex items-center gap-2">
          {today} - {time}
        </h1>
        <h2 className="font-mono text-sm text-ink-3 dark:text-ink-4 uppercase tracking-widest mt-2 font-semibold">Morning Ritual</h2>
        <p className="text-ink-4 mt-2">Six steps to an intentional day. Take your time.</p>
      </div>

      <div className="mb-8 bg-stone/20 dark:bg-stone/10 h-2 rounded-full overflow-hidden flex items-center">
        <div 
          className="h-full bg-olive transition-all duration-500 ease-out" 
          style={{ width: `${progressPercentage}%` }}
        />
      </div>
      <div className="text-right text-[10px] font-mono text-ink-4 tracking-widest uppercase mb-8">
        {completedSteps.length} of {mockSteps.length}
      </div>

      <div className="space-y-4">
        {mockSteps.map((step, index) => {
          const isCompleted = completedSteps.includes(step.id);
          const isActive = !isCompleted && (index === 0 || completedSteps.includes(mockSteps[index - 1].id));
          const isDisabled = !isCompleted && !isActive;

          return (
            <div 
              key={step.id} 
              className={`flex items-start gap-4 p-5 rounded-xl border transition-all duration-300 ${
                isActive 
                  ? 'bg-white dark:bg-[#1A1F22] border-olive/50 shadow-md scale-[1.01]' 
                  : isCompleted 
                    ? 'bg-fog/30 dark:bg-[#1A1F22]/30 border-stone/20 opacity-60' 
                    : 'bg-white/50 dark:bg-[#1A1F22]/50 border-stone/20 opacity-40'
              }`}
            >
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-mono text-xs font-bold shrink-0 mt-0.5 ${
                isCompleted 
                  ? 'bg-olive border-olive text-white' 
                  : isActive
                    ? 'border-olive text-olive'
                    : 'border-stone text-ink-4'
              }`}>
                {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : step.id}
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className={`text-lg font-semibold mb-1 ${isActive ? 'text-ink dark:text-off-white' : 'text-ink-4'}`}>
                  {step.title}
                </h3>
                <p className="text-sm text-ink-4 mb-4">{step.description}</p>
                
                <div className="bg-stone/10 dark:bg-stone/5 p-3 rounded-lg border border-stone/20 text-xs text-ink-3 dark:text-ink-4 font-mono">
                  {step.context}
                </div>
              </div>

              <div className="shrink-0 flex flex-col justify-center self-stretch ml-4">
                <button
                  onClick={() => handleStepComplete(step.id)}
                  disabled={isDisabled || isCompleted}
                  className={`px-6 py-2.5 rounded-lg font-mono text-xs font-semibold uppercase tracking-wider flex items-center gap-2 transition-all ${
                    isCompleted
                      ? 'bg-transparent text-olive'
                      : isActive
                        ? 'bg-olive text-white hover:bg-olive-dark shadow-sm'
                        : 'bg-stone/20 text-ink-4 cursor-not-allowed'
                  }`}
                >
                  {isCompleted ? 'Done' : step.actionLabel}
                  {!isCompleted && <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
