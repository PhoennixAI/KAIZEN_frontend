'use client';

import React from 'react';
import { useVideoStore } from '@/store/videoStore';
import { Maximize2, PhoneOff, Mic, MicOff, Video, VideoOff, Users } from 'lucide-react';
import {
  LiveKitRoom,
  RoomAudioRenderer,
  ParticipantTile,
  useTracks,
  useLocalParticipant,
} from '@livekit/components-react';
import '@livekit/components-styles';
import { Track } from 'livekit-client';

function FloatingTrackView({ isAudioOnly }: { isAudioOnly: boolean }) {
  const tracks = useTracks([
    { source: Track.Source.Camera, withPlaceholder: true },
    { source: Track.Source.ScreenShare, withPlaceholder: false },
  ]);
  const { localParticipant } = useLocalParticipant();

  const primaryTrack = tracks[0];

  return (
    <div className="w-full h-full relative bg-[#121517] overflow-hidden flex items-center justify-center">
      {primaryTrack ? (
        <div className="w-full h-full relative group">
          <ParticipantTile trackRef={primaryTrack} className="w-full h-full object-cover" />
          
          {tracks.length > 1 && (
            <div className="absolute top-2 left-2 bg-ink/80 backdrop-blur-xs text-white text-[10px] font-mono px-2 py-0.5 rounded-full border border-white/10 flex items-center gap-1 shadow-xs">
              <Users size={10} />
              <span>{tracks.length}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-4 text-center">
          <div className="w-12 h-12 rounded-full bg-stone/20 text-white flex items-center justify-center mb-2 animate-pulse">
            <Video size={20} className="text-olive" />
          </div>
          <span className="text-white/70 text-xs font-mono">Connecting video...</span>
        </div>
      )}

      {/* Floating quick mute toggles */}
      <div className="absolute bottom-2 right-2 flex items-center gap-1.5 bg-black/60 backdrop-blur-md p-1 rounded-lg border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => localParticipant?.setMicrophoneEnabled(!localParticipant.isMicrophoneEnabled)}
          className={`p-1 rounded ${localParticipant?.isMicrophoneEnabled ? 'text-white hover:bg-white/20' : 'text-red-400 bg-red-500/20'}`}
          title={localParticipant?.isMicrophoneEnabled ? 'Mute Mic' : 'Unmute Mic'}
        >
          {localParticipant?.isMicrophoneEnabled ? <Mic size={12} /> : <MicOff size={12} />}
        </button>
        <button
          onClick={() => localParticipant?.setCameraEnabled(!localParticipant.isCameraEnabled)}
          className={`p-1 rounded ${localParticipant?.isCameraEnabled ? 'text-white hover:bg-white/20' : 'text-red-400 bg-red-500/20'}`}
          title={localParticipant?.isCameraEnabled ? 'Turn off camera' : 'Turn on camera'}
        >
          {localParticipant?.isCameraEnabled ? <Video size={12} /> : <VideoOff size={12} />}
        </button>
      </div>
    </div>
  );
}

import { useAuthUser } from '../dashboards/useAuthUser';
import { useSocket } from '@/hooks/useSocket';

export function FloatingCallOverlay() {
  const { activeCall, setMinimized, setActiveCall } = useVideoStore();
  const user = useAuthUser();
  const socket = useSocket(user?.id);

  if (!activeCall || !activeCall.isMinimized || !activeCall.token || !activeCall.serverUrl) {
    return null;
  }

  const handleDisconnect = () => {
    if (activeCall) {
      const channelMatch = activeCall.roomId.match(/^channel_(.+)$/);
      const channelId = channelMatch ? channelMatch[1] : null;
      if (channelId && user?.id) {
        socket?.emit('channel:huddle:leave', { channelId, userId: user.id });
      }
      socket?.emit('call:end', { roomId: activeCall.roomId });
    }
    setActiveCall(null);
  };

  return (
    <div className="fixed bottom-6 right-6 w-84 h-56 bg-[#161B1E] rounded-2xl border border-stone/30 shadow-2xl overflow-hidden z-[90] flex flex-col animate-in slide-in-from-bottom-5 duration-200">
      {/* LiveKit Video Feed Container */}
      <div className="flex-1 relative bg-black group">
        <LiveKitRoom
          video={!activeCall.isAudioOnly}
          audio={true}
          token={activeCall.token}
          serverUrl={activeCall.serverUrl}
          onDisconnected={handleDisconnect}
          data-lk-theme="default"
          style={{ height: '100%' }}
        >
          <RoomAudioRenderer />
          <FloatingTrackView isAudioOnly={activeCall.isAudioOnly} />
        </LiveKitRoom>
      </div>

      {/* Floating Bottom Bar */}
      <div className="h-12 bg-[#191F22] px-4 flex items-center justify-between border-t border-stone/20">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shrink-0" />
          <span className="text-off-white text-xs font-medium truncate max-w-[140px]">
            {activeCall.roomTitle || 'Live Meeting'}
          </span>
        </div>
        
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setMinimized(false)}
            className="p-1.5 text-ink-4 hover:text-white rounded-lg hover:bg-stone/20 transition-colors"
            title="Expand to Full Screen"
          >
            <Maximize2 size={15} />
          </button>
          <button
            onClick={handleDisconnect}
            className="p-1.5 text-red-400 hover:text-white rounded-lg hover:bg-red-500 transition-colors"
            title="End Call"
          >
            <PhoneOff size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

