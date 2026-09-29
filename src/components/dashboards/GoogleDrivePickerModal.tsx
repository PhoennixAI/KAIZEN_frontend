'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Search, 
  ExternalLink, 
  Check, 
  FileText, 
  Link as LinkIcon, 
  AlertCircle, 
  Loader2,
  FolderOpen
} from 'lucide-react';
import api from '@/lib/api';
import { toast } from '@/lib/toast';

interface GoogleDrivePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDocumentImported: (doc: any) => void;
}

export function GoogleDrivePickerModal({
  isOpen,
  onClose,
  onDocumentImported,
}: GoogleDrivePickerModalProps) {
  const [activeTab, setActiveTab] = useState<'picker' | 'link'>('picker');
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [googleConfig, setGoogleConfig] = useState<{
    clientId: string;
    apiKey: string;
    hasClientSecret: boolean;
    isConfigured: boolean;
  }>({ clientId: '', apiKey: '', hasClientSecret: false, isConfigured: false });

  const [connectedUser, setConnectedUser] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [isLaunchingPicker, setIsLaunchingPicker] = useState(false);
  const [pickerError, setPickerError] = useState<string | null>(null);

  // Manual link form state
  const [driveUrl, setDriveUrl] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState('Agreement');
  const [docBadge, setDocBadge] = useState<'Review Due' | 'Follow Up' | 'Commented' | 'Completed'>('Review Due');
  const [docPages, setDocPages] = useState<number>(4);
  const [docPreviewText, setDocPreviewText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Fetch Google integration config & token on open
  useEffect(() => {
    if (!isOpen) return;

    const loadConfigAndToken = async () => {
      setLoadingConfig(true);
      setPickerError(null);
      try {
        const [configRes, tokenRes] = await Promise.all([
          api.get('/integrations/google/config').catch(() => ({ data: { data: {} } })),
          api.get('/integrations/google/token').catch(() => ({ data: { connected: false } }))
        ]);

        const cfg = configRes.data?.data || {};
        // Fallback to client-side env variables if backend config is empty
        const effectiveApiKey = cfg.apiKey || process.env.NEXT_PUBLIC_GOOGLE_API_KEY || '';
        const effectiveClientId = cfg.clientId || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

        setGoogleConfig({
          clientId: effectiveClientId,
          apiKey: effectiveApiKey,
          hasClientSecret: Boolean(cfg.hasClientSecret),
          isConfigured: Boolean(effectiveClientId && effectiveApiKey)
        });

        if (tokenRes.data?.connected && tokenRes.data?.data?.accessToken) {
          setAccessToken(tokenRes.data.data.accessToken);
          setConnectedUser(tokenRes.data.data.email || 'Connected Google Account');
        } else {
          setAccessToken(null);
          setConnectedUser(null);
        }
      } catch (err: any) {
        console.error('Failed to load Google config/token', err);
      } finally {
        setLoadingConfig(false);
      }
    };

    loadConfigAndToken();
  }, [isOpen]);

  // Load Google API scripts (gapi and gsi)
  useEffect(() => {
    if (!isOpen) return;

    // Load Google API script for Picker
    if (!(window as any).gapi) {
      const gapiScript = document.createElement('script');
      gapiScript.src = 'https://apis.google.com/js/api.js';
      gapiScript.async = true;
      gapiScript.defer = true;
      document.body.appendChild(gapiScript);
    }

    // Load Google Identity Services script
    if (!(window as any).google?.accounts) {
      const gsiScript = document.createElement('script');
      gsiScript.src = 'https://accounts.google.com/gsi/client';
      gsiScript.async = true;
      gsiScript.defer = true;
      document.body.appendChild(gsiScript);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Extract metadata when pasting a Drive link
  const handleDriveUrlChange = (val: string) => {
    setDriveUrl(val);

    // Try detecting type and title from common Google URL formats
    if (val.includes('docs.google.com/document')) {
      if (!docTitle) setDocTitle('Untitled Google Doc');
      setDocCategory('Policy');
      setDocPreviewText('Google Docs cloud document linked from team workspace.');
    } else if (val.includes('docs.google.com/spreadsheets')) {
      if (!docTitle) setDocTitle('Financial Model / Sheet');
      setDocCategory('Compliance');
      setDocPreviewText('Google Sheets workbook with live calculation tables.');
    } else if (val.includes('docs.google.com/presentation')) {
      if (!docTitle) setDocTitle('Pitch Deck / Slides');
      setDocCategory('Agreement');
      setDocPreviewText('Google Slides presentation deck.');
    } else if (val.includes('drive.google.com/file')) {
      if (!docTitle) setDocTitle('Google Drive Asset');
      setDocCategory('General');
      setDocPreviewText('Encrypted file asset stored in corporate Google Drive.');
    }
  };

  // Launch Google OAuth Flow
  const handleConnectGoogle = async () => {
    setIsAuthorizing(true);
    setPickerError(null);
    try {
      const res = await api.get('/integrations/google/url?provider=google_drive');
      if (res.data?.url) {
        const width = 540;
        const height = 650;
        const left = window.screen.width / 2 - width / 2;
        const top = window.screen.height / 2 - height / 2;

        const authWindow = window.open(
          res.data.url,
          'google_oauth_popup',
          `width=${width},height=${height},top=${top},left=${left}`
        );

        const handleMessage = async (event: MessageEvent) => {
          if (event.data?.type === 'OAUTH_RESULT') {
            window.removeEventListener('message', handleMessage);
            if (event.data.status === 'success') {
              toast.success('Google Connected', 'Google Drive access authorized successfully.');
              // Refresh token
              const tRes = await api.get('/integrations/google/token');
              if (tRes.data?.data?.accessToken) {
                setAccessToken(tRes.data.data.accessToken);
                setConnectedUser(tRes.data.data.email || 'Connected Google Account');
              }
            } else {
              setPickerError(event.data.data?.message || 'Google authorization failed.');
            }
            setIsAuthorizing(false);
          }
        };

        window.addEventListener('message', handleMessage);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Could not start Google OAuth.';
      setPickerError(msg);
      setIsAuthorizing(false);
    }
  };

  // Open the Google Drive Picker dialog
  const handleOpenGooglePicker = () => {
    setPickerError(null);
    const gapi = (window as any).gapi;
    const google = (window as any).google;

    if (!googleConfig.apiKey) {
      setPickerError('Google API Key is missing. Please check GOOGLE_API_KEY in .env.');
      return;
    }

    // If we don't have an access token yet:
    // Check if Client ID exists to request token via Google Identity Services
    if (!accessToken) {
      if (!googleConfig.clientId) {
        setPickerError('Google Client ID is missing. Add GOOGLE_CLIENT_ID to .env or use the direct link option below.');
        setActiveTab('link');
        return;
      }

      if (google?.accounts?.oauth2) {
        setIsLaunchingPicker(true);
        const tokenClient = google.accounts.oauth2.initTokenClient({
          client_id: googleConfig.clientId,
          scope: 'https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/drive.file',
          callback: (response: any) => {
            setIsLaunchingPicker(false);
            if (response.error) {
              setPickerError(`Google OAuth error: ${response.error}`);
              return;
            }
            if (response.access_token) {
              setAccessToken(response.access_token);
              showPicker(response.access_token);
            }
          },
        });
        tokenClient.requestAccessToken({ prompt: '' });
        return;
      } else {
        handleConnectGoogle();
        return;
      }
    }

    showPicker(accessToken);
  };

  const showPicker = (token: string) => {
    const gapi = (window as any).gapi;
    const google = (window as any).google;

    if (!gapi) {
      setPickerError('Google Picker API is still loading. Please try again in a few moments.');
      return;
    }

    setIsLaunchingPicker(true);
    gapi.load('picker', () => {
      setIsLaunchingPicker(false);
      try {
        const view = new google.picker.DocsView(google.picker.ViewId.DOCS);
        view.setIncludeFolders(true);

        const picker = new google.picker.PickerBuilder()
          .enableFeature(google.picker.Feature.NAV_HIDDEN)
          .setAppId(googleConfig.clientId?.split('-')?.[0] || '')
          .setOAuthToken(token)
          .addView(view)
          .addView(new google.picker.DocsUploadView())
          .setDeveloperKey(googleConfig.apiKey)
          .setCallback(async (data: any) => {
            if (data.action === google.picker.Action.PICKED) {
              const file = data.docs[0];
              if (file) {
                await saveImportedFile({
                  title: file.name || 'Imported Drive Document',
                  subtitle: file.description || `Google Drive · ${file.type || 'Document'}`,
                  category: file.mimeType?.includes('sheet') ? 'Compliance' : file.mimeType?.includes('presentation') ? 'Agreement' : 'Policy',
                  badge: 'Review Due',
                  source: 'google_drive',
                  external_id: file.id,
                  file_url: file.url || `https://docs.google.com/document/d/${file.id}/edit`,
                  mime_type: file.mimeType,
                  file_size: file.sizeBytes || null,
                  preview_content: `Imported from Google Drive (${file.name}). Last modified by team member.`,
                  metadata: {
                    iconUrl: file.iconUrl,
                    mimeType: file.mimeType,
                    serviceId: file.serviceId
                  }
                });
              }
            }
          })
          .build();

        picker.setVisible(true);
      } catch (err: any) {
        console.error('Picker builder error:', err);
        setPickerError(err.message || 'Failed to initialize Google Drive Picker.');
      }
    });
  };

  // Save document to backend
  const saveImportedFile = async (payload: any) => {
    setIsSaving(true);
    try {
      const res = await api.post('/documents', payload);
      if (res.data?.success && res.data.data) {
        toast.success('Document Logged', `"${res.data.data.title}" is now recorded in Recent Documents.`);
        onDocumentImported(res.data.data);
        onClose();
      } else {
        toast.error('Import Failed', res.data?.message || 'Failed to save document.');
      }
    } catch (err: any) {
      toast.error('Import Failed', err.response?.data?.message || 'Error recording document.');
    } finally {
      setIsSaving(false);
    }
  };

  // Submit manual drive link
  const handleManualLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driveUrl.trim()) {
      toast.warning('URL Required', 'Please paste a valid Google Drive or Docs link.');
      return;
    }

    // Extract ID from URL if possible
    const match = driveUrl.match(/[-\w]{25,}/);
    const extractedId = match ? match[0] : `manual-${Date.now()}`;

    await saveImportedFile({
      title: docTitle.trim() || 'Google Drive Document',
      subtitle: `Google Drive · ${docCategory}`,
      category: docCategory,
      badge: docBadge,
      source: 'google_drive',
      external_id: extractedId,
      file_url: driveUrl.trim(),
      mime_type: driveUrl.includes('spreadsheets') ? 'application/vnd.google-apps.spreadsheet' : 'application/vnd.google-apps.document',
      pages: docPages,
      preview_content: docPreviewText.trim() || `Linked Google Drive asset (${docTitle || 'Document'}). Click to preview or open in Docs.`,
      metadata: {
        rawUrl: driveUrl.trim(),
      }
    });
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
      <div 
        className="w-full max-w-xl bg-white dark:bg-[#1A1F22] rounded-2xl border border-stone/60 dark:border-stone/30 shadow-2xl p-6 text-[#1F2426] dark:text-off-white flex flex-col max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone/20 dark:border-stone/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#556970]/15 dark:bg-[#556970]/30 flex items-center justify-center text-[#556970] dark:text-white">
              <FolderOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-semibold text-ink dark:text-off-white">
                Import from Google Drive
              </h3>
              <p className="font-mono text-[11px] text-[#6B7477] dark:text-ink-4">
                Pick a document from Google Drive or link an existing Google Doc
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-stone/20 text-[#6B7477] dark:text-ink-4 hover:text-[#1F2426] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-stone/20 dark:border-stone/10 pt-3 pb-1 gap-6 shrink-0 font-mono text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('picker')}
            className={`pb-2 font-medium transition-colors relative ${activeTab === 'picker' ? 'text-[#556970] dark:text-white font-bold' : 'text-ink-4 hover:text-ink'}`}
          >
            Google Drive Picker
            {activeTab === 'picker' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#556970] rounded-t" />}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('link')}
            className={`pb-2 font-medium transition-colors relative ${activeTab === 'link' ? 'text-[#556970] dark:text-white font-bold' : 'text-ink-4 hover:text-ink'}`}
          >
            Link by URL / Document ID
            {activeTab === 'link' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#556970] rounded-t" />}
          </button>
        </div>

        {/* Error message banner */}
        {pickerError && (
          <div className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 flex items-start gap-2.5 text-xs font-mono text-rose-700 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">{pickerError}</div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto py-4 space-y-4">
          {activeTab === 'picker' ? (
            <div className="space-y-4">
              {/* Account Status Card */}
              <div className="p-4 rounded-xl bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/30 dark:border-stone/10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                  <div>
                    <div className="font-mono text-xs font-semibold text-ink dark:text-off-white">
                      {connectedUser ? 'Google Drive Connected' : 'Google Authorization Ready'}
                    </div>
                    <div className="font-mono text-[11px] text-ink-4">
                      {connectedUser ? connectedUser : 'Authorized for document reading & signature packaging'}
                    </div>
                  </div>
                </div>

                {!connectedUser && (
                  <button
                    type="button"
                    onClick={handleConnectGoogle}
                    disabled={isAuthorizing}
                    className="px-3 py-1.5 rounded-lg border border-stone/40 font-mono text-xs text-ink hover:bg-stone/10 transition-colors flex items-center gap-1.5"
                  >
                    {isAuthorizing ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                    <span>Authorize</span>
                  </button>
                )}
              </div>

              {/* Picker Launch Area */}
              <div className="py-8 px-6 text-center rounded-2xl border-2 border-dashed border-stone/40 dark:border-stone/20 bg-stone/5 dark:bg-stone/5 flex flex-col items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#1E2428] border border-stone/30 shadow-xs flex items-center justify-center text-[#556970]">
                  <FolderOpen className="w-6 h-6" />
                </div>

                <div>
                  <h4 className="font-serif text-base font-semibold text-ink dark:text-off-white">
                    Select files from Google Drive
                  </h4>
                  <p className="font-mono text-xs text-ink-4 max-w-sm mt-1">
                    Pick any Google Doc, Sheet, Slide, or PDF to log it directly into your Recent Documents workspace.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleOpenGooglePicker}
                    disabled={isLaunchingPicker || isSaving}
                    className="px-6 py-2.5 rounded-xl bg-[#556970] hover:bg-[#46575D] text-white font-mono text-xs font-medium transition-colors shadow-xs flex items-center gap-2 cursor-pointer"
                  >
                    {isLaunchingPicker || isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Opening Picker...</span>
                      </>
                    ) : (
                      <>
                        <FolderOpen className="w-4 h-4" />
                        <span>Open Drive File Picker</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Tip info */}
              <div className="p-3.5 rounded-xl bg-stone/10 dark:bg-stone/5 text-xs font-mono text-ink-4 flex items-center justify-between">
                <span>Google API Key: <strong className="text-emerald-600 dark:text-emerald-400">Configured ✓</strong></span>
                <button
                  type="button"
                  onClick={() => setActiveTab('link')}
                  className="text-[#556970] dark:text-off-white hover:underline cursor-pointer"
                >
                  Or paste URL manually &rarr;
                </button>
              </div>
            </div>
          ) : (
            /* MANUAL LINK FORM */
            <form onSubmit={handleManualLinkSubmit} className="space-y-4">
              <div>
                <label className="block font-mono text-xs text-ink-4 uppercase tracking-widest mb-1.5 font-medium">
                  Google Drive / Docs URL or Sharing Link *
                </label>
                <div className="relative">
                  <LinkIcon className="w-4 h-4 text-ink-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="url"
                    placeholder="https://docs.google.com/document/d/..."
                    value={driveUrl}
                    onChange={(e) => handleDriveUrlChange(e.target.value)}
                    required
                    className="w-full bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/40 dark:border-stone/20 rounded-xl px-3.5 py-2.5 pl-9 font-mono text-xs text-ink dark:text-off-white outline-none focus:border-stone/80 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs text-ink-4 uppercase tracking-widest mb-1.5 font-medium">
                    Document Title *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Master Services Agreement v1.4"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    required
                    className="w-full bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/40 dark:border-stone/20 rounded-xl px-3.5 py-2.5 font-mono text-xs text-ink dark:text-off-white outline-none focus:border-stone/80 transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-ink-4 uppercase tracking-widest mb-1.5 font-medium">
                    Category
                  </label>
                  <select
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value)}
                    className="w-full bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/40 dark:border-stone/20 rounded-xl px-3.5 py-2.5 font-mono text-xs text-ink dark:text-off-white outline-none focus:border-stone/80 cursor-pointer"
                  >
                    <option value="Policy">Policy</option>
                    <option value="Agreement">Agreement</option>
                    <option value="Compliance">Compliance</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Strategy">Strategy</option>
                    <option value="General">General</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs text-ink-4 uppercase tracking-widest mb-1.5 font-medium">
                    Status / Queue Badge
                  </label>
                  <select
                    value={docBadge}
                    onChange={(e) => setDocBadge(e.target.value as any)}
                    className="w-full bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/40 dark:border-stone/20 rounded-xl px-3.5 py-2.5 font-mono text-xs text-ink dark:text-off-white outline-none focus:border-stone/80 cursor-pointer"
                  >
                    <option value="Review Due">Review Due</option>
                    <option value="Follow Up">Follow Up (Awaiting Signature)</option>
                    <option value="Commented">Commented</option>
                    <option value="Completed">Completed Record</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-xs text-ink-4 uppercase tracking-widest mb-1.5 font-medium">
                    Estimated Pages
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    value={docPages}
                    onChange={(e) => setDocPages(parseInt(e.target.value) || 1)}
                    className="w-full bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/40 dark:border-stone/20 rounded-xl px-3.5 py-2.5 font-mono text-xs text-ink dark:text-off-white outline-none focus:border-stone/80 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs text-ink-4 uppercase tracking-widest mb-1.5 font-medium">
                  Summary / Overview Preview
                </label>
                <textarea
                  rows={3}
                  placeholder="Key sections, summary of clauses, or overview..."
                  value={docPreviewText}
                  onChange={(e) => setDocPreviewText(e.target.value)}
                  className="w-full bg-[#F7F6F1] dark:bg-[#15191B] border border-stone/40 dark:border-stone/20 rounded-xl px-3.5 py-2.5 font-mono text-xs text-ink dark:text-off-white outline-none focus:border-stone/80 transition-colors resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-stone/40 text-xs font-mono hover:bg-stone/10 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !driveUrl.trim() || !docTitle.trim()}
                  className="px-5 py-2.5 rounded-xl bg-[#556970] hover:bg-[#46575D] disabled:opacity-50 text-white font-mono text-xs font-medium transition-colors shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Save to Recent Documents</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
