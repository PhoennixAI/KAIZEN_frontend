'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Plus, Pin, Search, MoreHorizontal, Sparkles, Bold, Italic, Underline,
  Strikethrough, Link2, List, ListOrdered, Code, Type, AtSign, Smile,
  Paperclip, Trash2, Send, Clock, X, ChevronDown, Copy, RotateCcw,
  CheckCircle2, FileText, Image as ImageIcon, PanelLeft, PanelRight, UserPlus, Mic, Square,
  Calendar, Loader2, Filter, ArrowUpRight, Video
} from 'lucide-react';
import { useAuthUser } from './useAuthUser';
import { DashboardShell, LoadingScreen } from './DashboardShell';
import { toast } from '@/lib/toast';
import api from '@/lib/api';
import { useSocket } from '@/hooks/useSocket';
import { useMessagesStore } from '@/store/messagesStore';
import { useVideoStore } from '@/store/videoStore';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Suspense } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import EmojiPicker, { Theme } from 'emoji-picker-react';

interface Attachment {
  url: string;
  originalName: string;
  mimetype: string;
  size: number;
}

interface Message {
  id: string;
  senderName: string;
  avatarInitials: string;
  avatarUrl?: string | null;
  avatarBg: string;
  timestamp: string; // From DB (ISO)
  text: string;
  attachments?: Attachment[];
  highlightWords?: string[];
  channel_id?: string;
  receiver_id?: string;
  sender_id?: string;
  isPinned?: boolean;
  pinnedAt?: string | null;
  pinnedBy?: string | null;
  pinnedByName?: string | null;
}

interface Channel {
  id: string;
  name: string;
  category: string;
  topic: string;
  unreadCount?: number;
}

interface DirectMessageUser {
  id: string;
  name: string;
  avatarInitials: string;
  status: 'online' | 'away' | 'offline';
}

const INITIAL_AI_CHAT = [
  {
    id: 'ai1',
    sender: 'kairos',
    text: "Morning, Valerie. Three items need you today — PAI-POL-001 sign-off, the NVIDIA debrief at 2pm, and Precious's build review at 11.",
    timestamp: '08:00',
  },
  {
    id: 'ai2',
    sender: 'user',
    text: "What's blocking Precious right now?",
    timestamp: '08:02',
  },
  {
    id: 'ai3',
    sender: 'kairos',
    text: "Nothing — ONB-002 is wired, she's QA'ing PUB-001 → PUB-004 next. No blockers logged in #delivery-build. Her capacity is at 95%.",
    timestamp: '08:03',
  },
];

