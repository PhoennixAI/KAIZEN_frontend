import React, { useState, useEffect } from 'react';
import api from '@/lib/api';

interface ConnectStepProps {
  onNext: () => void;
  onBack: () => void;
  info?: any;
}

interface IntegrationRowProps {
  id: string;
  letter: string;
  title: string;
  desc: string;
  isConnected: boolean;
  connectedEmail?: string;
  onConnect: (id: string) => void;
  onDisconnect: (id: string) => void;
}

const IntegrationRow = ({ id, letter, title, desc, isConnected, connectedEmail, onConnect, onDisconnect }: IntegrationRowProps) => {
  const [connecting, setConnecting] = useState(false);

  const handleConnect = async () => {
    if (isConnected) {
      onDisconnect(id);
      return;
    }

    setConnecting(true);
    try {
      await onConnect(id);
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5 sm:py-6">
      <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0">
        <div className="w-10 h-10 rounded bg-[#EAE8E2] dark:bg-ink-2 flex items-center justify-center font-mono text-slate-dark dark:text-slate-light text-lg shadow-xs shrink-0">
          {letter}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-medium text-[15px] truncate">{title}</h4>
            {isConnected && (
              <span className="text-[10px] font-mono bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-semibold">
                Connected {connectedEmail ? `(${connectedEmail})` : ''}
              </span>
            )}
          </div>
          <p className="text-[11px] font-mono text-slate/70 dark:text-slate-light tracking-wide mt-0.5 leading-tight">{desc}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
        {isConnected ? (
          <button 
            onClick={handleConnect}
            className="h-8 px-4 rounded border border-rose-500/30 text-rose-600 dark:text-rose-400 font-mono text-[10px] tracking-widest uppercase hover:bg-rose-500/10 transition-colors"
          >
            Disconnect
          </button>
        ) : (
          <>
            <button 
              onClick={handleConnect}
              disabled={connecting}
              className="h-8 px-4 rounded bg-olive hover:bg-olive-dark text-white font-mono text-[10px] tracking-widest uppercase transition-colors shadow-xs disabled:opacity-50 flex items-center gap-1.5"
            >
              {connecting ? (
                <>
                  <svg className="animate-spin h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Connecting...
                </>
              ) : (
                'Connect Now'
              )}
            </button>
            <button className="h-8 px-3.5 rounded border border-slate/20 text-slate-dark dark:text-slate-light font-mono text-[10px] tracking-widest uppercase hover:bg-slate/5 dark:hover:bg-slate/10 transition-colors">
              Later
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default function ConnectStep({ onNext, onBack, info }: ConnectStepProps) {
  const [integrationsData, setIntegrationsData] = useState<Record<string, { connected: boolean; email?: string }>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchIntegrations = async () => {
    try {
      const res = await api.get('/integrations');
      if (res.data?.success && res.data?.data) {
        setIntegrationsData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch integrations', err);
    }
  };

  useEffect(() => {
    fetchIntegrations();

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_RESULT') {
        if (event.data.status === 'success') {
          fetchIntegrations();
          setErrorMessage(null);
        } else if (event.data.data?.message) {
          setErrorMessage(event.data.data.message);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleConnect = async (id: string) => {
    setErrorMessage(null);
    if (id.startsWith('google_')) {
      try {
        const res = await api.get(`/integrations/google/url?provider=${id}`);
        if (res.data?.success && res.data?.url) {
          const popup = window.open(res.data.url, 'Google OAuth', 'width=550,height=650,top=100,left=100');
          
          // Poll popup window status
          const timer = setInterval(() => {
            if (!popup || popup.closed) {
              clearInterval(timer);
              fetchIntegrations();
            }
          }, 1000);
        }
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Failed to initiate Google OAuth. Ensure GOOGLE_CLIENT_ID is set in .env';
        setErrorMessage(msg);
      }
    } else {
      // Placeholder for other non-Google services
      setIntegrationsData(prev => ({
        ...prev,
        [id]: { connected: true }
      }));
    }
  };

  const handleDisconnect = async (id: string) => {
    setErrorMessage(null);
    try {
      await api.delete(`/integrations/${id}`);
      fetchIntegrations();
    } catch (err) {
      setIntegrationsData(prev => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
    }
  };

  const integrations = [
    { id: 'google_calendar', letter: 'GC', title: 'Google Calendar', desc: 'Event scheduling and calendar availability sync' },
    { id: 'google_drive', letter: 'GD', title: 'Google Drive', desc: 'Document, file storage and team drive sync' },
    { id: 'zoom', letter: 'Z', title: 'Zoom', desc: 'One-click meeting launch' },
    { id: 'slack', letter: 'S', title: 'Slack', desc: 'Channel notifications and instant alerts' },
    { id: 'hubspot', letter: 'Hb', title: 'HubSpot', desc: 'CRM and pipeline sync' },
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full">
      <h1 className="text-3xl sm:text-4xl font-light mb-2">Connect your tools</h1>
      <p className="text-slate-light text-base sm:text-lg mb-6 max-w-[550px] leading-relaxed">
        Connect now for the full experience, or skip — connect any time in Settings → Integrations.
      </p>

      {errorMessage && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 rounded-lg p-4 mb-6 text-xs font-mono leading-relaxed">
          ⚠️ {errorMessage}
        </div>
      )}

      {info?.text && (
        <div className="bg-olive/10 border border-olive/20 rounded-lg p-4 mb-8 text-sm text-ink-2 leading-relaxed">
          {info.text}
        </div>
      )}

      <div className="bg-white dark:bg-[#1C2124] rounded-xl shadow-xs border border-slate/10 dark:border-slate/10 p-5 sm:p-8 mb-10">
        <h4 className="font-mono text-[10px] uppercase tracking-widest text-slate dark:text-slate-light mb-2">Available Integrations</h4>
        
        <div className="space-y-0 divide-y divide-slate/10">
          {integrations.map(item => (
            <IntegrationRow 
              key={item.id}
              id={item.id}
              letter={item.letter} 
              title={item.title} 
              desc={item.desc} 
              isConnected={!!integrationsData[item.id]?.connected}
              connectedEmail={integrationsData[item.id]?.email}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate/10 pt-6 mt-10">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          <button 
            onClick={onNext}
            className="btn-primary px-8 w-full sm:w-auto justify-center"
          >
            Enter Workspace <span>→</span>
          </button>
          <button 
            onClick={onNext}
            className="text-slate hover:text-slate-dark dark:hover:text-slate-light font-body text-sm sm:text-base italic transition-colors text-center w-full sm:w-auto"
          >
            Skip all — connect later
          </button>
        </div>
        
        <button 
          onClick={onBack}
          className="h-10 px-6 rounded-full border border-slate/20 text-slate dark:text-slate-light text-xs font-mono tracking-widest uppercase hover:bg-white dark:hover:bg-ink-2 hover:border-slate/40 transition-all shadow-xs bg-[#F7F6F2] dark:bg-ink-2 w-full sm:w-auto justify-center flex items-center"
        >
          Back
        </button>
      </div>
    </div>
  );
}
