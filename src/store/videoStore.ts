import { create } from 'zustand';

export interface CallDetails {
  roomId: string;
  roomTitle?: string;
  token?: string;
  serverUrl?: string;
  isMinimized: boolean;
  isAudioOnly: boolean;
  callType: 'dm' | 'channel' | 'meeting';
}

export interface IncomingCall {
  callerId: string;
  callerName: string;
  callerAvatar?: string;
  roomId: string;
  callType: 'dm' | 'channel' | 'meeting';
}

interface VideoState {
  activeCall: CallDetails | null;
  incomingCall: IncomingCall | null;
  outgoingCallStatus: 'ringing' | 'connected' | 'declined' | null;

  setActiveCall: (call: CallDetails | null) => void;
  setIncomingCall: (call: IncomingCall | null) => void;
  setOutgoingCallStatus: (status: 'ringing' | 'connected' | 'declined' | null) => void;
  setMinimized: (isMinimized: boolean) => void;
}

export const useVideoStore = create<VideoState>((set) => ({
  activeCall: null,
  incomingCall: null,
  outgoingCallStatus: null,

  setActiveCall: (call) => set({ activeCall: call }),
  setIncomingCall: (call) => set({ incomingCall: call }),
  setOutgoingCallStatus: (status) => set({ outgoingCallStatus: status }),
  setMinimized: (isMinimized) => set((state) => ({
    activeCall: state.activeCall ? { ...state.activeCall, isMinimized } : null
  })),
}));
