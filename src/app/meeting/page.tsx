'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  LiveKitRoom, 
  VideoConference, 
  RoomAudioRenderer 
} from '@livekit/components-react';
import '@livekit/components-styles';
import { Video, Mic, MicOff, VideoOff, Copy, Check, ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import api from '@/lib/api';
import { toast } from '@/lib/toast';

function MeetingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const roomParam = searchParams.get('room') || '';
  const titleParam = searchParams.get('title') || roomParam || 'KAIZEN Meeting';

  const [roomId, setRoomId] = useState(roomParam);
  const [participantName, setParticipantName] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const [serverUrl, setServerUrl] = useState<string>(process.env.NEXT_PUBLIC_LIVEKIT_URL || '');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isJoined, setIsJoined] = useState(false);

  // Pre-fill name from auth user if available
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('kaizen_user');
      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          if (parsed.first_name) {
            setParticipantName(`${parsed.first_name} ${parsed.last_name || ''}`.trim());
          }
        } catch (_) {}
      }
    }
  }, []);

  const handleJoin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!roomId.trim() || !participantName.trim()) {
      toast.error('Missing Info', 'Please enter your name and room ID.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/video/token', {
        roomName: roomId.trim(),
        participantName: participantName.trim()
      });

      setToken(data.token);
      if (data.serverUrl) setServerUrl(data.serverUrl);
      setIsJoined(true);
      toast.success('Connected', `Joined room: ${roomId}`);
    } catch (err: any) {
      console.error('Failed to get token:', err);
      toast.error('Connection Failed', err.response?.data?.message || 'Unable to join meeting.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const url = `${window.location.origin}/meeting?room=${encodeURIComponent(roomId)}`;
      navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Link Copied', 'Meeting link copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isJoined && token && serverUrl) {
    return (
      <div className="h-screen w-screen bg-[#111416] flex flex-col overflow-hidden">
        {/* Top Meeting Bar */}
        <div className="h-12 bg-[#161B1E] border-b border-stone/20 px-4 flex items-center justify-between text-white shrink-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsJoined(false)}
              className="p-1.5 rounded-lg hover:bg-stone/20 text-ink-4 hover:text-white transition-colors cursor-pointer"
              title="Leave Room"
            >
              <ArrowLeft size={16} />
            </button>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider">{titleParam}</span>
              <span className="font-mono text-[10px] text-ink-4">({roomId})</span>
            </div>
          </div>

          <button
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 px-3 py-1 bg-stone/20 hover:bg-stone/30 border border-stone/30 rounded-lg text-xs font-mono transition-colors cursor-pointer"
          >
            {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
            <span>{copied ? 'Copied' : 'Copy Link'}</span>
          </button>
        </div>

        {/* LiveKit Video Room */}
        <div className="flex-1 w-full h-full relative">
          <LiveKitRoom
            video={true}
            audio={true}
            token={token}
            serverUrl={serverUrl}
            onDisconnected={() => {
              setIsJoined(false);
              setToken(null);
            }}
            data-lk-theme="default"
            style={{ height: '100%' }}
          >
            <VideoConference />
            <RoomAudioRenderer />
          </LiveKitRoom>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F1214] text-white flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#161B1E] border border-stone/30 rounded-2xl p-6 shadow-2xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
            <Video size={24} />
          </div>
          <h1 className="font-serif text-2xl font-medium tracking-tight">KAIZEN Video Meeting</h1>
          <p className="font-mono text-xs text-ink-4">
            {roomId ? `Joining room: ${roomId}` : 'Enter room details to join'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleJoin} className="space-y-4 font-mono text-xs">
          <div>
            <label className="block text-ink-4 uppercase tracking-wider mb-1.5 font-semibold text-[10px]">
              Your Display Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Precious Onwukwe"
              value={participantName}
              onChange={(e) => setParticipantName(e.target.value)}
              className="w-full bg-[#20272B] border border-stone/40 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-ink-4 uppercase tracking-wider mb-1.5 font-semibold text-[10px]">
              Meeting Room ID
            </label>
            <input
              type="text"
              required
              placeholder="e.g. room_1724918239"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              className="w-full bg-[#20272B] border border-stone/40 rounded-xl px-3.5 py-2.5 text-white outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !roomId.trim() || !participantName.trim()}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl font-mono text-xs font-semibold uppercase tracking-wider transition-colors shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Video size={16} />}
            <span>{loading ? 'Connecting...' : 'Join Meeting Now'}</span>
          </button>
        </form>

        {/* Footer / Actions */}
        <div className="pt-2 border-t border-stone/20 flex items-center justify-between font-mono text-[11px] text-ink-4">
          <button
            type="button"
            onClick={() => router.push('/dashboard/admin')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            ← Back to Dashboard
          </button>

          {roomId && (
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex items-center gap-1 hover:text-emerald-400 transition-colors cursor-pointer"
            >
              {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
              <span>{copied ? 'Copied Link' : 'Copy Room Link'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MeetingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#0F1214] text-white flex items-center justify-center font-mono text-xs">
        <Loader2 size={20} className="animate-spin text-emerald-400 mr-2" />
        <span>Loading meeting room...</span>
      </div>
    }>
      <MeetingContent />
    </Suspense>
  );
}
