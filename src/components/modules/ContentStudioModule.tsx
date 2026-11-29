'use client';

import React, { useState, useMemo } from 'react';
import {
  Film,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ChevronRight,
  ArrowRight,
  Calendar,
  Share2,
  Copy,
  Check,
  Edit2,
  Trash2,
  Sparkles,
  Layers,
} from 'lucide-react';
import { useAkariStore } from '@/lib/data/storage';
import { ContentItem, ContentStatus, ContentType, PlatformType } from '@/types/database';
import { formatDate } from '@/lib/utils/formatters';
import { MobileBottomSheet } from '../mobile/MobileBottomSheet';

const WORKFLOW_STAGES: { status: ContentStatus; label: string; color: string }[] = [
  { status: 'IDEA', label: 'Idea', color: 'var(--text-secondary)' },
  { status: 'PLANNED', label: 'Planned', color: '#5EA2EF' },
  { status: 'SHOT', label: 'Shot', color: '#B49AFF' },
  { status: 'EDITING', label: 'Editing', color: '#EAB66B' },
  { status: 'REVIEW', label: 'Review', color: '#F5A623' },
  { status: 'APPROVED', label: 'Approved', color: '#35C98A' },
  { status: 'SCHEDULED', label: 'Scheduled', color: '#9274FF' },
  { status: 'POSTED', label: 'Posted', color: '#35C98A' },
  { status: 'Revision Required', label: 'Revision', color: '#F07878' },
  { status: 'On Hold', label: 'Hold', color: 'var(--text-muted)' },
  { status: 'Cancelled', label: 'Cancelled', color: '#F07878' },
];

