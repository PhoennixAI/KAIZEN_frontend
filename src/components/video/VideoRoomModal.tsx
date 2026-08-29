'use client';

import React, { useState } from 'react';
import {
  LiveKitRoom,
  VideoConference,
  RoomAudioRenderer,
} from '@livekit/components-react';
import '@livekit/components-styles';
import { useVideoStore } from '@/store/videoStore';
import { useAuthUser } from '../dashboards/useAuthUser';
import { useSocket } from '@/hooks/useSocket';
import { PhoneOff, Minimize2, X, AlertTriangle, ExternalLink, Copy, Check, RefreshCw } from 'lucide-react';

import { DisconnectReason } from 'livekit-client';

export function VideoRoomModal() {
  const { activeCall, setMinimized, setActiveCall } = useVideoStore();
  const user = useAuthUser();
  const socket = useSocket(user?.id);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [key, setKey] = useState(0);

  if (!activeCall || activeCall.isMinimized) {
    return null;
  }

  const handleEndMeeting = (terminateAll: boolean = false) => {
    if (activeCall) {
      const channelMatch = activeCall.roomId.match(/^channel_(.+)$/);
      const channelId = channelMatch ? channelMatch[1] : null;

      if (terminateAll) {
        if (channelId) {
          socket?.emit('channel:huddle:end', { channelId, roomId: activeCall.roomId });
        }
        socket?.emit('call:end', { roomId: activeCall.roomId });
      } else {
        if (channelId && user?.id) {
          socket?.emit('channel:huddle:leave', { channelId, userId: user.id });
        }
      }
    }
    setActiveCall(null);
    setConnectionError(null);
  };

  const handleRoomDisconnected = (reason?: DisconnectReason) => {
    if (reason === DisconnectReason.CLIENT_INITIATED) {
      handleEndMeeting(false);
    }
  };

  const handleRetry = () => {
    setConnectionError(null);
    setKey((prev) => prev + 1);
  };

  const serverUrl = activeCall.serverUrl?.trim();
  const isPlaceholderUrl = !serverUrl || serverUrl.includes('your-livekit-url') || !serverUrl.startsWith('ws');

  const copyConfigSnippet = () => {
    const snippet = `# Backend .env:\nLIVEKIT_URL=wss://<project-subdomain>.livekit.cloud\nLIVEKIT_API_KEY=APxxxxxxxxx\nLIVEKIT_API_SECRET=xxxxxxxxxxxxxxxx\n\n# Frontend .env.local:\nNEXT_PUBLIC_LIVEKIT_URL=wss://<project-subdomain>.livekit.cloud`;
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-ink/95 flex flex-col backdrop-blur-md animate-in fade-in duration-200">
      {/* Header */}
      <div className="h-14 flex items-center justify-between px-6 bg-[#161B1E] border-b border-stone/20">
        <div className="flex items-center gap-3">
          <div className={`w-2.5 h-2.5 rounded-full ${connectionError || isPlaceholderUrl ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'}`} />
          <h2 className="text-off-white font-medium text-sm">
            {activeCall.roomTitle || 'Video Conference'}
          </h2>
          <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-stone/20 text-ink-4">
            Room: {activeCall.roomId}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {!isPlaceholderUrl && !connectionError && (
            <button
              onClick={() => setMinimized(true)}
              className="p-2 text-ink-4 hover:text-off-white hover:bg-stone/20 rounded-lg transition-colors cursor-pointer"
              title="Minimize to PiP"
            >
              <Minimize2 size={18} />
            </button>
          )}
          <button
            onClick={() => handleEndMeeting(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500 text-red-300 hover:text-white font-mono text-xs font-semibold transition-all cursor-pointer shadow-xs"
            title="End meeting for everyone"
          >
            <PhoneOff size={14} />
            <span>End Meeting</span>
          </button>
          <button
            onClick={() => handleEndMeeting(false)}
            className="p-2 text-ink-4 hover:text-red-400 hover:bg-stone/20 rounded-lg transition-colors cursor-pointer"
            title="Leave Meeting"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 w-full relative flex items-center justify-center p-6 livekit-custom-theme">
        {isPlaceholderUrl ? (
          /* LiveKit Configuration Required State */
          <div className="max-w-lg w-full bg-[#1C2226] border border-stone/30 rounded-2xl p-6 shadow-2xl text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-4">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-lg font-medium text-off-white mb-2">LiveKit Server Configuration Required</h3>
            <p className="text-xs text-ink-4 mb-5 leading-relaxed">
              Video and audio conferences in KAIZEN use LiveKit WebRTC. To start a live session, connect a free LiveKit Cloud sandbox or a self-hosted instance.
            </p>

            <div className="w-full bg-[#14181B] border border-stone/20 rounded-xl p-4 text-left mb-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-ink-3">
                <span>Setup Guide:</span>
                <a
                  href="https://cloud.livekit.io"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-olive hover:underline inline-flex items-center gap-1 text-[11px]"
                >
                  Get free keys <ExternalLink size={12} />
                </a>
              </div>
              <ol className="text-xs text-ink-4 space-y-1.5 list-decimal list-inside font-mono">
                <li>Create a free account at <span className="text-off-white">cloud.livekit.io</span></li>
                <li>Copy your <span className="text-off-white">WebSocket URL</span>, <span className="text-off-white">API Key</span>, &amp; <span className="text-off-white">API Secret</span></li>
                <li>Add them to <span className="text-off-white">KAIZEN_backend/.env</span> &amp; <span className="text-off-white">KAIZEN_frontend/.env.local</span></li>
              </ol>
            </div>

            <div className="flex items-center gap-3 w-full">
              <button
                onClick={copyConfigSnippet}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-stone/20 hover:bg-stone/30 text-off-white rounded-xl text-xs font-mono transition-colors border border-stone/20"
              >
                {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                {copied ? 'Copied to Clipboard' : 'Copy .env snippet'}
              </button>
              <button
                onClick={() => handleEndMeeting(false)}
                className="py-2.5 px-5 bg-olive hover:bg-olive-dark text-white rounded-xl text-xs font-medium transition-colors"
              >
                Done / Close
              </button>
            </div>
          </div>
        ) : connectionError ? (
          /* Connection Failed State */
          <div className="max-w-md w-full bg-[#1C2226] border border-red-500/30 rounded-2xl p-6 shadow-2xl text-center flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mb-4">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-lg font-medium text-off-white mb-2">Connection Failed</h3>
            <p className="text-xs text-ink-4 mb-2">
              Could not establish WebRTC connection with the LiveKit server at:
            </p>
            <code className="text-xs font-mono text-red-300 bg-red-950/40 px-2 py-1 rounded border border-red-900/50 mb-4 block break-all">
              {serverUrl}
            </code>
            <p className="text-[11px] text-ink-4 mb-6">
              {connectionError}
            </p>
            <div className="flex items-center gap-3 w-full">
              <button
                onClick={handleRetry}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-stone/20 hover:bg-stone/30 text-off-white rounded-xl text-xs font-medium transition-colors border border-stone/20"
              >
                <RefreshCw size={14} /> Retry Connection
              </button>
              <button
                onClick={() => handleEndMeeting(true)}
                className="py-2.5 px-5 bg-red-500/80 hover:bg-red-500 text-white rounded-xl text-xs font-medium transition-colors cursor-pointer"
              >
                End Call
              </button>
            </div>
          </div>
        ) : (
          /* Active LiveKit Conference */
          <div className="w-full h-full">
            <LiveKitRoom
              key={key}
              video={!activeCall.isAudioOnly}
              audio={true}
              token={activeCall.token}
              serverUrl={serverUrl}
              onDisconnected={handleRoomDisconnected}
              onError={(err) => {
                console.error('LiveKit connection error:', err);
                setConnectionError(err?.message || 'WebSocket connection failed');
              }}
              data-lk-theme="default"
              style={{ height: '100%' }}
            >
              <VideoConference />
              <RoomAudioRenderer />
            </LiveKitRoom>
          </div>
        )}
      </div>

      <style jsx global>{`
        .livekit-custom-theme {
          --lk-bg: transparent;
          --lk-control-bg: rgba(255, 255, 255, 0.1);
          --lk-control-bg-hover: rgba(255, 255, 255, 0.15);
          --lk-control-fg: white;
          --lk-border-color: rgba(255, 255, 255, 0.1);
          --lk-danger-bg: #ef4444;
          --lk-danger-bg-hover: #dc2626;
        }
      `}</style>
    </div>
  );
}