export function AdminMessagesDashboard({
  useShell = false,
  requiredRole = 'admin',
}: {
  useShell?: boolean;
  requiredRole?: 'admin' | 'staff';
} = {}) {
  const user = useAuthUser(requiredRole, 'view_messages');
  const socket = useSocket(user?.id);

  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const {
    channels,
    dmUsers,
    activeChannelId,
    activeDmId,
    setChannels,
    setDmUsers,
    setActiveChannelId,
    setActiveDmId,
    markChannelRead,
    markDmRead,
    incrementUnreadChannel,
    incrementUnreadDm
  } = useMessagesStore();

  const [isChannelsOpen, setIsChannelsOpen] = useState(true);
  const [isKairosOpen, setIsKairosOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [messages, setMessages] = useState<Message[]>([]);
  const [composerText, setComposerText] = useState('');
  const [sendAt, setSendAt] = useState('');

  const [showScheduleMenu, setShowScheduleMenu] = useState(false);
  const [showCustomTimeModal, setShowCustomTimeModal] = useState(false);
  const [customDate, setCustomDate] = useState('');
  const [customTime, setCustomTime] = useState('');

  const [isCreatingChannel, setIsCreatingChannel] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelCategory, setNewChannelCategory] = useState('WORK');
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [teamUsers, setTeamUsers] = useState<any[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);

  const [newChannelTopic, setNewChannelTopic] = useState('');

  // Rich Message State
  const [showFormatting, setShowFormatting] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);

  // Audio Recording
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);

  const { setActiveCall, setIncomingCall } = useVideoStore();
  const [activeChannelHuddle, setActiveChannelHuddle] = useState<any | null>(null);

  // Listen to active channel huddle state
  useEffect(() => {
    if (!socket || !activeChannelId) return;

    socket.emit('channel:huddle:get', activeChannelId);

    const handleHuddleUpdate = (data: any) => {
      if (data.channelId === activeChannelId) {
        setActiveChannelHuddle(data.huddle);
      }
    };

    socket.on('channel:huddle:update', handleHuddleUpdate);
    return () => {
      socket.off('channel:huddle:update', handleHuddleUpdate);
    };
  }, [socket, activeChannelId]);

  const handleStartVideoCall = async () => {
    const targetChannelId = activeChannelId || (channels.length > 0 ? channels[0].id : 'general');
    const roomId = activeDmId
      ? `dm_${[String(activeDmId), String(user?.id || 'admin')].sort().join('_')}`
      : `channel_${targetChannelId}`;
    const callType = activeDmId ? 'dm' : 'channel';
    const roomTitle = activeDmId
      ? `Call with ${currentDm?.name || 'Team Member'}`
      : `${currentChannel?.name ? '#' + currentChannel.name : 'Channel'} Huddle`;

    try {
      const participantName = user ? `${user.first_name} ${user.last_name}` : 'User';
      const { data } = await api.post('/video/token', {
        roomName: roomId,
        participantName
      });

      setActiveCall({
        roomId,
        roomTitle,
        token: data.token,
        serverUrl: data.serverUrl || process.env.NEXT_PUBLIC_LIVEKIT_URL || '',
        isMinimized: false,
        isAudioOnly: false,
        callType
      });

      if (activeDmId) {
        socket?.emit('call:invite', {
          targetUserId: activeDmId,
          roomId,
          callerId: user?.id,
          callerName: participantName,
          callerAvatar: user?.avatar_url,
          callType: 'dm'
        });
      } else if (targetChannelId) {
        socket?.emit('channel:huddle:start', {
          channelId: targetChannelId,
          roomId,
          roomTitle,
          user: {
            id: user?.id,
            name: participantName,
            avatar: user?.avatar_url
          }
        });
      }
    } catch (error: any) {
      toast.error('Failed to start video call', error?.response?.data?.message || 'Connection error');
      console.error(error);
    }
  };

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // File Upload
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mentions
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [mentionIndex, setMentionIndex] = useState(0);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  // In-Pane Message Search & Filter State
  const [showMessageSearch, setShowMessageSearch] = useState(false);
  const [messageSearchQuery, setMessageSearchQuery] = useState('');
  const [searchStartDate, setSearchStartDate] = useState('');
  const [searchEndDate, setSearchEndDate] = useState('');
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [messageSearchResults, setMessageSearchResults] = useState<Message[]>([]);
  const [isSearchingMessages, setIsSearchingMessages] = useState(false);
  const [showResultsDrawer, setShowResultsDrawer] = useState(true);
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null);

  // Pinned Messages State
  const [showPinnedDrawer, setShowPinnedDrawer] = useState(false);
  const [pinnedMessages, setPinnedMessages] = useState<Message[]>([]);
  const [isLoadingPinned, setIsLoadingPinned] = useState(false);

  // AI Assistant State
  const [aiChat, setAiChat] = useState(INITIAL_AI_CHAT);
  const [aiInputText, setAiInputText] = useState('');
  const [selectedModel, setSelectedModel] = useState('Claude Sonnet 5');
  const [showIntegrationBanner, setShowIntegrationBanner] = useState(true);

  const currentChannel = channels.find(c => c.id === activeChannelId);
  const currentDm = dmUsers.find(d => d.id === activeDmId);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageFeedRef = useRef<HTMLDivElement>(null);

  // Select Channel and update URL
  const handleSelectChannel = useCallback((channelId: string) => {
    setActiveChannelId(channelId);
    setIsMobileSidebarOpen(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('dm');
      url.searchParams.delete('user');
      url.searchParams.delete('userId');
      url.searchParams.set('channel', channelId);
      window.history.replaceState(null, '', url.pathname + url.search);
    }
  }, [setActiveChannelId]);

  // Select DM and update URL
  const handleSelectDm = useCallback((userId: string) => {
    setActiveDmId(userId);
    setIsMobileSidebarOpen(false);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('channel');
      url.searchParams.set('dm', userId);
      window.history.replaceState(null, '', url.pathname + url.search);
    }
  }, [setActiveDmId]);

  // Fetch initial channels and users, resolving searchParams if provided
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [channelsRes, usersRes] = await Promise.all([
          api.get('/messages/channels'),
          api.get('/messages/users')
        ]);
        const fetchedChannels = channelsRes.data?.data || [];
        const fetchedDmUsers = usersRes.data?.data || [];
        setChannels(fetchedChannels);
        setDmUsers(fetchedDmUsers);

        const channelParam = searchParams.get('channel');
        const dmParam = searchParams.get('dm') || searchParams.get('user') || searchParams.get('userId');

        if (channelParam && fetchedChannels.length > 0) {
          const matched = fetchedChannels.find(
            (c: any) => c.id === channelParam ||
              c.name?.toLowerCase() === channelParam.toLowerCase() ||
              c.name?.toLowerCase() === channelParam.replace(/^#/, '').toLowerCase()
          );
          if (matched) {
            setActiveChannelId(matched.id);
            return;
          }
        }

        if (dmParam) {
          const matchedDm = fetchedDmUsers.find((u: any) => u.id === dmParam || u.name?.toLowerCase() === dmParam.toLowerCase());
          if (matchedDm) {
            setActiveDmId(matchedDm.id);
            return;
          } else {
            // If user isn't in recent DMs, fetch user info and add them to dmUsers!
            try {
              const uRes = await api.get(`/users/${dmParam}`);
              if (uRes.data?.success && uRes.data.data) {
                const u = uRes.data.data;
                const first = u.first_name || '';
                const last = u.last_name || '';
                const fullName = u.preferred_name?.trim() || `${first} ${last}`.trim() || u.email || 'Team Member';
                const initials = `${first?.[0] || u.email?.[0] || 'U'}${last?.[0] || ''}`.toUpperCase();
                const newDmUser: DirectMessageUser = {
                  id: u.id,
                  name: fullName,
                  avatarInitials: initials,
                  status: (u.status || 'online') as any
                };
                setDmUsers([...fetchedDmUsers.filter((d: any) => d.id !== u.id), newDmUser]);
                setActiveDmId(u.id);
                return;
              }
            } catch (err) {
              try {
                const teamRes = await api.get('/users/team');
                if (teamRes.data?.success && Array.isArray(teamRes.data.data)) {
                  const found = teamRes.data.data.find((tu: any) => tu.id === dmParam || tu.email === dmParam || tu.first_name?.toLowerCase() === dmParam.toLowerCase());
                  if (found) {
                    const first = found.first_name || '';
                    const last = found.last_name || '';
                    const fullName = found.preferred_name?.trim() || `${first} ${last}`.trim() || found.email || 'Team Member';
                    const initials = `${first?.[0] || found.email?.[0] || 'U'}${last?.[0] || ''}`.toUpperCase();
                    const newDmUser: DirectMessageUser = {
                      id: found.id,
                      name: fullName,
                      avatarInitials: initials,
                      status: 'online'
                    };
                    setDmUsers([...fetchedDmUsers.filter((d: any) => d.id !== found.id), newDmUser]);
                    setActiveDmId(found.id);
                    return;
                  }
                }
              } catch (_) { }
            }
          }
        }

        // Default fallback: select first channel if nothing selected
        if (!activeChannelId && !activeDmId && fetchedChannels.length > 0) {
          setActiveChannelId(fetchedChannels[0].id);
        }
      } catch (err) {
        toast.error('Error', 'Failed to load channels and users');
      }
    };
    fetchData();
  }, [searchParams]);

  // Synchronize when URL search parameters change dynamically
  useEffect(() => {
    const channelParam = searchParams.get('channel');
    const dmParam = searchParams.get('dm') || searchParams.get('user') || searchParams.get('userId');

    if (channelParam && channels.length > 0) {
      const matched = channels.find(
        c => c.id === channelParam ||
          c.name?.toLowerCase() === channelParam.toLowerCase() ||
          c.name?.toLowerCase() === channelParam.replace(/^#/, '').toLowerCase()
      );
      if (matched && activeChannelId !== matched.id) {
        setActiveChannelId(matched.id);
      }
    } else if (dmParam && dmUsers.length > 0) {
      const matchedDm = dmUsers.find(u => u.id === dmParam || u.name?.toLowerCase() === dmParam.toLowerCase());
      if (matchedDm && activeDmId !== matchedDm.id) {
        setActiveDmId(matchedDm.id);
      }
    }
  }, [searchParams, channels, dmUsers, activeChannelId, activeDmId]);

  // Fetch history when active target changes
  useEffect(() => {
    const fetchHistory = async () => {
      if (!activeChannelId && !activeDmId) return;

      const type = activeDmId ? 'dm' : 'channel';
      const id = activeDmId || activeChannelId;

      try {
        const res = await api.get(`/messages/history/${type}/${id}`);
        setMessages(res.data.data);
        scrollToBottom();

        // Mark as read when opening
        if (activeChannelId) markChannelRead(activeChannelId);
        if (activeDmId) markDmRead(activeDmId);
      } catch (err) {
        toast.error('Error', 'Failed to load message history');
      }
    };
    fetchHistory();
  }, [activeChannelId, activeDmId, markChannelRead, markDmRead]);

  // Debounced in-pane message search
  useEffect(() => {
    if (!showMessageSearch) {
      setMessageSearchResults([]);
      return;
    }

    const hasFilter = messageSearchQuery.trim().length > 0 || searchStartDate || searchEndDate;
    if (!hasFilter) {
      setMessageSearchResults([]);
      setIsSearchingMessages(false);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      const type = activeDmId ? 'dm' : 'channel';
      const id = activeDmId || activeChannelId;
      if (!id) return;

      setIsSearchingMessages(true);
      try {
        const params = new URLSearchParams({
          targetType: type,
          targetId: id,
        });
        if (messageSearchQuery.trim()) params.append('q', messageSearchQuery.trim());
        if (searchStartDate) params.append('startDate', searchStartDate);
        if (searchEndDate) params.append('endDate', searchEndDate);

        const res = await api.get(`/messages/search?${params.toString()}`);
        setMessageSearchResults(res.data.data || []);
      } catch (err) {
        console.error('Failed to search messages', err);
      } finally {
        setIsSearchingMessages(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [messageSearchQuery, searchStartDate, searchEndDate, showMessageSearch, activeChannelId, activeDmId]);

  // Fetch pinned messages for active conversation
  const fetchPinnedMessages = useCallback(async () => {
    if (!activeChannelId && !activeDmId) return;
    const type = activeDmId ? 'dm' : 'channel';
    const id = activeDmId || activeChannelId;

    setIsLoadingPinned(true);
    try {
      const res = await api.get(`/messages/pinned/${type}/${id}`);
      setPinnedMessages(res.data.data || []);
    } catch (err) {
      console.error('Failed to load pinned messages', err);
    } finally {
      setIsLoadingPinned(false);
    }
  }, [activeChannelId, activeDmId]);

  useEffect(() => {
    fetchPinnedMessages();
    setShowPinnedDrawer(false);
  }, [fetchPinnedMessages]);

  const handleTogglePin = async (msgId: string, currentPinnedState?: boolean) => {
    const nextState = !currentPinnedState;
    try {
      setMessages(prev => prev.map(m => m.id === msgId ? { ...m, isPinned: nextState } : m));
      const res = await api.post(`/messages/${msgId}/pin`, { isPinned: nextState });
      if (res.data.success) {
        toast.success(nextState ? 'Message Pinned' : 'Message Unpinned', nextState ? 'Message pinned to this conversation.' : 'Message removed from pins.');
        fetchPinnedMessages();
      }
    } catch (err) {
      toast.error('Error', 'Failed to update pin status');
      fetchPinnedMessages();
    }
  };

  const jumpToMessage = (msgId: string) => {
    setHighlightedMessageId(msgId);
    const elem = document.getElementById(`msg-${msgId}`);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      toast.info('Message Loaded', 'Message is at this position.');
    }
    setTimeout(() => {
      setHighlightedMessageId(prev => prev === msgId ? null : prev);
    }, 3500);
  };

  // Handle Socket Events
  useEffect(() => {
    if (!socket) return;

    const rejoinRooms = () => {
      if (activeChannelId) {
        socket.emit('join_channel', activeChannelId);
      }
    };

    // Join the channel room immediately
    rejoinRooms();

    // Re-join on reconnect (crucial for real-time after network blip)
    socket.on('connect', rejoinRooms);

    const handleNewMessage = (msg: Message) => {
      // Add message if it belongs to the current view
      if (msg.channel_id) {
        if (activeChannelId && String(msg.channel_id) === String(activeChannelId)) {
          setMessages(prev => {
            if (prev.find(m => m.id === msg.id)) return prev;
            return [...prev, msg];
          });
          scrollToBottom();
          // Still mark as read so server knows
          markChannelRead(activeChannelId);
        } else {
          incrementUnreadChannel(String(msg.channel_id));
        }
      } else if (msg.receiver_id) {
        const isCurrentDm =
          (String(msg.sender_id) === String(activeDmId) && String(msg.receiver_id) === String(user?.id)) ||
          (String(msg.sender_id) === String(user?.id) && String(msg.receiver_id) === String(activeDmId));

        if (isCurrentDm) {
          setMessages(prev => {
            if (prev.find(m => m.id === msg.id)) return prev;
            return [...prev, msg];
          });
          scrollToBottom();
          if (activeDmId) markDmRead(activeDmId);
        } else {
          const senderId = String(msg.sender_id) === String(user?.id) ? String(msg.receiver_id) : String(msg.sender_id);
          incrementUnreadDm(senderId);
        }
      }
    };

    const handlePinUpdated = (data: { id: string; isPinned: boolean; pinnedAt?: string | null; pinnedBy?: string | null; pinnedByName?: string | null }) => {
      setMessages(prev => prev.map(m => m.id === data.id ? { ...m, isPinned: data.isPinned, pinnedAt: data.pinnedAt, pinnedBy: data.pinnedBy, pinnedByName: data.pinnedByName } : m));
      fetchPinnedMessages();
    };

    socket.on('new_message', handleNewMessage);
    socket.on('message_pin_updated', handlePinUpdated);

    return () => {
      socket.off('connect', rejoinRooms);
      socket.off('new_message', handleNewMessage);
      socket.off('message_pin_updated', handlePinUpdated);
    };
  }, [socket, activeChannelId, activeDmId, user?.id, markChannelRead, markDmRead, incrementUnreadChannel, incrementUnreadDm]);

  const scrollToBottom = () => {
    setTimeout(() => {
      if (messageFeedRef.current) {
        messageFeedRef.current.scrollTop = messageFeedRef.current.scrollHeight;
      }
    }, 50);
  };

  // --- RICH COMPOSER FUNCTIONS ---
  const insertTextAtCursor = (textToInsert: string, cursorOffset: number = 0) => {
    const el = composerRef.current;
    if (!el) {
      setComposerText(prev => prev + textToInsert);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const text = el.value;
    const before = text.substring(0, start);
    const after = text.substring(end, text.length);
    setComposerText(before + textToInsert + after);
    setTimeout(() => {
      el.selectionStart = el.selectionEnd = start + textToInsert.length + cursorOffset;
      el.focus();
    }, 0);
  };

  const handleFormatText = (format: 'bold' | 'italic' | 'underline' | 'strikethrough' | 'link' | 'list' | 'list-ordered' | 'code') => {
    const el = composerRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const text = el.value;
    const selected = text.substring(start, end);

    let wrapped = '';
    let offset = 0;
    if (format === 'bold') { wrapped = `**${selected}**`; offset = -2; }
    if (format === 'italic') { wrapped = `*${selected}*`; offset = -1; }
    if (format === 'underline') { wrapped = `<u>${selected}</u>`; offset = -4; }
    if (format === 'strikethrough') { wrapped = `~~${selected}~~`; offset = -2; }
    if (format === 'link') { wrapped = selected ? `[${selected}](url)` : `[link text](url)`; offset = -1; }
    if (format === 'list') { wrapped = `- ${selected}`; offset = 0; }
    if (format === 'list-ordered') { wrapped = `1. ${selected}`; offset = 0; }
    if (format === 'code') { wrapped = `\`${selected}\``; offset = -1; }

    if (start === end) {
      insertTextAtCursor(wrapped, offset);
    } else {
      insertTextAtCursor(wrapped, 0);
    }
  };

  const onEmojiClick = (emojiData: any) => {
    insertTextAtCursor(emojiData.emoji);
    setShowEmojiPicker(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/messages/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setAttachments(prev => [...prev, res.data.data]);
    } catch (err) {
      toast.error('Upload Failed', 'Could not upload file');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const file = new File([audioBlob], `recording-${Date.now()}.webm`, { type: 'audio/webm' });
        const formData = new FormData();
        formData.append('file', file);
        try {
          const res = await api.post('/messages/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          setAttachments(prev => [...prev, res.data.data]);
        } catch (err) {
          toast.error('Error', 'Failed to upload audio recording');
        }
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      toast.error('Error', 'Microphone access denied or unavailable');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleComposerChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setComposerText(val);

    // Check for mentions
    const cursor = e.target.selectionStart;
    const textBeforeCursor = val.substring(0, cursor);
    const mentionMatch = textBeforeCursor.match(/(?:\s|^)@(\w*)$/);
    if (mentionMatch) {
      setShowMentions(true);
      setMentionFilter(mentionMatch[1]);
      setMentionIndex(0);
    } else {
      setShowMentions(false);
    }
  };

  const insertMention = (user: any) => {
    const el = composerRef.current;
    if (!el) return;
    const cursor = el.selectionStart;
    const textBeforeCursor = composerText.substring(0, cursor);
    const mentionMatch = textBeforeCursor.match(/(?:\s|^)@(\w*)$/);
    if (mentionMatch) {
      const startPos = cursor - mentionMatch[1].length - 1;
      const before = composerText.substring(0, startPos);
      const after = composerText.substring(cursor);
      const mentionText = `@${user.first_name}${user.last_name} `;
      setComposerText(before + mentionText + after);
      setShowMentions(false);
      setTimeout(() => {
        el.selectionStart = el.selectionEnd = startPos + mentionText.length;
        el.focus();
      }, 0);
    }
  };

  const handleSendMessage = async (scheduledFor?: string) => {
    const finalSendAt = scheduledFor || sendAt;
    if ((!composerText.trim() && attachments.length === 0) || (!activeChannelId && !activeDmId)) return;

    const type = activeDmId ? 'dm' : 'channel';
    const id = activeDmId || activeChannelId;
    const textToSend = composerText;
    const attsToSend = [...attachments];

    // Optimistic UI update
    setComposerText('');
    setAttachments([]);
    setShowScheduleMenu(false);

    try {
      const res = await api.post('/messages/send', {
        targetType: type,
        targetId: id,
        text: textToSend,
        attachments: attsToSend,
        sendAt: finalSendAt || undefined
      });
      setSendAt('');

      if (!finalSendAt) {
        // Optimistic update for sender only — server broadcasts to everyone else
        setMessages(prev => {
          if (prev.find(m => m.id === res.data.data.id)) return prev;
          return [...prev, res.data.data];
        });
        scrollToBottom();
        // NOTE: Do NOT emit socket here — the server already broadcast it to all other clients
      } else {
        toast.success('Success', 'Message scheduled successfully!');
      }
    } catch (err) {
      toast.error('Error', 'Failed to send message');
      setComposerText(textToSend); // Revert
    }
  };

  const handleQuickSchedule = (type: string) => {
    const now = new Date();
    let target = new Date();

    if (type === 'today') {
      target.setHours(target.getHours() + 2); // e.g., 2 hours from now
    } else if (type === 'tomorrow') {
      target.setDate(now.getDate() + 1);
      target.setHours(9, 0, 0, 0);
    } else if (type === 'monday') {
      const daysUntilMonday = (1 + 7 - now.getDay()) % 7 || 7;
      target.setDate(now.getDate() + daysUntilMonday);
      target.setHours(9, 0, 0, 0);
    }
    handleSendMessage(target.toISOString());
  };

  const handleScheduleCustom = () => {
    if (!customDate || !customTime) return;
    const target = new Date(`${customDate}T${customTime}`);
    handleSendMessage(target.toISOString());
    setShowCustomTimeModal(false);
  };

  const handleCreateChannel = async () => {
    if (!newChannelName) return;
    try {
      const res = await api.post('/messages/channels', {
        name: newChannelName,
        category: newChannelCategory,
        topic: newChannelTopic
      });
      setChannels([...channels, res.data.data]);
      setIsCreatingChannel(false);
      setNewChannelName('');
      setNewChannelTopic('');
      setActiveChannelId(res.data.data.id);
      setActiveDmId(null);
      toast.success('Success', 'Channel created');
    } catch (err) {
      toast.error('Error', 'Failed to create channel');
    }
  };

  useEffect(() => {
    if (showAddMemberModal) {
      const fetchTeamAndMembers = async () => {
        try {
          if (teamUsers.length === 0) {
            const teamRes = await api.get('/users/team');
            setTeamUsers(teamRes.data.data);
          }
          if (currentChannel) {
            const memRes = await api.get(`/messages/channels/${currentChannel.id}/members`);
            setSelectedUserIds(memRes.data.data || []);
          }
        } catch (err) {
          toast.error('Error', 'Failed to load team directory or members');
        }
      };
      fetchTeamAndMembers();
    }
  }, [showAddMemberModal, currentChannel]);

  const handleAddMembers = async () => {
    if (!currentChannel) return;
    try {
      await api.post(`/messages/channels/${currentChannel.id}/members`, {
        userIds: selectedUserIds
      });
      toast.success('Members updated successfully');
      setShowAddMemberModal(false);
      setSelectedUserIds([]);
      // Reload channels to update member count
      const res = await api.get('/messages/channels');
      setChannels(res.data.data);
    } catch (err) {
      toast.error('Error', 'Failed to add members');
    }
  };

  const handleAiSend = (prompt?: string) => {
    const textToSend = prompt || aiInputText;
    if (!textToSend.trim()) return;

    const userEntry = {
      id: `ai_u_${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    let replyText = `I've processed your request for #${currentChannel?.name || 'current'}. All tasks are currently on schedule.`;
    if (textToSend.toLowerCase().includes('summarise')) {
      replyText = "Summary: Precious completed ONB-002 stepper auth screens. Mayah updated Figma design system active capsule indicators.";
    } else if (textToSend.toLowerCase().includes('attention')) {
      replyText = "Items needing attention: 1) PAI-POL-001 policy sign-off. 2) NVIDIA debrief at 2pm. 3) Build review at 11am.";
    } else if (textToSend.toLowerCase().includes('agenda')) {
      replyText = "Drafted Agenda: 1. NVIDIA Q3 milestone recap. 2. API latency targets. 3. Action items & owners.";
    }

    const aiEntry = {
      id: `ai_k_${Date.now()}`,
      sender: 'kairos',
      text: replyText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setAiChat(prev => [...prev, userEntry, aiEntry]);
    if (!prompt) setAiInputText('');
  };

  const handleAiDraftInComposer = () => {
    setComposerText(`Here's the summary update for #${currentChannel?.name}: ONB-002 stepper is completed and ready for QA testing.`);
    toast.success("Draft Generated", "Kairos generated a draft in your message composer.");
  };

  // Render Date Dividers Logic
  const renderMessageFeed = () => {
    let lastDateStr = '';

    return messages.map((msg, idx) => {
      const msgDate = new Date(msg.timestamp);
      // Format as Today, Yesterday, or Date
      const dateStr = msgDate.toLocaleDateString();
      const timeStr = msgDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const showDivider = dateStr !== lastDateStr;
      lastDateStr = dateStr;

      const isMatch = showMessageSearch && (messageSearchQuery.trim() || searchStartDate || searchEndDate) && messageSearchResults.some(m => m.id === msg.id);
      const isHighlighted = highlightedMessageId === msg.id;

      return (
        <React.Fragment key={msg.id}>
          {showDivider && (
            <div className="flex items-center justify-center my-6">
              <div className="bg-stone/10 dark:bg-stone/20 h-px flex-1" />
              <span className="px-4 font-mono text-[10px] text-ink-4 font-semibold uppercase tracking-widest bg-white dark:bg-ink-2">
                {dateStr === new Date().toLocaleDateString() ? 'Today' : dateStr}
              </span>
              <div className="bg-stone/10 dark:bg-stone/20 h-px flex-1" />
            </div>
          )}
          <div
            id={`msg-${msg.id}`}
            className={`flex items-start gap-3 group p-2 rounded-xl transition-all duration-300 ${isHighlighted
                ? 'bg-olive/20 dark:bg-olive/30 ring-2 ring-olive/70 shadow-md'
                : isMatch
                  ? 'bg-amber-500/10 dark:bg-amber-500/15 border-l-2 border-olive pl-3'
                  : 'hover:bg-stone/5 dark:hover:bg-stone/5'
              }`}
          >
            <div className={`w-8 h-8 rounded-lg ${msg.avatarBg} flex items-center justify-center font-mono text-xs font-bold shrink-0 mt-0.5 shadow-xs`}>
              {msg.avatarInitials}
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-baseline gap-2">
                  <span className="font-body font-semibold text-sm text-ink dark:text-white">{msg.senderName}</span>
                  <span className="font-mono text-[10px] text-ink-4">{timeStr}</span>
                  {msg.isPinned && (
                    <span
                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-olive/10 text-olive dark:text-olive-light text-[9px] font-mono font-semibold"
                      title={msg.pinnedByName ? `Pinned by ${msg.pinnedByName}` : 'Pinned message'}
                    >
                      <Pin className="w-2.5 h-2.5 fill-olive text-olive" />
                      <span>Pinned</span>
                    </span>
                  )}
                </div>

                {/* Message Hover Quick Action Toolbar */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 bg-white dark:bg-ink-2 border border-stone/20 dark:border-stone/15 rounded-lg px-1.5 py-0.5 shadow-xs shrink-0">
                  <button
                    onClick={() => handleTogglePin(msg.id, msg.isPinned)}
                    className={`p-1 rounded hover:bg-stone/10 dark:hover:bg-stone/20 text-xs transition-colors ${msg.isPinned ? 'text-olive font-bold' : 'text-ink-4 hover:text-ink dark:hover:text-white'
                      }`}
                    title={msg.isPinned ? 'Unpin message' : 'Pin message'}
                  >
                    <Pin className={`w-3.5 h-3.5 ${msg.isPinned ? 'fill-olive text-olive' : ''}`} />
                  </button>
                </div>
              </div>
              <div className="font-body text-sm text-ink/90 dark:text-off-white leading-relaxed space-y-2">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                  components={{
                    p: ({ node, ...props }) => <div className="my-1 first:mt-0 last:mb-0 leading-relaxed" {...props} />,
                    ul: ({ node, ...props }) => <ul className="list-disc pl-5 my-1" {...props} />,
                    ol: ({ node, ...props }) => <ol className="list-decimal pl-5 my-1" {...props} />,
                    li: ({ node, ...props }) => <li className="mb-0.5" {...props} />,
                    a: ({ node, ...props }) => <a className="text-blue-500 hover:underline" target="_blank" rel="noopener noreferrer" {...props} />,
                    pre: ({ node, ...props }) => (
                      <pre className="bg-stone/10 dark:bg-stone/20 p-3 rounded-lg overflow-x-auto text-xs my-2 font-mono border border-stone/20 whitespace-pre-wrap break-words" {...props} />
                    ),
                    code: ({ node, className, children, ...props }: any) => {
                      return (
                        <code className={`${className || ''} px-1.5 py-0.5 mx-0.5 rounded bg-stone/20 dark:bg-stone/30 font-mono text-xs text-ink dark:text-off-white`} {...props}>
                          {children}
                        </code>
                      );
                    }
                  }}
                >
                  {msg.text}
                </ReactMarkdown>

                {/* Render Attachments */}
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="flex flex-col gap-2 mt-2">
                    {msg.attachments.map((att, i) => {
                      const fileUrl = att.url.startsWith('http') ? att.url : `${(process.env.NEXT_PRIVATE_API_URL || 'http://localhost:3002/api').replace('/api', '')}${att.url}`;
                      if (att.mimetype.startsWith('image/')) {
                        return <img key={i} src={fileUrl} alt={att.originalName} className="max-w-sm rounded-xl border border-stone/20" />;
                      }
                      if (att.mimetype.startsWith('audio/')) {
                        return <audio key={i} src={fileUrl} controls className="h-10 w-full max-w-sm" />;
                      }
                      return (
                        <a key={i} href={fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-2 bg-stone/5 dark:bg-stone/10 rounded-lg border border-stone/20 hover:bg-stone/10 max-w-sm w-fit">
                          <FileText className="w-4 h-4 text-[#556970]" />
                          <span className="text-sm font-medium">{att.originalName}</span>
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </React.Fragment>
      );
    });
  };

  if (!user) return <LoadingScreen />;

  const mainContent = (
    <div className="h-[calc(100vh-135px)] flex flex-col lg:flex-row bg-white dark:bg-ink rounded-2xl border border-stone/60 dark:border-stone/20 overflow-hidden shadow-sm relative">

      {/* ADD MEMBER MODAL */}
      {showAddMemberModal && (
        <div className="fixed inset-0 bg-ink/20 dark:bg-ink/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-ink rounded-2xl border border-stone/20 p-6 w-full max-w-md shadow-xl max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-mono font-bold text-lg text-ink dark:text-white">Add Members to #{currentChannel?.name}</h3>
              <button onClick={() => setShowAddMemberModal(false)} className="p-1 rounded hover:bg-stone/20 text-ink-4">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto mb-4 border border-stone/20 rounded-xl divide-y divide-stone/20">
              {teamUsers.map(user => (
                <div key={user.id} className="p-3 flex items-center justify-between hover:bg-stone/5 cursor-pointer" onClick={() => {
                  setSelectedUserIds(prev => prev.includes(user.id) ? prev.filter(id => id !== user.id) : [...prev, user.id]);
                }}>
                  <div className="flex items-center gap-3">
                    <div className="relative w-8 h-8 rounded-lg bg-stone/40 shrink-0 overflow-hidden flex items-center justify-center font-mono text-xs font-bold text-ink dark:text-off-white">
                      <span>{user.first_name?.[0]}{user.last_name?.[0]}</span>
                      {user.avatar_url && (
                        <img
                          src={user.avatar_url.startsWith('http') ? user.avatar_url : `${(process.env.NEXT_PRIVATE_API_URL || 'http://localhost:3000/api').replace('/api', '')}${user.avatar_url}`}
                          alt={user.first_name}
                          className="absolute inset-0 w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-ink dark:text-white">{user.first_name} {user.last_name}</div>
                      <div className="text-xs text-ink-4">{user.job_title}</div>
                    </div>
                  </div>
                  <div className={`w-5 h-5 rounded border ${selectedUserIds.includes(user.id) ? 'bg-olive border-olive text-ink' : 'border-stone/40'} flex items-center justify-center`}>
                    {selectedUserIds.includes(user.id) && <CheckCircle2 className="w-4 h-4" />}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 mt-auto">
              <button
                onClick={() => setShowAddMemberModal(false)}
                className="px-4 py-2 font-mono text-xs font-semibold text-ink-3 dark:text-ink-4 hover:bg-stone/10 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddMembers}
                className="btn-primary px-6 py-2 text-xs disabled:opacity-50"
              >
                Update Members ({selectedUserIds.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM SCHEDULE MODAL */}
      {showCustomTimeModal && (
        <div className="fixed inset-0 bg-ink/20 dark:bg-ink/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-ink rounded-2xl border border-stone/20 p-6 w-full max-w-sm shadow-xl">
            <h3 className="font-mono font-bold text-lg mb-4 text-ink dark:text-white">Schedule message</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono mb-1 text-ink-4">Time zone: Current</label>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono mb-1 text-ink-4">Date</label>
                  <input
                    type="date"
                    value={customDate}
                    onChange={e => setCustomDate(e.target.value)}
                    className="w-full bg-stone/5 dark:bg-stone/10 border border-stone/20 rounded-lg px-3 py-2 text-sm text-ink dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono mb-1 text-ink-4">Time</label>
                  <input
                    type="time"
                    value={customTime}
                    onChange={e => setCustomTime(e.target.value)}
                    className="w-full bg-stone/5 dark:bg-stone/10 border border-stone/20 rounded-lg px-3 py-2 text-sm text-ink dark:text-white outline-none"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-6">
              <button onClick={() => setShowCustomTimeModal(false)} className="px-4 py-2 rounded-lg text-sm text-ink-4 hover:bg-stone/10 transition-colors">Cancel</button>
              <button onClick={handleScheduleCustom} className="px-4 py-2 rounded-lg text-sm bg-olive text-ink font-semibold hover:bg-olive/90 transition-colors">Schedule message</button>
            </div>
          </div>
        </div>
      )}

      {/* CHANNEL CREATION OVERLAY */}
      {isCreatingChannel && (
        <div className="fixed inset-0 bg-ink/20 dark:bg-ink/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-ink rounded-2xl border border-stone/20 p-6 w-full max-w-md shadow-xl">
            <h3 className="font-mono font-bold text-lg mb-4 text-ink dark:text-white">Create New Channel</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono mb-1 text-ink-4">Channel Name</label>
                <input
                  type="text"
                  value={newChannelName}
                  onChange={e => setNewChannelName(e.target.value)}
                  className="w-full bg-stone/5 dark:bg-stone/10 border border-stone/20 rounded-lg px-3 py-2 text-sm text-ink dark:text-white outline-none"
                  placeholder="e.g. general"
                />
              </div>
              <div>
                <label className="block text-xs font-mono mb-1 text-ink-4">Category</label>
                {isCreatingCategory ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newChannelCategory}
                      onChange={e => setNewChannelCategory(e.target.value)}
                      className="flex-1 bg-stone/5 dark:bg-stone/10 border border-stone/20 rounded-lg px-3 py-2 text-sm text-ink dark:text-white outline-none"
                      placeholder="NEW CATEGORY"
                    />
                    <button onClick={() => { setIsCreatingCategory(false); setNewChannelCategory('WORK'); }} className="px-3 text-xs text-ink-4 hover:bg-stone/10 rounded-lg">Cancel</button>
                  </div>
                ) : (
                  <select
                    value={newChannelCategory}
                    onChange={e => {
                      if (e.target.value === 'NEW_CATEGORY') {
                        setIsCreatingCategory(true);
                        setNewChannelCategory('');
                      } else {
                        setNewChannelCategory(e.target.value);
                      }
                    }}
                    className="w-full bg-stone/5 dark:bg-stone/10 border border-stone/20 rounded-lg px-3 py-2 text-sm text-ink dark:text-white outline-none"
                  >
                    <option value="WORK">WORK</option>
                    <option value="CLIENTS">CLIENTS</option>
                    <option value="GENERAL">GENERAL</option>
                    <option value="NEW_CATEGORY">+ Create New Category</option>
                  </select>
                )}
              </div>
              <div>
                <label className="block text-xs font-mono mb-1 text-ink-4">Topic (optional)</label>
                <input
                  type="text"
                  value={newChannelTopic}
                  onChange={e => setNewChannelTopic(e.target.value)}
                  className="w-full bg-stone/5 dark:bg-stone/10 border border-stone/20 rounded-lg px-3 py-2 text-sm text-ink dark:text-white outline-none"
                  placeholder="What is this channel about?"
                />
              </div>
              <div className="flex gap-2 justify-end pt-4">
                <button
                  onClick={() => setIsCreatingChannel(false)}
                  className="px-4 py-2 rounded-lg text-sm text-ink-4 hover:bg-stone/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateChannel}
                  className="px-4 py-2 rounded-lg text-sm bg-olive text-ink font-semibold hover:bg-olive/90 transition-colors"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COLUMN 1: Channels & Direct Messages Left Sidebar */}
      {/* Desktop: controlled by isChannelsOpen. Mobile: slide-over controlled by isMobileSidebarOpen */}
      {(isChannelsOpen || isMobileSidebarOpen) && (
        <>
          {/* Mobile Overlay backdrop */}
          {isMobileSidebarOpen && (
            <div
              className="fixed inset-0 bg-ink/40 z-30 lg:hidden"
              onClick={() => setIsMobileSidebarOpen(false)}
            />
          )}
          <div className={`
            bg-white dark:bg-[#1A1F22] border-r border-stone/40 dark:border-stone/20 flex flex-col shrink-0 transition-all duration-300
            lg:relative lg:w-60
            ${isMobileSidebarOpen
              ? 'fixed top-0 left-0 h-full w-72 z-40 shadow-2xl'
              : 'hidden lg:flex'}
          `}>
            {/* Header */}
            <div className="p-4 flex items-center justify-between border-b border-stone/30 dark:border-stone/20">
              <span className="font-mono text-xs uppercase tracking-widest text-ink dark:text-off-white font-semibold">Channels</span>
              {user?.permissions.includes('add_channel') && (
                <button
                  onClick={() => setIsCreatingChannel(true)}
                  className="p-1 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 text-ink-4 hover:text-ink dark:hover:text-off-white transition-colors"
                  title="Create Channel"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Channels List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-5 text-xs font-mono no-scrollbar [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {/* Group Channels Dynamically */}
              {Array.from(new Set(channels.map(c => (c.category || 'GENERAL').toUpperCase()))).sort().map(groupName => {
                const groupChannels = channels.filter(c => (c.category || 'GENERAL').toUpperCase() === groupName);
                if (groupChannels.length === 0) return null;
                return (
                  <div key={groupName}>
                    <div className="px-2 pb-1.5 text-[10px] uppercase tracking-widest text-ink-4 font-semibold">{groupName}</div>
                    <div className="space-y-0.5">
                      {groupChannels.map(ch => {
                        const isSelected = !activeDmId && activeChannelId === ch.id;
                        return (
                          <button
                            key={ch.id}
                            onClick={() => handleSelectChannel(ch.id)}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-colors text-left ${isSelected
                                ? 'bg-stone/40 dark:bg-stone/30 font-semibold text-ink dark:text-white'
                                : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-stone/10'
                              }`}
                          >
                            <span className="truncate flex items-center gap-1.5">
                              <span className="text-ink-4">#</span>
                              <span>{ch.name}</span>
                            </span>
                            {ch.unreadCount ? (
                              <span className="w-4 h-4 rounded-full bg-slate-dark text-white dark:bg-olive dark:text-ink text-[10px] font-bold flex items-center justify-center">
                                {ch.unreadCount}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* DIRECT MESSAGES Group */}
              <div>
                <div className="px-2 pb-1.5 text-[10px] uppercase tracking-widest text-ink-4 font-semibold">DIRECT MESSAGES</div>
                <div className="space-y-0.5">
                  {dmUsers.map(dm => {
                    const isSelected = activeDmId === dm.id;
                    return (
                      <button
                        key={dm.id}
                        onClick={() => handleSelectDm(dm.id)}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-colors text-left ${isSelected
                            ? 'bg-stone/40 dark:bg-stone/30 font-semibold text-ink dark:text-white'
                            : 'text-ink-4 hover:text-ink dark:hover:text-off-white hover:bg-stone/20 dark:hover:bg-stone/10'
                          }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded bg-stone/40 text-ink dark:text-off-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {dm.avatarInitials}
                          </span>
                          <span>{dm.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {dm.unreadCount ? (
                            <span className="w-4 h-4 rounded-full bg-slate-dark text-white dark:bg-olive dark:text-ink text-[10px] font-bold flex items-center justify-center">
                              {dm.unreadCount}
                            </span>
                          ) : null}
                          <span className={`w-2 h-2 rounded-full ${dm.status === 'online' ? 'bg-emerald-500' : (dm.status === 'away' ? 'bg-amber-500' : 'bg-stone-300')
                            }`} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* COLUMN 2: Main Chat Room & Composer */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0 bg-white dark:bg-ink-2 h-full overflow-hidden relative">
        {/* Header */}
        <div className="px-6 py-3.5 border-b border-stone/30 dark:border-stone/20 flex items-center justify-between shrink-0 bg-white dark:bg-ink-2 z-10 sticky top-0">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile: channels toggle (hamburger) */}
            <button
              className="lg:hidden p-1.5 rounded-lg hover:bg-stone/20 text-ink-4 hover:text-ink shrink-0"
              onClick={() => setIsMobileSidebarOpen(true)}
              title="Show channels"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
            <span className="text-stone font-mono text-lg">{activeDmId ? '@' : '#'}</span>
            <h3 className="font-mono font-bold text-base text-ink dark:text-white truncate">
              {activeDmId ? currentDm?.name : currentChannel?.name}
            </h3>
            {currentChannel && !activeDmId && (
              <span className="hidden sm:inline-block font-mono text-xs text-ink-4 truncate border-l border-stone/30 pl-3">
                {currentChannel.topic ? `${currentChannel.topic} • ` : ''}
                {currentChannel.memberCount || 0} members
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-ink-4">
            <button
              onClick={handleStartVideoCall}
              className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 hover:text-emerald-500 transition-colors"
              title={activeDmId ? "Start Video Call" : "Start Huddle"}
            >
              <Video className="w-4 h-4" />
            </button>
            {currentChannel && !activeDmId && user?.permissions.includes('add_member') && (
              <button
                onClick={() => setShowAddMemberModal(true)}
                className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 hover:text-ink dark:hover:text-off-white transition-colors"
                title="Add Members"
              >
                <UserPlus className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => {
                setShowPinnedDrawer(!showPinnedDrawer);
                if (!showPinnedDrawer) setShowMessageSearch(false);
              }}
              className={`relative p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 transition-colors ${showPinnedDrawer ? 'text-olive bg-stone/15 dark:bg-stone/10' : 'hover:text-ink dark:hover:text-off-white'
                }`}
              title="View pinned messages"
            >
              <Pin className={`w-4 h-4 ${pinnedMessages.length > 0 ? 'text-olive fill-olive/20' : ''}`} />
              {pinnedMessages.length > 0 && (
                <span className="absolute -top-1 -right-1 px-1 min-w-4 h-4 rounded-full bg-olive text-white text-[9px] font-mono font-bold flex items-center justify-center shadow-xs animate-in zoom-in">
                  {pinnedMessages.length}
                </span>
              )}
            </button>
            <button
              onClick={() => {
                setShowMessageSearch(!showMessageSearch);
                if (showMessageSearch) {
                  setMessageSearchQuery('');
                  setSearchStartDate('');
                  setSearchEndDate('');
                  setMessageSearchResults([]);
                }
              }}
              className={`p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 transition-colors ${showMessageSearch ? 'text-olive bg-stone/15 dark:bg-stone/10' : 'hover:text-ink dark:hover:text-off-white'
                }`}
              title="Search conversation"
            >
              <Search className="w-4 h-4" />
            </button>
            <button className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 hover:text-ink dark:hover:text-off-white transition-colors">
              <MoreHorizontal className="w-4 h-4" />
            </button>
            <div className="w-px h-4 bg-stone/30 mx-1" />
            <button
              onClick={() => setIsKairosOpen(!isKairosOpen)}
              className={`p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 transition-colors ${isKairosOpen ? 'text-olive' : 'text-ink-4 hover:text-ink dark:hover:text-off-white'}`}
              title="Toggle Kairos"
            >
              <PanelRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Channel Huddle Bar */}
        {activeChannelHuddle && !activeDmId && (
          <div className="bg-emerald-500/10 dark:bg-emerald-500/15 border-b border-emerald-500/20 px-4 py-2 flex items-center justify-between animate-in slide-in-from-top-1">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
              <span className="font-mono text-xs font-semibold text-emerald-400">Live Huddle in progress</span>
              <span className="font-mono text-[11px] text-ink-4">
                ({activeChannelHuddle.participants?.length || 1} {activeChannelHuddle.participants?.length === 1 ? 'participant' : 'participants'})
              </span>
            </div>
            <button
              onClick={handleStartVideoCall}
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-mono text-[11px] font-medium transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Video className="w-3.5 h-3.5" />
              <span>Join Huddle</span>
            </button>
          </div>
        )}

        {/* Pinned Messages Panel */}
        {showPinnedDrawer && (
          <div className="bg-white/95 dark:bg-[#1A1F22]/95 backdrop-blur border-b border-stone/20 dark:border-stone/15 p-4 space-y-3 shadow-md animate-in slide-in-from-top-2 duration-200 z-30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-olive/15 flex items-center justify-center text-olive">
                  <Pin className="w-3.5 h-3.5 fill-olive" />
                </div>
                <h4 className="font-mono font-bold text-xs uppercase tracking-wider text-ink dark:text-white">
                  Pinned Messages ({pinnedMessages.length})
                </h4>
              </div>
              <button
                onClick={() => setShowPinnedDrawer(false)}
                className="p-1 rounded-lg hover:bg-stone/10 text-ink-4 hover:text-ink dark:hover:text-white transition-colors"
                title="Close pinned drawer (ESC)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isLoadingPinned ? (
              <div className="flex items-center justify-center py-6 gap-2 text-xs font-mono text-ink-4">
                <Loader2 className="w-4 h-4 animate-spin text-olive" />
                <span>Loading pinned messages...</span>
              </div>
            ) : pinnedMessages.length === 0 ? (
              <div className="text-center py-6 text-xs font-mono text-ink-4 space-y-1">
                <p className="font-medium">No pinned messages yet</p>
                <p className="text-[11px] text-ink-4/70">Hover over any message in the feed and click the pin icon to pin it here.</p>
              </div>
            ) : (
              <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                {pinnedMessages.map(pm => (
                  <div
                    key={pm.id}
                    onClick={() => jumpToMessage(pm.id)}
                    className="p-3 bg-stone/5 dark:bg-stone/10 hover:bg-stone/10 dark:hover:bg-stone/15 rounded-xl border border-stone/15 dark:border-stone/10 cursor-pointer transition-colors space-y-1.5 group"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-ink dark:text-white">{pm.senderName}</span>
                        <span className="text-[10px] font-mono text-ink-4">
                          {new Date(pm.timestamp).toLocaleDateString()} {new Date(pm.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {pm.pinnedByName && (
                          <span className="text-[9px] font-mono text-olive bg-olive/10 px-1.5 py-0.5 rounded">
                            Pinned by {pm.pinnedByName}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                        <button
                          onClick={(e) => { e.stopPropagation(); jumpToMessage(pm.id); }}
                          className="px-2 py-1 rounded bg-stone/10 hover:bg-olive hover:text-white text-ink-4 text-[10px] font-mono transition-colors flex items-center gap-1"
                          title="Jump to message"
                        >
                          <span>Jump</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleTogglePin(pm.id, true); }}
                          className="p-1 rounded hover:bg-red-500/10 text-ink-4 hover:text-red-500 transition-colors"
                          title="Unpin message"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-xs font-body text-ink/90 dark:text-off-white line-clamp-3">
                      {pm.text}
                    </div>
                    {pm.attachments && pm.attachments.length > 0 && (
                      <div className="text-[10px] font-mono text-ink-4 flex items-center gap-1 pt-0.5">
                        <Paperclip className="w-3 h-3 text-olive" />
                        <span>{pm.attachments.length} attachment{pm.attachments.length === 1 ? '' : 's'}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* In-Pane Message Search Bar & Date Filter Controls */}
        {showMessageSearch && (
          <div className="bg-stone/5 dark:bg-ink-2/90 border-b border-stone/20 dark:border-stone/10 p-3 space-y-2.5 animate-in slide-in-from-top-2 duration-150 shadow-xs">
            {/* Search Input Bar */}
            <div className="flex items-center gap-2">
              <div className="flex-1 relative flex items-center">
                <Search className="w-4 h-4 text-ink-4 absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  placeholder={`Search in ${activeDmId ? currentDm?.name : `#${currentChannel?.name}`}...`}
                  value={messageSearchQuery}
                  onChange={(e) => setMessageSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setShowMessageSearch(false);
                  }}
                  className="w-full bg-white dark:bg-ink border border-stone/30 dark:border-stone/20 rounded-xl pl-9 pr-8 py-2 text-xs font-mono text-ink dark:text-off-white placeholder:text-ink-4 outline-none focus:border-olive transition-colors"
                  autoFocus
                />
                {messageSearchQuery && (
                  <button
                    onClick={() => setMessageSearchQuery('')}
                    className="absolute right-2.5 p-1 text-ink-4 hover:text-ink dark:hover:text-white transition-colors"
                    title="Clear text"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Date Filter Button */}
              <button
                onClick={() => setShowDateFilter(!showDateFilter)}
                className={`px-3 py-2 rounded-xl text-xs font-mono flex items-center gap-1.5 border transition-colors ${searchStartDate || searchEndDate
                    ? 'bg-olive/15 border-olive/40 text-olive dark:text-olive-light font-semibold'
                    : 'bg-white dark:bg-ink border-stone/30 dark:border-stone/20 text-ink-3 dark:text-slate-light hover:border-stone/50'
                  }`}
                title="Filter by date range"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {searchStartDate || searchEndDate ? `${searchStartDate || 'Start'} → ${searchEndDate || 'End'}` : 'Date Range'}
                </span>
                {(searchStartDate || searchEndDate) && (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      setSearchStartDate('');
                      setSearchEndDate('');
                    }}
                    className="hover:text-red-500 ml-0.5"
                    title="Clear date filter"
                  >
                    <X className="w-3 h-3" />
                  </span>
                )}
              </button>

              {/* Close Search */}
              <button
                onClick={() => {
                  setShowMessageSearch(false);
                  setMessageSearchQuery('');
                  setSearchStartDate('');
                  setSearchEndDate('');
                  setMessageSearchResults([]);
                }}
                className="p-2 rounded-xl bg-white dark:bg-ink border border-stone/30 dark:border-stone/20 text-ink-4 hover:text-ink dark:hover:text-white transition-colors"
                title="Close search (ESC)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Date Range Inputs & Quick Presets */}
            {showDateFilter && (
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-mono border-t border-stone/15 dark:border-stone/10">
                <div className="flex items-center gap-1.5">
                  <span className="text-ink-4 text-[11px]">From:</span>
                  <input
                    type="date"
                    value={searchStartDate}
                    onChange={(e) => setSearchStartDate(e.target.value)}
                    className="bg-white dark:bg-ink border border-stone/30 dark:border-stone/20 rounded-lg px-2 py-1 text-xs text-ink dark:text-off-white outline-none focus:border-olive"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-ink-4 text-[11px]">To:</span>
                  <input
                    type="date"
                    value={searchEndDate}
                    onChange={(e) => setSearchEndDate(e.target.value)}
                    className="bg-white dark:bg-ink border border-stone/30 dark:border-stone/20 rounded-lg px-2 py-1 text-xs text-ink dark:text-off-white outline-none focus:border-olive"
                  />
                </div>

                {/* Quick Presets */}
                <div className="flex items-center gap-1 ml-auto">
                  <button
                    onClick={() => {
                      const today = new Date().toISOString().split('T')[0];
                      setSearchStartDate(today);
                      setSearchEndDate(today);
                    }}
                    className="px-2 py-1 rounded bg-stone/10 dark:bg-stone/20 hover:bg-stone/20 dark:hover:bg-stone/30 text-[10px] text-ink-3 dark:text-slate-light"
                  >
                    Today
                  </button>
                  <button
                    onClick={() => {
                      const end = new Date();
                      const start = new Date();
                      start.setDate(start.getDate() - 7);
                      setSearchStartDate(start.toISOString().split('T')[0]);
                      setSearchEndDate(end.toISOString().split('T')[0]);
                    }}
                    className="px-2 py-1 rounded bg-stone/10 dark:bg-stone/20 hover:bg-stone/20 dark:hover:bg-stone/30 text-[10px] text-ink-3 dark:text-slate-light"
                  >
                    Last 7 Days
                  </button>
                  <button
                    onClick={() => {
                      const end = new Date();
                      const start = new Date();
                      start.setDate(start.getDate() - 30);
                      setSearchStartDate(start.toISOString().split('T')[0]);
                      setSearchEndDate(end.toISOString().split('T')[0]);
                    }}
                    className="px-2 py-1 rounded bg-stone/10 dark:bg-stone/20 hover:bg-stone/20 dark:hover:bg-stone/30 text-[10px] text-ink-3 dark:text-slate-light"
                  >
                    Last 30 Days
                  </button>
                  {(searchStartDate || searchEndDate) && (
                    <button
                      onClick={() => { setSearchStartDate(''); setSearchEndDate(''); }}
                      className="px-2 py-1 rounded bg-red-500/10 text-red-500 hover:bg-red-500/20 text-[10px]"
                    >
                      Reset Dates
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Results Count & Match List Toggle */}
            {(messageSearchQuery.trim() || searchStartDate || searchEndDate) && (
              <div className="space-y-2 pt-1 border-t border-stone/15 dark:border-stone/10">
                <div className="flex items-center justify-between text-[11px] font-mono text-ink-4">
                  <div className="flex items-center gap-2">
                    {isSearchingMessages ? (
                      <div className="flex items-center gap-1.5 text-olive">
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Searching conversation...</span>
                      </div>
                    ) : (
                      <span>
                        Found <strong className="text-ink dark:text-white">{messageSearchResults.length}</strong> matching message{messageSearchResults.length === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>
                  {messageSearchResults.length > 0 && (
                    <button
                      onClick={() => setShowResultsDrawer(!showResultsDrawer)}
                      className="text-olive hover:underline font-semibold"
                    >
                      {showResultsDrawer ? 'Hide Matches' : `Show Matches (${messageSearchResults.length})`}
                    </button>
                  )}
                </div>

                {/* Collapsible Search Matches Summary List */}
                {showResultsDrawer && messageSearchResults.length > 0 && (
                  <div className="max-h-48 overflow-y-auto space-y-1.5 p-1 bg-white dark:bg-ink rounded-xl border border-stone/20 dark:border-stone/15">
                    {messageSearchResults.map((m) => (
                      <div
                        key={m.id}
                        onClick={() => jumpToMessage(m.id)}
                        className={`p-2 rounded-lg hover:bg-stone/10 dark:hover:bg-stone/5 cursor-pointer flex items-start justify-between gap-3 text-xs transition-colors ${highlightedMessageId === m.id ? 'bg-olive/15 dark:bg-olive/20' : ''
                          }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="font-semibold text-ink dark:text-white text-[11px]">{m.senderName}</span>
                            <span className="text-[10px] font-mono text-ink-4">
                              {new Date(m.timestamp).toLocaleDateString()} {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <div className="font-mono text-[11px] text-ink/80 dark:text-off-white/80 line-clamp-2">
                            {m.text || (m.attachments?.length ? '📎 [Attachment]' : '')}
                          </div>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); jumpToMessage(m.id); }}
                          className="px-2 py-1 rounded bg-stone/10 hover:bg-olive hover:text-white text-ink-4 text-[10px] font-mono shrink-0 transition-colors flex items-center gap-1"
                          title="Jump to message in conversation"
                        >
                          <span>Jump</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Message Feed */}
        <div ref={messageFeedRef} className="flex-1 overflow-y-auto min-h-0 p-6 space-y-6">
          {renderMessageFeed()}
          <div ref={messagesEndRef} />
        </div>

        {/* Rich Message Composer */}
        {user?.permissions.includes('send_message') && (
          <div className="p-4 border-t border-stone/30 dark:border-stone/20 bg-fog/30 dark:bg-slate-dark/10 space-y-3 relative shrink-0">

            {/* Mentions Dropdown */}
            {showMentions && (
              <div className="absolute bottom-full left-4 mb-2 w-64 bg-white dark:bg-ink rounded-xl border border-stone/20 shadow-xl overflow-hidden z-50 max-h-48 overflow-y-auto">
                <div className="px-3 py-2 border-b border-stone/10 font-bold text-xs text-ink dark:text-white bg-stone/5">Members</div>
                {teamUsers
                  .filter(u => `${u.first_name}${u.last_name}`.toLowerCase().includes(mentionFilter.toLowerCase()))
                  .map((u, i) => (
                    <button
                      key={u.id}
                      onClick={() => insertMention(u)}
                      className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 ${i === mentionIndex ? 'bg-stone/10 dark:bg-stone/20' : 'hover:bg-stone/5 dark:hover:bg-stone/10'}`}
                    >
                      <div className="w-6 h-6 rounded-md bg-[#556970] text-white flex items-center justify-center text-[10px] font-bold">
                        {u.first_name[0]}{u.last_name[0]}
                      </div>
                      <span className="text-ink dark:text-white font-medium">{u.first_name} {u.last_name}</span>
                    </button>
                  ))}
              </div>
            )}

            {/* Emoji Picker */}
            {showEmojiPicker && (
              <div className="absolute bottom-full left-12 mb-2 z-50 shadow-xl rounded-xl">
                <EmojiPicker onEmojiClick={onEmojiClick} theme={document.documentElement.classList.contains('dark') ? Theme.DARK : Theme.LIGHT} />
              </div>
            )}

            {/* AI Prompt Button & Format Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone/20 dark:border-stone/20 pb-2">
              <button
                onClick={handleAiDraftInComposer}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-olive/15 hover:bg-olive/25 text-[#556970] dark:text-olive font-mono text-xs font-medium transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ctrl+J to draft with Kairos</span>
              </button>

              {showFormatting && (
                <div className="flex items-center gap-1 text-ink-4">
                  <button onClick={() => handleFormatText('bold')} title="Bold" className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><Bold className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleFormatText('italic')} title="Italic" className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><Italic className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleFormatText('underline')} title="Underline" className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><Underline className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleFormatText('strikethrough')} title="Strikethrough" className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><Strikethrough className="w-3.5 h-3.5" /></button>
                  <span className="w-px h-3 bg-stone/30 mx-1" />
                  <button onClick={() => handleFormatText('link')} title="Link" className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><Link2 className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleFormatText('list')} title="Unordered List" className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><List className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleFormatText('list-ordered')} title="Ordered List" className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><ListOrdered className="w-3.5 h-3.5" /></button>
                  <button onClick={() => handleFormatText('code')} title="Code snippet" className="p-1 rounded hover:bg-stone/20 dark:hover:bg-stone/30"><Code className="w-3.5 h-3.5" /></button>
                </div>
              )}
            </div>

            {/* Attachments Preview */}
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {attachments.map((att, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 bg-stone/10 dark:bg-stone/20 rounded-lg border border-stone/20 text-xs text-ink dark:text-white">
                    {att.mimetype.startsWith('image/') ? <ImageIcon className="w-3.5 h-3.5" /> : att.mimetype.startsWith('audio/') ? <Mic className="w-3.5 h-3.5" /> : <FileText className="w-3.5 h-3.5" />}
                    <span className="truncate max-w-[150px]">{att.originalName}</span>
                    <button onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))} className="ml-1 p-0.5 rounded-full hover:bg-stone/20 text-ink/50 hover:text-ink dark:text-white/50">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Textarea Input */}
            <textarea
              ref={composerRef}
              rows={3}
              placeholder={isRecording ? `Recording audio... (${recordingTime}s)` : `Message ${activeDmId ? currentDm?.name : '#' + currentChannel?.name}...`}
              value={isRecording ? '' : composerText}
              disabled={isRecording}
              onChange={handleComposerChange}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !showMentions) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              className="w-full bg-transparent border-0 outline-none text-sm font-body text-ink dark:text-white placeholder:text-ink-4 resize-none disabled:opacity-50"
            />

            {/* Bottom Toolbar & Action buttons */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2 text-ink-4">
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                <button onClick={() => setShowFormatting(!showFormatting)} className={`p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 ${showFormatting ? 'bg-stone/20 dark:bg-stone/30 text-ink dark:text-white' : ''}`} title="Format Text"><Type className="w-4 h-4" /></button>
                <button onClick={() => insertTextAtCursor('@')} className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30" title="Mention Member"><AtSign className="w-4 h-4" /></button>
                <button onClick={() => setShowEmojiPicker(!showEmojiPicker)} className={`p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 ${showEmojiPicker ? 'bg-stone/20 dark:bg-stone/30 text-ink dark:text-white' : ''}`} title="Emoji"><Smile className="w-4 h-4" /></button>
                <button onClick={() => fileInputRef.current?.click()} className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30" title="Upload Image"><ImageIcon className="w-4 h-4" /></button>
                <button onClick={() => fileInputRef.current?.click()} className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30" title="Upload File"><Paperclip className="w-4 h-4" /></button>
                {isRecording ? (
                  <button onClick={stopRecording} className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 flex items-center gap-1 pr-3 shadow-sm" title="Stop Recording"><Square className="w-4 h-4 fill-current" /> <span className="text-xs font-bold font-mono">{recordingTime}s</span></button>
                ) : (
                  <button onClick={startRecording} className="p-1.5 rounded-lg hover:bg-stone/20 dark:hover:bg-stone/30 text-rose-500" title="Record Audio"><Mic className="w-4 h-4" /></button>
                )}
              </div>

              <div className="relative flex items-center">
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!composerText.trim()}
                  className="btn-primary text-xs py-1.5 px-4 gap-1.5 bg-[#556970] hover:bg-[#3E4F55] rounded-r-none border-r border-[#3E4F55] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#556970]"
                >
                  <span>Send</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setShowScheduleMenu(!showScheduleMenu)}
                  disabled={!composerText.trim()}
                  className="btn-primary text-xs py-1.5 px-2 bg-[#556970] hover:bg-[#3E4F55] rounded-l-none disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#556970]"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {showScheduleMenu && (
                  <div className="absolute bottom-full right-0 mb-2 w-56 bg-white dark:bg-ink rounded-xl border border-stone/20 shadow-xl overflow-hidden z-50">
                    <div className="px-3 py-2 border-b border-stone/10 font-bold text-xs text-ink dark:text-white">Schedule message</div>
                    <button onClick={() => handleQuickSchedule('today')} className="w-full text-left px-3 py-2 text-xs hover:bg-stone/5 text-ink dark:text-white">Later today (in 2 hours)</button>
                    <button onClick={() => handleQuickSchedule('tomorrow')} className="w-full text-left px-3 py-2 text-xs hover:bg-stone/5 text-ink dark:text-white">Tomorrow at 09:00</button>
                    <button onClick={() => handleQuickSchedule('monday')} className="w-full text-left px-3 py-2 text-xs hover:bg-stone/5 text-ink dark:text-white">Monday at 09:00</button>
                    <button onClick={() => { setShowScheduleMenu(false); setShowCustomTimeModal(true); }} className="w-full text-left px-3 py-2 text-xs hover:bg-stone/5 font-semibold text-ink dark:text-white">Custom time</button>
                  </div>
                )}
              </div>
            </div>

            {/* Integrations Bar */}
            {showIntegrationBanner && (
              <div className="flex items-center justify-between pt-2 border-t border-stone/20 text-[11px] font-mono text-ink-4">
                <div className="flex items-center gap-2">
                  <span className="uppercase tracking-wider font-semibold">GET CONNECTED</span>
                  <div className="flex items-center gap-1.5 ml-2">
                    <span className="w-5 h-5 rounded bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px]">Δ</span>
                    <span className="w-5 h-5 rounded bg-red-100 text-red-700 flex items-center justify-center font-bold text-[10px]">M</span>
                    <span className="w-5 h-5 rounded bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-[10px]">✦</span>
                    <span className="w-5 h-5 rounded bg-stone-200 text-stone-800 dark:bg-stone-700 dark:text-stone-200 flex items-center justify-center font-bold text-[10px]">N</span>
                  </div>
                </div>
                <button onClick={() => setShowIntegrationBanner(false)} className="hover:text-ink dark:hover:text-off-white">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* COLUMN 3: AI Assistant Right Panel ("Kairos") */}
      {isKairosOpen && (
        <>
          {/* Mobile backdrop for Kairos panel */}
          <div
            className="fixed inset-0 bg-ink/40 z-30 lg:hidden"
            onClick={() => setIsKairosOpen(false)}
          />
          <div className={`
            bg-white dark:bg-[#1A1F22] border-l border-stone/40 dark:border-stone/20 flex flex-col shrink-0 transition-all duration-300
            lg:relative lg:w-80
            fixed top-0 right-0 h-full w-80 z-40 shadow-2xl lg:shadow-none
          `}>
            {/* Header */}
            <div className="p-4 border-b border-stone/30 dark:border-stone/20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-olive" />
                <span className="font-mono text-sm font-bold text-ink dark:text-white">Kairos</span>
              </div>

              <div className="relative">
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="bg-stone/30 dark:bg-stone/20 text-ink dark:text-off-white font-mono text-xs px-2.5 py-1 rounded-lg border-0 outline-none cursor-pointer appearance-none pr-6"
                >
                  <option value="Claude Sonnet 5">Claude Sonnet 5</option>
                  <option value="Gemini Pro 1.5">Gemini Pro 1.5</option>
                  <option value="GPT-4o">GPT-4o</option>
                </select>
                <ChevronDown className="w-3 h-3 text-ink-4 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* AI Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-body">
              {aiChat.map((chat) => (
                <div key={chat.id} className="space-y-1">
                  <div className="flex items-center justify-between font-mono text-[10px] text-ink-4">
                    <span>{chat.sender === 'kairos' ? 'Kairos AI' : 'You'}</span>
                    <span>{chat.timestamp}</span>
                  </div>
                  <div
                    className={`p-3.5 rounded-xl text-xs leading-relaxed ${chat.sender === 'kairos'
                        ? 'bg-stone/30 dark:bg-stone/20 text-ink dark:text-off-white'
                        : 'bg-[#556970] text-white ml-6'
                      }`}
                  >
                    {chat.text}
                  </div>
                  {chat.sender === 'user' && (
                    <div className="flex items-center gap-2 justify-end text-ink-4 pt-0.5">
                      <button className="hover:text-ink dark:hover:text-off-white"><Copy className="w-3 h-3" /></button>
                      <button className="hover:text-ink dark:hover:text-off-white"><RotateCcw className="w-3 h-3" /></button>
                    </div>
                  )}
                </div>
              ))}

              {/* Quick Prompt Suggestions */}
              <div className="pt-2 space-y-2">
                <button
                  onClick={() => handleAiSend('Summarise my unread messages')}
                  className="w-full text-left px-3 py-2 rounded-xl border border-stone/40 dark:border-stone/20 bg-white/50 dark:bg-stone/10 hover:bg-stone/20 transition-colors font-mono text-[11px] text-ink dark:text-off-white"
                >
                  Summarise my unread messages
                </button>
                <button
                  onClick={() => handleAiSend('What needs my attention today?')}
                  className="w-full text-left px-3 py-2 rounded-xl border border-stone/40 dark:border-stone/20 bg-white/50 dark:bg-stone/10 hover:bg-stone/20 transition-colors font-mono text-[11px] text-ink dark:text-off-white"
                >
                  What needs my attention today?
                </button>
                <button
                  onClick={() => handleAiSend('Draft the 2pm debrief agenda')}
                  className="w-full text-left px-3 py-2 rounded-xl border border-stone/40 dark:border-stone/20 bg-white/50 dark:bg-stone/10 hover:bg-stone/20 transition-colors font-mono text-[11px] text-ink dark:text-off-white"
                >
                  Draft the 2pm debrief agenda
                </button>
              </div>

              {/* Channel Context Card */}
              <div className="p-3.5 rounded-xl border border-stone/40 dark:border-stone/20 bg-white/60 dark:bg-stone/10 space-y-2 mt-4">
                <div className="font-mono text-[10px] uppercase tracking-widest text-ink-4 font-semibold">CHANNEL CONTEXT</div>
                <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                  <span className="px-2 py-1 rounded bg-stone/20 text-ink dark:text-off-white">6 active tasks</span>
                  <span className="px-2 py-1 rounded bg-stone/20 text-ink dark:text-off-white">2 PRs open</span>
                  <span className="px-2 py-1 rounded bg-stone/20 text-ink dark:text-off-white">Sprint: Week 12</span>
                  <span className="px-2 py-1 rounded bg-stone/20 text-ink dark:text-off-white">No blockers</span>
                </div>
              </div>
            </div>

            {/* Kairos Input */}
            <div className="p-3 border-t border-stone/30 dark:border-stone/20 bg-white/40 dark:bg-stone/10">
              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder="+ Ask Kairos anything..."
                  value={aiInputText}
                  onChange={(e) => setAiInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAiSend();
                    }
                  }}
                  className="w-full bg-white dark:bg-ink-2 border border-stone/40 dark:border-stone/20 rounded-xl px-3 py-2 pr-9 text-xs font-mono outline-none text-ink dark:text-white placeholder:text-ink-4"
                />
                <button
                  onClick={() => handleAiSend()}
                  className="absolute right-1.5 w-6 h-6 rounded-lg bg-[#556970] text-white flex items-center justify-center hover:bg-[#3E4F55] transition-colors"
                >
                  <Send className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );

  if (!useShell) return mainContent;

  return (
    <DashboardShell user={user} accentColor="bg-olive/20 text-olive-dark" role="Staff" activeNav="messages">
      {mainContent}
    </DashboardShell>
  );
}

export function StaffMessagesDashboard() {
  return <AdminMessagesDashboard useShell={true} requiredRole="staff" />;
}
