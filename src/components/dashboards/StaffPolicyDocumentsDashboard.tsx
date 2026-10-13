'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { LegalDocument01Icon } from 'hugeicons-react';
import { toast } from '@/lib/toast';
import Swal from 'sweetalert2';
import { useAuthUser } from './useAuthUser';
import { DashboardShell, LoadingScreen } from './DashboardShell';
import { PolicyItem } from './types';

interface SignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (signature: string) => void;
  policyTitle: string;
  defaultSignature: string;
  signing: boolean;
}

function SignPolicyModal({ isOpen, onClose, onConfirm, policyTitle, defaultSignature, signing }: SignModalProps) {
  const [signature, setSignature] = useState(defaultSignature);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSignature(defaultSignature);
      setError('');
    }
  }, [isOpen, defaultSignature]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signature.trim()) {
      setError('Please type your full name to confirm the signature.');
      return;
    }
    onConfirm(signature.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-6 max-w-md w-full shadow-2xl transition-all">
        <h3 className="font-serif text-xl font-light text-ink dark:text-off-white mb-2">
          E-Signature Confirmation
        </h3>
        <p className="font-body text-sm text-ink-2 dark:text-off-white/80 mb-6 leading-relaxed">
          By signing below, you formally acknowledge that you have read, understood, and agree to adhere to the provisions set forth in <span className="font-semibold text-ink dark:text-white">&ldquo;{policyTitle}&rdquo;</span>.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block font-mono text-xs text-ink-4 uppercase tracking-widest mb-1.5 font-medium">
              Electronic Signature (Full Name)
            </label>
            <input
              type="text"
              value={signature}
              onChange={(e) => { setSignature(e.target.value); if (error) setError(''); }}
              placeholder="Type your full name to sign"
              disabled={signing}
              className="w-full px-4 py-2.5 rounded-lg border border-stone/80 dark:border-stone/30 bg-off-white dark:bg-ink text-ink dark:text-off-white font-serif italic text-base outline-none focus:border-olive transition-colors shadow-xs disabled:opacity-60"
              autoFocus
            />
            {error && <p className="mt-1.5 font-mono text-xs text-red-500">{error}</p>}
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone/20 dark:border-stone/20">
            <button
              type="button"
              onClick={onClose}
              disabled={signing}
              className="px-4 py-2 rounded-lg border border-stone/60 dark:border-stone/30 text-ink-2 dark:text-off-white/80 hover:text-ink dark:hover:text-off-white hover:border-slate font-mono text-xs uppercase tracking-wider transition-colors disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={signing}
              className="px-5 py-2 rounded-lg bg-olive hover:bg-olive-dark text-white font-mono text-xs uppercase tracking-wider font-semibold transition-colors shadow-xs disabled:opacity-60 flex items-center gap-2"
            >
              {signing ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Signing...
                </>
              ) : (
                'Confirm & Sign'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function StaffPolicyDocumentsDashboard() {
  const user = useAuthUser('staff');
  const [policies, setPolicies] = useState<PolicyItem[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const apiBase = (typeof window !== 'undefined' ? '/api' : (process.env.NEXT_PRIVATE_API_URL || 'http://localhost:3002/api')).replace(/\/$/, '');

  const loadStaffPolicies = useCallback(async () => {
    try {
      const token = localStorage.getItem('kaizen_access_token');
      const res = await fetch(`${apiBase}/policies`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success && data.data) {
        setPolicies(data.data);
      }
    } catch (e) {
      console.error('Failed to reload staff policies:', e);
    }
  }, [apiBase]);

  useEffect(() => {
    let isMounted = true;
    const token = localStorage.getItem('kaizen_access_token');
    fetch(`${apiBase}/policies`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        if (isMounted && data.success && data.data) {
          setPolicies(data.data);
          if (data.data.length > 0) {
            setSelectedDocId(data.data[0].id);
          }
        }
      })
      .catch(e => console.error('Failed to load staff policies:', e))
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [apiBase]);

  if (!user) return <LoadingScreen />;

  const activeDoc = policies.find(p => p.id === selectedDocId) || policies[0];
  const readCount = policies.filter(p => p.is_signed).length;
  const pendingSignatures = policies.filter(p => p.requires_signature && !p.is_signed).length;

  // Group policies by category
  const categories = Array.from(new Set(policies.map(p => p.category || 'COMPANY HANDBOOK')));

  const handleOpenSignModal = () => {
    if (!activeDoc) return;
    setIsModalOpen(true);
  };

  const handleConfirmSignature = async (sigText: string) => {
    if (!activeDoc) return;

    setSigning(true);
    try {
      const token = localStorage.getItem('kaizen_access_token');
      const res = await fetch(`${apiBase}/policies/${activeDoc.id}/sign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ signature_text: sigText })
      });
      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        toast.success('Policy Signed', `You have successfully acknowledged "${activeDoc.title}".`);
        Swal.fire({
          icon: 'success',
          title: 'Signature Confirmed!',
          text: `You have acknowledged and signed "${activeDoc.title}".`,
          confirmButtonColor: '#283c28',
          customClass: {
            popup: 'rounded-xl shadow-xl dark:bg-[#1A1F22] dark:text-white dark:border dark:border-stone/20',
            confirmButton: 'font-mono text-xs uppercase tracking-wider font-semibold'
          }
        });
        // Optimistic update: mark policy as signed immediately
        setPolicies(prev => prev.map(p => p.id === activeDoc.id ? { ...p, is_signed: true } : p));
        loadStaffPolicies();
      } else {
        toast.error('Signing Failed', data.message || 'Could not complete your signature. Please try again.');
        Swal.fire({
          icon: 'error',
          title: 'Signing Failed',
          text: data.message || 'Could not complete your signature. Please try again.',
          confirmButtonColor: '#283c28',
          customClass: {
            popup: 'rounded-xl shadow-xl dark:bg-[#1A1F22] dark:text-white dark:border dark:border-stone/20'
          }
        });
      }
    } catch (e) {
      console.error('Signing failed:', e);
      toast.error('Network Error', 'Failed to connect to the server. Please try again.');
    } finally {
      setSigning(false);
    }
  };

  const defaultSignatureText = `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Staff Member';

  return (
    <DashboardShell user={user} accentColor="bg-olive/20 text-olive-dark" role="Staff" activeNav="policies">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Banner */}
        <div className="bg-fog/80 dark:bg-[#1A1F22] border-l-4 border-olive py-3 px-6 rounded-r-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs dark:border-stone/20">
          <span className="font-mono text-xs text-ink-2 dark:text-off-white tracking-wide">
            {readCount} of {policies.length} read · {pendingSignatures} need your signature
          </span>
          {policies.length > 0 && (
            <button
              onClick={() => setSelectedDocId(policies[0].id)}
              className="font-mono text-xs text-olive font-semibold hover:text-olive-dark transition-colors flex items-center gap-1 shrink-0 uppercase tracking-wider"
            >
              START WITH {policies[0].title} <span className="text-sm">→</span>
            </button>
          )}
        </div>

        {/* 2-Column Grid (Documents list vs Document reader) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

          {/* LEFT COLUMN: Categories & Document Cards (lg:col-span-7) */}
          <div className="lg:col-span-7 space-y-6">
            {loading ? (
              <div className="p-8 text-center font-mono text-xs text-ink-4 bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20">
                Loading policy documents...
              </div>
            ) : categories.length === 0 ? (
              <div className="p-8 text-center font-mono text-xs text-ink-4 bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20">
                No policy documents assigned.
              </div>
            ) : (
              categories.map(cat => (
                <div key={cat}>
                  <h2 className="font-mono text-[11px] uppercase tracking-widest text-ink-4 mb-2.5 font-medium flex items-center gap-3 after:h-px after:bg-stone/30 dark:after:bg-stone/20 after:flex-1">
                    {cat}
                  </h2>
                  <div className="space-y-3">
                    {policies.filter(p => (p.category || 'COMPANY HANDBOOK') === cat).map(p => {
                      const isSelected = selectedDocId === p.id;
                      return (
                        <div
                          key={p.id}
                          onClick={() => setSelectedDocId(p.id)}
                          className={`bg-white dark:bg-[#1A1F22] rounded-xl border ${isSelected ? 'border-olive bg-olive/5 dark:bg-olive/10 ring-1 ring-olive/30' : 'border-stone/60 dark:border-stone/20 hover:border-olive/50'} p-4 shadow-xs transition-all cursor-pointer`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="w-9 h-9 rounded-lg bg-fog dark:bg-slate-dark text-ink-4 dark:text-off-white flex items-center justify-center shrink-0">
                                <LegalDocument01Icon className="w-5 h-5" />
                              </div>
                              <div className="min-w-0">
                                <div className="font-body text-sm font-semibold text-ink dark:text-off-white truncate">{p.title}</div>
                                <div className="font-mono text-xs text-ink-4 truncate">
                                  {p.read_time_minutes || 5} min read {p.requires_signature ? '· signature required' : ''}
                                </div>
                              </div>
                            </div>

                            {p.is_signed ? (
                              <span className="bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-mono text-[9px] uppercase px-2.5 py-1 rounded-md font-semibold tracking-wider flex items-center gap-1 shrink-0">
                                SIGNED <span className="font-bold">✓</span>
                              </span>
                            ) : p.requires_signature ? (
                              <span className="bg-red-50 dark:bg-red-950 text-red-600 dark:text-red-400 font-mono text-[9px] uppercase px-2.5 py-1 rounded-md font-semibold tracking-wider shrink-0">
                                SIGN
                              </span>
                            ) : (
                              <span className="bg-fog dark:bg-slate-dark text-ink-4 dark:text-off-white font-mono text-[9px] uppercase px-2.5 py-1 rounded-md font-medium tracking-wider shrink-0">
                                READ
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}

            <p className="font-body italic text-xs text-ink-4 pt-2">
              {readCount} of {policies.length} done — take these at your own pace this week, nothing here is due today.
            </p>
          </div>

          {/* RIGHT COLUMN: Document Detail / Preview Pane (lg:col-span-5) */}
          <div className="lg:col-span-5">
            {activeDoc ? (
              <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-6 shadow-xs sticky top-6 flex flex-col justify-between space-y-6">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-ink-4 mb-2">
                    {activeDoc.category || 'COMPANY HANDBOOK'}
                  </div>
                  <h3 className="font-serif text-2xl font-light text-ink dark:text-off-white mb-2">
                    {activeDoc.title}
                  </h3>
                  <div className="font-mono text-xs text-ink-4 mb-6 pb-4 border-b border-stone/30 dark:border-stone/20">
                    {activeDoc.read_time_minutes || 5} min read
                  </div>

                  <div className="space-y-4 font-body text-sm text-ink/80 dark:text-off-white/80 leading-relaxed whitespace-pre-wrap">
                    <p>{activeDoc.summary || activeDoc.content_markdown}</p>
                    {activeDoc.content_markdown && (
                      <div className="p-4 bg-fog/40 dark:bg-slate-dark/50 rounded-lg text-xs font-mono text-ink-2 dark:text-off-white border border-stone/30 dark:border-stone/20">
                        {activeDoc.content_markdown}
                      </div>
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-3 pt-6 border-t border-stone/30 dark:border-stone/20">
                  {activeDoc.is_signed ? (
                    <div className="w-full bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-mono text-xs px-4 py-3 rounded-lg flex items-center justify-between">
                      <span>Acknowledged &amp; Signed</span>
                      <span className="font-bold">✓</span>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={handleOpenSignModal}
                        disabled={signing}
                        className="flex-1 bg-olive hover:bg-olive-dark text-white font-mono text-xs uppercase tracking-wider px-5 py-2.5 rounded-lg font-medium transition-colors shadow-xs disabled:opacity-60"
                      >
                        ACKNOWLEDGE &amp; SIGN
                      </button>
                      <button className="border border-stone/80 dark:border-stone/30 text-ink/60 dark:text-off-white/60 hover:text-ink dark:hover:text-off-white hover:border-slate font-mono text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg font-medium transition-colors">
                        READ LATER
                      </button>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-[#1A1F22] rounded-xl border border-stone/60 dark:border-stone/20 p-6 text-center font-mono text-xs text-ink-4">
                Select a document to read preview
              </div>
            )}
          </div>

        </div>
      </div>

      <SignPolicyModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmSignature}
        policyTitle={activeDoc?.title || ''}
        defaultSignature={defaultSignatureText}
        signing={signing}
      />
    </DashboardShell>
  );
}
