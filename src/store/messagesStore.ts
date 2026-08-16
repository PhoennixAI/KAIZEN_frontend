import { create } from 'zustand';
import api from '@/lib/api';

export interface Channel {
  id: string;
  name: string;
  topic?: string;
  category?: string;
  unreadCount?: number;
  memberCount?: number;
}

export interface DmUser {
  id: string;
  name: string;
  avatarInitials: string;
  status: string;
  unreadCount?: number;
}

interface MessagesState {
  channels: Channel[];
  dmUsers: DmUser[];
  activeChannelId: string | null;
  activeDmId: string | null;
  
  setChannels: (channels: Channel[]) => void;
  setDmUsers: (users: DmUser[]) => void;
  setActiveChannelId: (id: string | null) => void;
  setActiveDmId: (id: string | null) => void;
  
  incrementUnreadChannel: (channelId: string) => void;
  incrementUnreadDm: (userId: string) => void;
  
  markChannelRead: (channelId: string) => void;
  markDmRead: (userId: string) => void;
  
  getTotalUnread: () => number;
}

export const useMessagesStore = create<MessagesState>((set, get) => ({
  channels: [],
  dmUsers: [],
  activeChannelId: null,
  activeDmId: null,

  setChannels: (channels) => set({ channels }),
  setDmUsers: (dmUsers) => set({ dmUsers }),
  setActiveChannelId: (id) => set({ activeChannelId: id, activeDmId: null }),
  setActiveDmId: (id) => set({ activeDmId: id, activeChannelId: null }),

  incrementUnreadChannel: (channelId) =>
    set((state) => ({
      channels: state.channels.map((ch) =>
        ch.id === channelId
          ? { ...ch, unreadCount: (ch.unreadCount || 0) + 1 }
          : ch
      ),
    })),

  incrementUnreadDm: (userId) =>
    set((state) => ({
      dmUsers: state.dmUsers.map((user) =>
        user.id === userId
          ? { ...user, unreadCount: (user.unreadCount || 0) + 1 }
          : user
      ),
    })),

  markChannelRead: (channelId) => {
    set((state) => ({
      channels: state.channels.map((ch) =>
        ch.id === channelId ? { ...ch, unreadCount: 0 } : ch
      ),
    }));
    
    // Fire-and-forget to the server
    api.post('/messages/read', { targetType: 'channel', targetId: channelId })
      .catch(console.error);
  },

  markDmRead: (userId) => {
    set((state) => ({
      dmUsers: state.dmUsers.map((u) =>
        u.id === userId ? { ...u, unreadCount: 0 } : u
      ),
    }));
    
    // Fire-and-forget to the server
    api.post('/messages/read', { targetType: 'dm', targetId: userId })
      .catch(console.error);
  },

  getTotalUnread: () => {
    const { channels, dmUsers } = get();
    const chTotal = channels.reduce((sum, ch) => sum + (ch.unreadCount || 0), 0);
    const dmTotal = dmUsers.reduce((sum, dm) => sum + (dm.unreadCount || 0), 0);
    return chTotal + dmTotal;
  }
}));
