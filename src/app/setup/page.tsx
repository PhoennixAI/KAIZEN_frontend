'use client';

import { useState, useEffect } from 'react';
import { Layers, Check } from 'lucide-react';
import api from '@/lib/api';
import ProfileStep from '@/components/setup/ProfileStep';
import WorkspaceStep from '@/components/setup/WorkspaceStep';
import DayStep from '@/components/setup/DayStep';
import NotificationsStep from '@/components/setup/NotificationsStep';
import ConnectStep from '@/components/setup/ConnectStep';
import { useRouter } from 'next/navigation';
import { ThemeToggle } from '@/components/ThemeToggle';

const STEPS = [
  { id: 1, title: 'Profile' },
  { id: 2, title: 'Workspace' },
  { id: 3, title: 'Your day' },
  { id: 4, title: 'Notifications' },
  { id: 5, title: 'Connect' }
];

export default function SetupPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('kaizen_access_token') : null;
    if (!token) {
      router.push('/login?redirect=/setup');
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await api.get('/onboarding/me');
        if (res.data?.success) {
          setProfile(res.data.data);
        }
      } catch (err: any) {
        if (err.response?.status === 401) {
          router.push('/login?redirect=/setup');
          return;
        }
        console.error('Failed to fetch onboarding profile:', err);
      }
    };
    fetchProfile();
  }, [router]);

  const handleNext = () => {
    if (currentStep < 5) setCurrentStep(c => c + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(c => c - 1);
  };

  const handleFinish = () => {
    // Navigate to dashboard
    router.push('/dashboard');
  };

  const getFooterText = () => {
    if (currentStep === 1) return 'SYSTEM ACTIVE • KAIZEN OS v1.0';
    if (currentStep === 5) return 'ALMOST THERE';
    return `STEP ${currentStep} OF 5`;
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen lg:h-screen w-full lg:overflow-hidden bg-off-white dark:bg-[#15191B] text-ink dark:text-off-white font-body transition-colors duration-300">
      {/* Sidebar / Top Banner on Mobile */}
      <div className="w-full lg:w-[300px] xl:w-[320px] lg:min-h-screen bg-slate-dark text-white flex flex-col p-6 sm:p-8 shrink-0 transition-all duration-300 relative z-10">
        <div className="flex items-center justify-between lg:justify-start gap-2 mb-6 lg:mb-20">
          <div className="flex items-center gap-2">
            <Layers size={20} className="text-slate-light" />
            <span className="font-mono text-[11px] tracking-[0.15em] font-medium uppercase">Kaizen <span className="text-olive">OS</span></span>
          </div>
          <div className="lg:hidden">
            <span className="text-[10px] text-white/50 font-mono uppercase">Step {currentStep} of 5</span>
          </div>
        </div>

        <nav className="flex-1 flex flex-col justify-center">
          <ul className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible gap-4 lg:gap-0 lg:space-y-6 pb-2 lg:pb-0 no-scrollbar">
            {STEPS.map((step) => {
              const isPast = step.id < currentStep;
              const isActive = step.id === currentStep;
              const isFuture = step.id > currentStep;

              return (
                <li key={step.id} className="flex items-center gap-3 sm:gap-4 shrink-0">
                  <div 
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono shrink-0 transition-colors
                      ${isActive ? 'bg-olive text-white shadow-xs' : ''}
                      ${isPast ? 'bg-olive/80 text-white' : ''}
                      ${isFuture ? 'border border-white/20 text-white/30' : ''}
                    `}
                  >
                    {isPast ? <Check size={14} /> : step.id}
                  </div>
                  <span 
                    className={`text-xs sm:text-sm tracking-wide whitespace-nowrap transition-colors
                      ${isActive ? 'text-white font-medium' : ''}
                      ${isPast ? 'text-white/70' : ''}
                      ${isFuture ? 'text-white/30' : ''}
                    `}
                  >
                    {step.title}
                  </span>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden lg:block mt-auto pt-8">
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${currentStep === 1 ? 'bg-olive' : 'bg-slate-light/50'}`}></div>
            <span className="text-[10px] text-white/30 font-mono tracking-wider uppercase">
              {getFooterText()}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 lg:overflow-y-auto relative min-h-[calc(100vh-180px)] lg:min-h-0">
        {/* Theme toggle — top right */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10">
          <ThemeToggle />
        </div>
        <div className="w-full px-6 sm:px-10 md:px-12 lg:px-16 py-10 sm:py-14 lg:py-16 max-w-5xl">
          <div className="mb-6 sm:mb-8">
            <h4 className="font-mono text-[10px] text-slate uppercase tracking-[0.1em] mb-3">
              Step {currentStep} of 5
            </h4>
          </div>

          <div className="min-h-[400px]">
            {currentStep === 1 && <ProfileStep onNext={handleNext} />}
            {currentStep === 2 && <WorkspaceStep onNext={handleNext} onBack={handleBack} info={profile?.workspace_info} profileWorkingHours={profile?.working_hours} />}
            {currentStep === 3 && <DayStep onNext={handleNext} onBack={handleBack} info={profile?.your_day_info} />}
            {currentStep === 4 && <NotificationsStep onNext={handleNext} onBack={handleBack} info={profile?.notifications_info} />}
            {currentStep === 5 && <ConnectStep onNext={handleFinish} onBack={handleBack} info={profile?.connect_info} />}
          </div>
        </div>
      </div>
    </div>
  );
}
