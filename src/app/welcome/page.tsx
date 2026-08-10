'use client';

import { Layers } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import api from '@/lib/api';

interface OnboardingProfile {
  video_link?: string;
  handbook_link?: string;
  meet_team_link?: string;
  it_support_email?: string;
}

export default function WelcomePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<OnboardingProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('kaizen_access_token');
    if (!token) {
      router.push('/login');
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await api.get('/onboarding/me');
        if (res.data?.success) {
          setProfile(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch onboarding profile:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-off-white font-body">
        <div className="font-mono text-sm text-ink-4 tracking-widest uppercase">Loading System...</div>
      </div>
    );
  }

  const defaultVideoLink = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  const defaultHandbook = 'https://handbook.example.com';
  const defaultTeam = 'https://team.example.com';
  const defaultItEmail = 'it-support@example.com';

  const videoUrl = profile?.video_link || defaultVideoLink;
  const handbookUrl = profile?.handbook_link || defaultHandbook;
  const meetTeamUrl = profile?.meet_team_link || defaultTeam;
  const itEmail = profile?.it_support_email || defaultItEmail;

  return (
    <div className="flex h-screen w-full font-body bg-off-white overflow-hidden">
      {/* Sidebar */}
      <div className="w-[320px] bg-off-white border-r border-slate/10 flex flex-col shrink-0">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <span className="font-mono text-xs tracking-[0.08em] uppercase text-ink">Inbox</span>
            <span className="font-mono text-xs text-ink-4">1</span>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-slate/5 cursor-pointer">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-olive"></div>
                <h3 className="text-sm font-medium text-ink">Welcome to KAIZEN OS</h3>
              </div>
              <span className="text-[11px] text-ink-4 font-mono">Just now</span>
            </div>
            <p className="text-sm text-slate pl-4 leading-relaxed">
              Watch a short intro and get your workspace ready
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 bg-[#EAE8E2] overflow-y-auto relative flex flex-col justify-center">
        <div className="w-full max-w-[800px] px-12 sm:px-16 lg:px-24 py-16 flex flex-col items-start">
          {/* Header Icon */}
          <div className="w-12 h-12 bg-slate-dark rounded-xl flex items-center justify-center mb-5 mt-7 shrink-0">
            <Layers className="text-white" size={24} />
          </div>

          {/* Title and Description */}
          <h1 className="text-4xl text-ink font-light mb-4">Welcome to KAIZEN OS</h1>
          <p className="text-md text-slate-light mb-12 max-w-[600px]">
            Your account is active. Watch a short intro to see how Kairos, your team, and your work all live in one place — then we'll get your workspace set up.
          </p>

          {/* Video Player */}
          <div className="w-full bg-[#2A3135] rounded-xl mb-12 relative shadow-lg overflow-hidden" style={{ height: '262px' }}>
            <iframe 
              src={videoUrl.includes('watch?v=') ? videoUrl.replace('watch?v=', 'embed/') : videoUrl}
              title="Welcome Video"
              className="absolute inset-0 w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          {/* Links Section */}
          <div className="w-full max-w-[500px] mb-12">
            <h4 className="font-mono text-[10px] uppercase tracking-[0.08em] text-slate mb-4 ">While you're here</h4>
            <div className="space-y-2">
              <a href={handbookUrl} target="_blank" rel="noopener noreferrer" className="w-full flex items-center justify-between rounded-lg hover:bg-slate/5 text-slate-dark transition-colors group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 flex items-center justify-center border border-slate/30 rounded">
                    <span className="text-xs">📄</span>
                  </div>
                  <span className="text-[12px]">Employee handbook</span>
                </div>
              </a>
              <hr className="border-slate-light/30 w-full" />
              <a href={meetTeamUrl} target="_blank" rel="noopener noreferrer" className="w-full flex items-center justify-between rounded-lg hover:bg-slate/5 text-slate-dark transition-colors group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 flex items-center justify-center border border-slate/30 rounded">
                    <span className="text-xs">👥</span>
                  </div>
                  <span className="text-[12px]">Meet the team</span>
                </div>
               </a>
              <hr className="border-slate-light/30 w-full" />
              <a href={`mailto:${itEmail}`} className="w-full flex items-center justify-between rounded-lg hover:bg-slate/5 text-slate-dark transition-colors group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 flex items-center justify-center border border-slate/30 rounded">
                    <span className="text-xs">💻</span>
                  </div>
                  <span className="text-[12px]">IT support</span>
                </div>
              </a>
              <hr className="border-slate-light/30 w-full" />  
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-6 justify-center w-full pb-8">
            <button 
              onClick={() => router.push('/setup')}
              className="bg-olive hover:bg-olive-dark text-white rounded-full px-8 py-3 font-mono text-sm tracking-[0.08em] transition-colors flex items-center gap-2 uppercase"
            >
              Set up my workspace <span>→</span>
            </button>
            <button 
              onClick={() => router.push('/setup')}
              className="text-slate hover:text-slate-dark font-body text-base italic transition-colors"
            >
              Skip intro
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
