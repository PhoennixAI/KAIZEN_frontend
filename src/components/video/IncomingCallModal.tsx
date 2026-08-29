'use client';

import React, { useEffect, useRef } from 'react';
import { useVideoStore } from '@/store/videoStore';
import { PhoneOff, Video, Mic, Volume2 } from 'lucide-react';
import { useSocket } from '@/hooks/useSocket';
import { useAuthUser } from '@/components/dashboards/useAuthUser';
import api from '@/lib/api';

export function IncomingCallModal() {
  const { incomingCall, setIncomingCall, setActiveCall } = useVideoStore();
  const user = useAuthUser();
  const socket = useSocket(user?.id);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const ringIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Web Audio Ringtone generator (reliable across all browsers without asset dependencies)
  useEffect(() => {
    if (!incomingCall) {
      if (ringIntervalRef.current) {
        clearInterval(ringIntervalRef.current);
        ringIntervalRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      return;
    }

    const playChime = () => {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!AudioContextClass) return;

        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          audioCtxRef.current = new AudioContextClass();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }

        const now = ctx.currentTime;
        
        // Tone 1: 523.25 Hz (C5)
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(523.25, now);
        gain1.gain.setValueAtTime(0, now);
        gain1.gain.linearRampToValueAtTime(0.18, now + 0.05);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.4);

        // Tone 2: 659.25 Hz (E5)
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(659.25, now + 0.15);
        gain2.gain.setValueAtTime(0, now + 0.15);
        gain2.gain.linearRampToValueAtTime(0.18, now + 0.2);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now + 0.15);
        osc2.stop(now + 0.55);

        // Tone 3: 783.99 Hz (G5)
        const osc3 = ctx.createOscillator();
        const gain3 = ctx.createGain();
        osc3.type = 'sine';
        osc3.frequency.setValueAtTime(783.99, now + 0.3);
        gain3.gain.setValueAtTime(0, now + 0.3);
        gain3.gain.linearRampToValueAtTime(0.22, now + 0.35);
        gain3.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
        osc3.connect(gain3);
        gain3.connect(ctx.destination);
        osc3.start(now + 0.3);
        osc3.stop(now + 0.9);
      } catch (err) {
        console.warn('Audio ringtone prevented by browser policy:', err);
      }
    };

    // Play initial chime and repeat every 2.4s
    playChime();
    ringIntervalRef.current = setInterval(playChime, 2400);

    return () => {
      if (ringIntervalRef.current) {
        clearInterval(ringIntervalRef.current);
        ringIntervalRef.current = null;
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [incomingCall]);

  if (!incomingCall) return null;

  const handleAccept = async (audioOnly: boolean = false) => {
    try {
      const participantName = user ? `${user.first_name} ${user.last_name}` : 'Team Member';
      const { data } = await api.post('/video/token', {
        roomName: incomingCall.roomId,
        participantName
      });
      
      setActiveCall({
        roomId: incomingCall.roomId,
        roomTitle: `Call with ${incomingCall.callerName}`,
        token: data.token,
        serverUrl: data.serverUrl || process.env.NEXT_PUBLIC_LIVEKIT_URL || '',
        isMinimized: false, 
        isAudioOnly: audioOnly,
        callType: incomingCall.callType
      });
      
      socket?.emit('call:accepted', { 
        roomId: incomingCall.roomId, 
        callerId: incomingCall.callerId,
        calleeName: participantName
      });
      setIncomingCall(null);
    } catch (error) {
      console.error('Failed to join call:', error);
    }
  };

  const handleDecline = () => {
    const calleeName = user ? `${user.first_name} ${user.last_name}` : 'User';
    socket?.emit('call:declined', { 
      roomId: incomingCall.roomId, 
      callerId: incomingCall.callerId, 
      calleeName,
      reason: 'declined' 
    });
    setIncomingCall(null);
  };

  return (
    <div className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-[340px] bg-[#161B1E] border border-stone/30 rounded-3xl p-6 shadow-2xl flex flex-col items-center animate-in zoom-in-95 duration-200 relative overflow-hidden">
        {/* Pulsing ring animation in background */}
        <div className="absolute top-12 w-32 h-32 rounded-full bg-emerald-500/10 animate-ping pointer-events-none" />
        
        {/* Caller Avatar */}
        <div className="w-22 h-22 rounded-full bg-[#20272B] border-2 border-emerald-500/40 flex items-center justify-center text-white text-2xl font-serif mb-4 shadow-xl relative overflow-hidden z-10">
          {incomingCall.callerAvatar ? (
            <img src={incomingCall.callerAvatar} alt={incomingCall.callerName} className="w-full h-full object-cover" />
          ) : (
            <span>{incomingCall.callerName.charAt(0).toUpperCase()}</span>
          )}
        </div>
        
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono uppercase tracking-wider mb-2">
          <Volume2 size={11} className="animate-pulse" />
          <span>Incoming {incomingCall.callType === 'channel' ? 'Huddle' : 'Video Call'}</span>
        </div>

        <h3 className="text-white text-lg font-medium text-center mb-1 truncate max-w-full">
          {incomingCall.callerName}
        </h3>
        <p className="text-ink-4 text-xs text-center mb-8">
          KAIZEN Team Member is calling you...
        </p>
        
        {/* Action Controls */}
        <div className="flex items-center justify-center gap-5 w-full">
          {/* Decline */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              onClick={handleDecline}
              className="w-14 h-14 bg-red-500/90 hover:bg-red-500 rounded-full flex items-center justify-center text-white transition-transform hover:scale-105 shadow-lg shadow-red-500/20 cursor-pointer"
              title="Decline Call"
            >
              <PhoneOff size={22} />
            </button>
            <span className="text-[10px] font-mono text-ink-4">Decline</span>
          </div>

          {/* Accept Audio Only */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              onClick={() => handleAccept(true)}
              className="w-12 h-12 bg-stone/30 hover:bg-stone/40 border border-stone/30 rounded-full flex items-center justify-center text-white transition-transform hover:scale-105 shadow-md cursor-pointer"
              title="Accept Audio Only"
            >
              <Mic size={18} />
            </button>
            <span className="text-[10px] font-mono text-ink-4">Audio</span>
          </div>

          {/* Accept Video */}
          <div className="flex flex-col items-center gap-1.5">
            <button
              onClick={() => handleAccept(false)}
              className="w-14 h-14 bg-emerald-500 hover:bg-emerald-400 rounded-full flex items-center justify-center text-white transition-transform hover:scale-105 shadow-lg shadow-emerald-500/25 cursor-pointer"
              title="Accept Video Call"
            >
              <Video size={24} />
            </button>
            <span className="text-[10px] font-mono text-emerald-400 font-medium">Accept</span>
          </div>
        </div>
      </div>
    </div>
  );
}