export function ContentStudioModule({
  initialContentId,
  autoOpenAdd,
  onHandledAutoOpen,
}: {
  initialContentId?: string;
  autoOpenAdd?: boolean;
  onHandledAutoOpen?: () => void;
}) {
  const {
    contentItems,
    clients,
    addContentItem,
    updateContentItem,
    updateContentStatus,
    deleteContentItem,
  } = useAkariStore();

  const [selectedStage, setSelectedStage] = useState<string>('All');
  const [selectedClientId, setSelectedClientId] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Detail
  const [selectedItem, setSelectedItem] = useState<ContentItem | null>(() => {
    return initialContentId ? contentItems.find((c) => c.id === initialContentId) || null : null;
  });
  const [isAddModalOpen, setIsAddModalOpen] = useState(Boolean(autoOpenAdd));
  const [copiedCaption, setCopiedCaption] = useState(false);

  // Form State
  const [contentForm, setContentForm] = useState({
    client_id: clients[0]?.id || '',
    title: '',
    description: '',
    content_type: 'Reel' as ContentType,
    platform: 'Instagram' as PlatformType,
    status: 'IDEA' as ContentStatus,
    caption: '',
    hashtags: '#AkariStudios #CinematicReel',
    shoot_date: '',
    editing_deadline: '',
    approval_deadline: '',
    scheduled_date: '',
    scheduled_time: '19:00',
    media_url: '',
    notes: '',
  });

  const handleOpenAdd = () => {
    setContentForm({
      client_id: clients[0]?.id || '',
      title: '',
      description: '',
      content_type: 'Reel',
      platform: 'Instagram',
      status: 'IDEA',
      caption: '',
      hashtags: '#AkariStudios #ReelProduction',
      shoot_date: '',
      editing_deadline: '',
      approval_deadline: '',
      scheduled_date: '',
      scheduled_time: '19:00',
      media_url: '',
      notes: '',
    });
    setIsAddModalOpen(true);
  };

  // Auto open add modal if requested
  React.useEffect(() => {
    if (autoOpenAdd) {
      const timer = setTimeout(() => {
        handleOpenAdd();
        onHandledAutoOpen?.();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [autoOpenAdd, onHandledAutoOpen]);

  const getClient = (clientId: string) => {
    return clients.find((c) => c.id === clientId);
  };

  // Filtered Items
  const filteredItems = useMemo(() => {
    return contentItems.filter((item) => {
      const clientName = getClient(item.client_id)?.name.toLowerCase() || '';
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        clientName.includes(searchQuery.toLowerCase());

      const matchesStage = selectedStage === 'All' || item.status === selectedStage;
      const matchesClient = selectedClientId === 'All' || item.client_id === selectedClientId;

      return matchesSearch && matchesStage && matchesClient;
    });
  }, [contentItems, searchQuery, selectedStage, selectedClientId, clients]);

  // Stage advancement mapping
  const getNextStage = (current: ContentStatus): ContentStatus | null => {
    const progression: Record<ContentStatus, ContentStatus | null> = {
      IDEA: 'PLANNED',
      PLANNED: 'SHOT',
      SHOT: 'EDITING',
      EDITING: 'REVIEW',
      REVIEW: 'APPROVED',
      APPROVED: 'SCHEDULED',
      SCHEDULED: 'POSTED',
      POSTED: null,
      'Revision Required': 'EDITING',
      'On Hold': 'IDEA',
      Cancelled: null,
    };
    return progression[current];
  };

  const handleAdvanceStage = async (item: ContentItem) => {
    const next = getNextStage(item.status);
    if (next) {
      await updateContentStatus(item.id, next);
      if (selectedItem?.id === item.id) {
        setSelectedItem({ ...item, status: next });
      }
    }
  };

  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contentForm.title.trim()) {
      alert('Please enter a content or reel title.');
      return;
    }
    const effectiveClientId = contentForm.client_id || (clients.length > 0 ? clients[0].id : '');
    if (!effectiveClientId) {
      alert('Please add a client before creating content.');
      return;
    }

    await addContentItem({
      ...contentForm,
      client_id: effectiveClientId,
      media_url: contentForm.media_url || undefined,
      shoot_date: contentForm.shoot_date || undefined,
      editing_deadline: contentForm.editing_deadline || undefined,
      approval_deadline: contentForm.approval_deadline || undefined,
      scheduled_date: contentForm.scheduled_date || undefined,
      scheduled_time: contentForm.scheduled_time || undefined,
    });

    setIsAddModalOpen(false);
  };

  const handleCopyCaption = (caption?: string, hashtags?: string) => {
    const text = `${caption || ''}\n\n${hashtags || ''}`.trim();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2000);
    }
  };

  const activeSelectedItem = useMemo(() => {
    if (!selectedItem) return null;
    return contentItems.find((c) => c.id === selectedItem.id) || null;
  }, [selectedItem, contentItems]);

  return (
    <div className="space-y-4 pb-8">
      {/* 1. Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)] tracking-tight">Content Studio</h2>
          <p className="text-xs text-[var(--text-secondary)]">Reel Pipeline & Production Workflow</p>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-3 py-1.5 rounded-xl bg-[#9274FF] text-[#09090B] font-semibold text-xs flex items-center gap-1 active:scale-95 shadow-md shadow-[#9274FF]/20"
        >
          <Plus className="w-3.5 h-3.5" />
          New Reel
        </button>
      </div>

      {/* 2. Client & Search Filters */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search reel title, hooks, clients..."
            className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl pl-9 pr-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[#9274FF] focus:outline-none"
          />
        </div>

        {/* Client selector pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
          <button
            onClick={() => setSelectedClientId('All')}
            className={`px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap border transition-all ${
              selectedClientId === 'All'
                ? 'bg-[#9274FF] text-[#09090B] font-bold border-[#9274FF]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            All Clients ({contentItems.length})
          </button>
          {clients.map((c) => {
            const count = contentItems.filter((item) => item.client_id === c.id).length;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedClientId(c.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap border transition-all flex items-center gap-1.5 ${
                  selectedClientId === c.id
                    ? 'bg-[var(--text-primary)] text-[#09090B] font-bold border-[var(--text-primary)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.brand_color }} />
                <span>{c.name} ({count})</span>
              </button>
            );
          })}
        </div>

        {/* Workflow Stage Horizontal Chips (Kanban Stage Selector) */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
          <button
            onClick={() => setSelectedStage('All')}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold whitespace-nowrap border transition-all ${
              selectedStage === 'All'
                ? 'bg-[var(--border-subtle)] text-[var(--text-primary)] border-[#9274FF]'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            ALL ({contentItems.length})
          </button>
          {WORKFLOW_STAGES.map((st) => {
            const count = contentItems.filter((i) => i.status === st.status).length;
            return (
              <button
                key={st.status}
                onClick={() => setSelectedStage(st.status)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold whitespace-nowrap border transition-all flex items-center gap-1.5 ${
                  selectedStage === st.status
                    ? 'bg-[var(--border-subtle)] text-[var(--text-primary)] border-[#9274FF]'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: st.color }} />
                <span>{st.label}</span>
                <span className="text-[9px] opacity-75 font-mono">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Content Pipeline Cards */}
      <div className="space-y-2.5">
        {filteredItems.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center">
            <Film className="w-8 h-8 text-[var(--text-secondary)] mx-auto mb-2 opacity-50" />
            <p className="text-xs font-semibold text-[var(--text-primary)]">No content in this stage</p>
            <p className="text-[11px] text-[var(--text-secondary)] mt-1">Tap &quot;+ New Reel&quot; to start an idea.</p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const client = getClient(item.client_id);
            const nextStage = getNextStage(item.status);
            const stageMeta = WORKFLOW_STAGES.find((s) => s.status === item.status);

            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#383847] transition-all space-y-3"
              >
                {/* Header info */}
                <div
                  className="flex items-start justify-between cursor-pointer"
                  onClick={() => setSelectedItem(item)}
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: client?.brand_color || '#9274FF' }}
                      />
                      <span className="text-[11px] font-semibold text-[var(--text-secondary)] truncate">
                        {client?.name}
                      </span>
                    </div>
                    <h3 className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                      {item.title}
                    </h3>
                  </div>

                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0"
                    style={{
                      backgroundColor: `${stageMeta?.color || '#9274FF'}15`,
                      borderColor: `${stageMeta?.color || '#9274FF'}40`,
                      color: stageMeta?.color || '#9274FF',
                    }}
                  >
                    {item.status}
                  </span>
                </div>

                {/* Description snippet */}
                {item.description && (
                  <p
                    className="text-[11px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed cursor-pointer"
                    onClick={() => setSelectedItem(item)}
                  >
                    {item.description}
                  </p>
                )}

                {/* Platform & Meta tags */}
                <div className="flex items-center justify-between text-[10px] text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)]/60">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-[#B49AFF] font-medium border border-[var(--border-subtle)]">
                      {item.content_type}
                    </span>
                    <span>{item.platform}</span>
                    {item.scheduled_date && (
                      <span className="text-[#35C98A] font-medium">
                        Slot: {formatDate(item.scheduled_date)}
                      </span>
                    )}
                  </div>

                  {/* Stage Advancement Button */}
                  {nextStage && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAdvanceStage(item);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#9274FF]/20 text-[#B49AFF] hover:bg-[#9274FF]/30 border border-[#9274FF]/40 font-semibold text-[10px] flex items-center gap-1 active:scale-95 transition-all"
                    >
                      <span>Move to {nextStage}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 4. Full Content Item Detail Sheet */}
      <MobileBottomSheet
        isOpen={Boolean(activeSelectedItem)}
        onClose={() => setSelectedItem(null)}
        title={activeSelectedItem?.title}
        subtitle={`${getClient(activeSelectedItem?.client_id || '')?.name} • ${activeSelectedItem?.content_type}`}
        maxHeight="92vh"
      >
        {activeSelectedItem && (
          <div className="space-y-4 text-xs">
            {/* Status Pipeline Step */}
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2">
              <span className="text-[var(--text-secondary)] font-semibold block text-[11px]">Pipeline Stage</span>
              <div className="flex flex-wrap gap-1.5">
                {WORKFLOW_STAGES.map((st) => (
                  <button
                    key={st.status}
                    onClick={() => updateContentStatus(activeSelectedItem.id, st.status)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                      activeSelectedItem.status === st.status
                        ? 'bg-[#9274FF] text-[#09090B] border-[#9274FF]'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Video / Photo Preview Asset */}
            {activeSelectedItem.media_url && (
              <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2 shadow-sm">
                <span className="text-[10px] font-mono font-bold text-[var(--text-secondary)] uppercase tracking-wider block">
                  Produced Media Asset
                </span>
                <div className="overflow-hidden rounded-xl bg-black border border-[var(--border-subtle)] flex items-center justify-center max-h-72">
                  {activeSelectedItem.media_url.endsWith('.mp4') || activeSelectedItem.media_url.endsWith('.webm') ? (
                    <video
                      src={activeSelectedItem.media_url}
                      controls
                      playsInline
                      className="w-full max-h-72 object-contain rounded-xl"
                    />
                  ) : (
                    <img
                      src={activeSelectedItem.media_url}
                      alt={activeSelectedItem.title}
                      className="w-full max-h-72 object-cover rounded-xl"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/logo.png';
                      }}
                    />
                  )}
                </div>
              </div>
            )}

            {/* Hook & Concept Description */}
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5">
              <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block">
                Visual Hook & Core Narrative
              </span>
              <p className="text-[var(--text-primary)] leading-relaxed">
                {activeSelectedItem.description || 'No description added yet.'}
              </p>
            </div>

            {/* Caption & Copy Button */}
            {activeSelectedItem.caption && (
              <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                    Ready Caption
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCaption(activeSelectedItem.caption, activeSelectedItem.hashtags)}
                    className="flex items-center gap-1 text-[11px] text-[#9274FF] hover:underline font-semibold"
                  >
                    {copiedCaption ? <Check className="w-3.5 h-3.5 text-[#35C98A]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedCaption ? 'Copied!' : 'Copy Caption'}
                  </button>
                </div>
                <p className="text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed text-[11px] bg-[var(--bg-elevated)] p-3 rounded-lg border border-[var(--border-subtle)]/60">
                  {activeSelectedItem.caption}
                </p>
                {activeSelectedItem.hashtags && (
                  <p className="text-[#9274FF] font-medium text-[10px]">
                    {activeSelectedItem.hashtags}
                  </p>
                )}
              </div>
            )}

            {/* Deadlines & Dates */}
            <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Shoot Date</span>
                <span className="font-semibold text-[var(--text-primary)]">{formatDate(activeSelectedItem.shoot_date)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Editing Deadline</span>
                <span className="font-semibold text-[var(--text-primary)]">{formatDate(activeSelectedItem.editing_deadline)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Approval Deadline</span>
                <span className="font-semibold text-[var(--text-primary)]">{formatDate(activeSelectedItem.approval_deadline)}</span>
              </div>
              {activeSelectedItem.scheduled_date && (
                <div className="flex items-center justify-between pt-1 border-t border-[var(--border-subtle)]">
                  <span className="text-[#35C98A] font-semibold">Scheduled Publishing</span>
                  <span className="font-bold text-[#35C98A]">
                    {formatDate(activeSelectedItem.scheduled_date)} at {activeSelectedItem.scheduled_time || '18:00'}
                  </span>
                </div>
              )}
            </div>

            {/* Delete button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={async () => {
                  if (confirm(`Delete "${activeSelectedItem.title}"?`)) {
                    await deleteContentItem(activeSelectedItem.id);
                    setSelectedItem(null);
                  }
                }}
                className="w-full py-2.5 rounded-xl bg-[#F07878]/15 border border-[#F07878]/30 text-[#F07878] font-semibold text-xs active:scale-95"
              >
                Delete Content Piece
              </button>
            </div>
          </div>
        )}
      </MobileBottomSheet>

      {/* 5. Create Content Sheet */}
      <MobileBottomSheet
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Reel to Studio Pipeline"
        subtitle="Pitch an idea or log a shoot concept"
      >
        <form onSubmit={handleSaveContent} className="space-y-3 text-xs">
          <div>
            <label className="text-[11px] font-semibold text-[var(--text-secondary)] block mb-1">Client *</label>
            <select
              value={contentForm.client_id}
              onChange={(e) => setContentForm({ ...contentForm, client_id: e.target.value })}
              className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[#9274FF] focus:outline-none"
            >
              {clients.length === 0 ? (
                <option value="">No clients available — Add client first</option>
              ) : (
                clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.business_name})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[var(--text-secondary)] block mb-1">Content / Reel Title *</label>
            <input
              type="text"
              required
              value={contentForm.title}
              onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })}
              placeholder="e.g. 28,800 VPH Escapement Macro"
              className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[#9274FF] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-[var(--text-secondary)] block mb-1">Type</label>
              <select
                value={contentForm.content_type}
                onChange={(e) => setContentForm({ ...contentForm, content_type: e.target.value as ContentType })}
                className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[#9274FF] focus:outline-none"
              >
                <option value="Reel">Reel</option>
                <option value="Carousel">Carousel</option>
                <option value="Static Post">Static Post</option>
                <option value="Story">Story</option>
                <option value="Campaign">Campaign</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[var(--text-secondary)] block mb-1">Platform</label>
              <select
                value={contentForm.platform}
                onChange={(e) => setContentForm({ ...contentForm, platform: e.target.value as PlatformType })}
                className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[#9274FF] focus:outline-none"
              >
                <option value="Instagram">Instagram</option>
                <option value="YouTube Shorts">YouTube Shorts</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Twitter/X">Twitter/X</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[var(--text-secondary)] block mb-1">Initial Status</label>
            <select
              value={contentForm.status}
              onChange={(e) => setContentForm({ ...contentForm, status: e.target.value as ContentStatus })}
              className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[#9274FF] focus:outline-none"
            >
              {WORKFLOW_STAGES.map((st) => (
                <option key={st.status} value={st.status}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[var(--text-secondary)] block mb-1">Hook & Narrative</label>
            <textarea
              rows={2}
              value={contentForm.description}
              onChange={(e) => setContentForm({ ...contentForm, description: e.target.value })}
              placeholder="First 3 seconds hook visual and audio direction..."
              className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[#9274FF] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[var(--text-secondary)] block mb-1">Caption</label>
            <textarea
              rows={2}
              value={contentForm.caption}
              onChange={(e) => setContentForm({ ...contentForm, caption: e.target.value })}
              placeholder="Copywriting for post caption..."
              className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[#9274FF] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[var(--text-secondary)] block mb-1">Hashtags</label>
            <input
              type="text"
              value={contentForm.hashtags}
              onChange={(e) => setContentForm({ ...contentForm, hashtags: e.target.value })}
              placeholder="#AkariStudios #BrandReel"
              className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[#9274FF] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-[var(--text-secondary)] block mb-1">Media Asset URL (Video or Photo)</label>
            <input
              type="text"
              value={contentForm.media_url}
              onChange={(e) => setContentForm({ ...contentForm, media_url: e.target.value })}
              placeholder="e.g. /video.mp4 or Supabase Storage CDN URL"
              className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[#9274FF] focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#9274FF] text-[#09090B] font-bold text-xs active:scale-[0.98] transition-all shadow-md shadow-[#9274FF]/25"
            >
              Add to Studio Pipeline
            </button>
          </div>
        </form>
      </MobileBottomSheet>
    </div>
  );
}
