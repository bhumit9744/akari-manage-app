'use client';

import React, { useState, useMemo } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import {
  Calendar as CalendarIcon,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  Filter,
  Share2,
  Sparkles,
  ExternalLink,
  Edit2,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { useAkariStore } from '@/lib/data/storage';
import { SocialCalendarEvent, ContentType, PlatformType } from '@/types/database';
import { formatDate } from '@/lib/utils/formatters';
import { MobileBottomSheet } from '../mobile/MobileBottomSheet';

export function SocialCalendarModule({
  onSelectContent,
  autoOpenAdd,
  onHandledAutoOpen,
}: {
  onSelectContent?: (contentId: string) => void;
  autoOpenAdd?: boolean;
  onHandledAutoOpen?: () => void;
}) {
  const {
    socialEvents,
    clients,
    contentItems,
    addCalendarEvent,
    updateCalendarEvent,
    markEventPosted,
    deleteCalendarEvent,
  } = useAkariStore();

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [calendarView, setCalendarView] = useState<'month' | 'full' | 'agenda'>('month');
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [selectedClientId, setSelectedClientId] = useState<string>('All');

  // Modals
  const [selectedEvent, setSelectedEvent] = useState<SocialCalendarEvent | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [eventForm, setEventForm] = useState({
    client_id: clients[0]?.id || '',
    title: '',
    platform: 'Instagram' as PlatformType,
    content_type: 'Reel' as ContentType,
    scheduled_date: new Date().toISOString().split('T')[0],
    scheduled_time: '19:00',
    content_id: '',
  });

  const handleOpenAddOnDate = (dateStr?: string) => {
    setEventForm({
      client_id: clients[0]?.id || '',
      title: '',
      platform: 'Instagram',
      content_type: 'Reel',
      scheduled_date: dateStr || selectedDateStr,
      scheduled_time: '19:00',
      content_id: '',
    });
    setIsAddModalOpen(true);
  };

  // Auto open schedule modal if requested
  React.useEffect(() => {
    if (autoOpenAdd) {
      const timer = setTimeout(() => {
        handleOpenAddOnDate();
        onHandledAutoOpen?.();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [autoOpenAdd, onHandledAutoOpen]);

  const getClient = (clientId: string) => {
    return clients.find((c) => c.id === clientId);
  };

  // Filtered Events
  const filteredEvents = useMemo(() => {
    return socialEvents.filter((ev) => {
      const matchesClient = selectedClientId === 'All' || ev.client_id === selectedClientId;
      return matchesClient;
    });
  }, [socialEvents, selectedClientId]);

  // Selected Day Events
  const dayEvents = useMemo(() => {
    return filteredEvents.filter((ev) => ev.scheduled_date === selectedDateStr);
  }, [filteredEvents, selectedDateStr]);

  // FullCalendar Events Mapping
  const fullCalendarEvents = useMemo(() => {
    return filteredEvents.map((ev) => {
      const client = getClient(ev.client_id);
      return {
        id: ev.id,
        title: `${client?.name ? client.name + ': ' : ''}${ev.title}`,
        date: ev.scheduled_date,
        backgroundColor: ev.status === 'Posted' ? '#35C98A' : client?.brand_color || '#B72B25',
        borderColor: 'transparent',
        textColor: '#FFFFFF',
        extendedProps: ev,
      };
    });
  }, [filteredEvents, clients]);

  // Month Grid Calculations
  const monthData = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];
    // Leading empty days
    for (let i = 0; i < firstDayIndex; i++) {
      days.push({ day: null, dateStr: '' });
    }
    // Days in current month
    for (let d = 1; d <= daysInMonth; d++) {
      const monthStr = String(month + 1).padStart(2, '0');
      const dayStr = String(d).padStart(2, '0');
      const dateStr = `${year}-${monthStr}-${dayStr}`;
      days.push({ day: d, dateStr });
    }
    return days;
  }, [currentDate]);

  const monthTitle = useMemo(() => {
    return currentDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  }, [currentDate]);

  const yearStr = useMemo(() => {
    return currentDate.getFullYear().toString();
  }, [currentDate]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventForm.title.trim()) {
      alert('Please enter a post or event title.');
      return;
    }
    const effectiveClientId = eventForm.client_id || (clients.length > 0 ? clients[0].id : '');
    if (!effectiveClientId) {
      alert('Please add a client before scheduling a post.');
      return;
    }

    await addCalendarEvent({
      ...eventForm,
      client_id: effectiveClientId,
      status: 'Scheduled',
    });

    setIsAddModalOpen(false);
  };

  const handleMarkPosted = async (eventId: string) => {
    await markEventPosted(eventId);
    if (selectedEvent?.id === eventId) {
      setSelectedEvent(null);
    }
  };

  return (
    <div className="space-y-4 pb-12">
      {/* 1. CYBER-EDITORIAL HEADER (Image 3 inspired) */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--brand-red)] animate-pulse" />
            <h2 className="text-sm font-mono font-black tracking-widest text-[var(--text-primary)] uppercase">
              CALENDAR // {yearStr}
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)] font-medium mt-0.5">
            Multi-Brand Publishing Timeline
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleOpenAddOnDate()}
          className="px-3.5 py-2 rounded-2xl bg-[var(--accent-primary)] text-[#09090B] font-bold text-xs flex items-center gap-1 active:scale-95 shadow-md transition-transform"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Schedule</span>
        </button>
      </div>

      {/* 2. Client Filter Bar */}
      <div className="flex gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
        <button
          onClick={() => setSelectedClientId('All')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-bold whitespace-nowrap border transition-all ${
            selectedClientId === 'All'
              ? 'bg-[var(--accent-primary)] text-[#09090B] border-[var(--accent-primary)] shadow-sm'
              : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
          }`}
        >
          ALL BRANDS
        </button>
        {clients.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedClientId(c.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-all flex items-center gap-1.5 ${
              selectedClientId === c.id
                ? 'bg-[var(--text-primary)] text-[var(--bg-app)] font-bold border-[var(--text-primary)]'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: c.brand_color }} />
            <span>{c.name}</span>
          </button>
        ))}
      </div>

      {/* 3. View Mode Switcher */}
      <div className="flex p-1 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono">
        <button
          type="button"
          onClick={() => setCalendarView('month')}
          className={`flex-1 py-1.5 rounded-xl font-bold transition-all ${
            calendarView === 'month'
              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm border border-[var(--border-subtle)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          DOT GRID
        </button>
        <button
          type="button"
          onClick={() => setCalendarView('full')}
          className={`flex-1 py-1.5 rounded-xl font-bold transition-all ${
            calendarView === 'full'
              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm border border-[var(--border-subtle)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          FULL CALENDAR
        </button>
        <button
          type="button"
          onClick={() => setCalendarView('agenda')}
          className={`flex-1 py-1.5 rounded-xl font-bold transition-all ${
            calendarView === 'agenda'
              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm border border-[var(--border-subtle)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          AGENDA
        </button>
      </div>

      {/* FullCalendar Interactive View */}
      {calendarView === 'full' && (
        <div className="p-3.5 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden shadow-sm text-xs">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next',
              center: 'title',
              right: 'today',
            }}
            height="auto"
            events={fullCalendarEvents}
            dateClick={(info) => {
              setSelectedDateStr(info.dateStr);
              handleOpenAddOnDate(info.dateStr);
            }}
            eventClick={(info) => {
              const raw = info.event.extendedProps as SocialCalendarEvent;
              setSelectedEvent(raw);
            }}
          />
        </div>
      )}

      {/* 4. Month View (Nothing-phone dot matrix calendar style) */}
      {calendarView === 'month' && (
        <div className="space-y-3">
          {/* Calendar Grid Card */}
          <div className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3.5 shadow-sm">
            {/* Month Navigation */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="w-8 h-8 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h3 className="text-xs font-mono font-black text-[var(--text-primary)] tracking-widest uppercase">
                {monthTitle}
              </h3>
              <button
                type="button"
                onClick={handleNextMonth}
                className="w-8 h-8 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-95"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Days of week header (Dot-matrix inspired M T W T F S S) */}
            <div className="grid grid-cols-7 text-center text-[10px] font-mono font-bold text-[var(--text-muted)]">
              <span>S</span>
              <span>M</span>
              <span>T</span>
              <span>W</span>
              <span>T</span>
              <span>F</span>
              <span>S</span>
            </div>

            {/* Month Days Grid */}
            <div className="grid grid-cols-7 gap-1">
              {monthData.map((d, index) => {
                if (!d.day) {
                  return <div key={`empty-${index}`} className="h-10" />;
                }

                const isSelected = d.dateStr === selectedDateStr;
                const eventsOnThisDay = filteredEvents.filter((e) => e.scheduled_date === d.dateStr);

                return (
                  <button
                    key={d.dateStr}
                    type="button"
                    onClick={() => setSelectedDateStr(d.dateStr)}
                    className={`h-11 rounded-2xl flex flex-col items-center justify-center relative transition-all active:scale-95 ${
                      isSelected
                        ? 'bg-[var(--brand-red)] text-white font-bold shadow-md'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <span className="text-xs font-mono font-semibold">{d.day}</span>
                    {/* Event Dots */}
                    {eventsOnThisDay.length > 0 && (
                      <div className="flex gap-0.5 mt-0.5">
                        {eventsOnThisDay.slice(0, 3).map((ev) => {
                          const client = getClient(ev.client_id);
                          return (
                            <span
                              key={ev.id}
                              className="w-1.5 h-1.5 rounded-full"
                              style={{
                                backgroundColor: isSelected ? '#FFFFFF' : client?.brand_color || 'var(--accent-primary)',
                              }}
                            />
                          );
                        })}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Date Agenda Details */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1 text-xs">
              <span className="font-mono font-bold text-[var(--text-primary)]">
                SLOTS: {formatDate(selectedDateStr)} ({dayEvents.length})
              </span>
              <button
                type="button"
                onClick={() => handleOpenAddOnDate(selectedDateStr)}
                className="text-[11px] text-[var(--accent-primary)] font-bold hover:underline flex items-center gap-0.5"
              >
                + Schedule Slot
              </button>
            </div>

            {dayEvents.length === 0 ? (
              <div className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center text-xs text-[var(--text-secondary)] font-medium">
                No social posts scheduled for this day.
              </div>
            ) : (
              dayEvents.map((ev) => {
                const client = getClient(ev.client_id);
                const isPosted = ev.status === 'Posted';

                return (
                  <div
                    key={ev.id}
                    onClick={() => setSelectedEvent(ev)}
                    className="p-3.5 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between cursor-pointer active:scale-[0.99] transition-transform shadow-sm"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: client?.brand_color || 'var(--accent-primary)' }}
                        />
                        <span className="text-[10px] font-bold text-[var(--text-secondary)]">
                          {client?.name} • {ev.platform}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-[var(--text-primary)] truncate">
                        {ev.title}
                      </h4>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3 text-[var(--accent-primary)]" />
                        <span>{ev.scheduled_time}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                          isPosted
                            ? 'bg-[var(--color-success)]/15 text-[var(--color-success)] border-[var(--color-success)]/30'
                            : 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] border-[var(--accent-primary)]/30'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* 5. Agenda View (Editorial Feed) */}
      {calendarView === 'agenda' && (
        <div className="space-y-2.5">
          {filteredEvents.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)] text-center py-8">No scheduled posts found.</p>
          ) : (
            filteredEvents
              .sort((a, b) => new Date(a.scheduled_date).getTime() - new Date(b.scheduled_date).getTime())
              .map((ev) => {
                const client = getClient(ev.client_id);
                const isPosted = ev.status === 'Posted';

                return (
                  <div
                    key={ev.id}
                    onClick={() => setSelectedEvent(ev)}
                    className="p-3.5 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between cursor-pointer active:scale-[0.99] transition-transform shadow-sm"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: client?.brand_color || 'var(--accent-primary)' }}
                        />
                        <span className="text-[10px] font-bold text-[var(--text-secondary)]">
                          {client?.name}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-[var(--text-primary)] truncate">
                        {ev.title}
                      </h4>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-1 flex items-center gap-2 font-mono">
                        <span>📅 {formatDate(ev.scheduled_date)}</span>
                        <span>⏰ {ev.scheduled_time}</span>
                      </p>
                    </div>

                    <span
                      className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                        isPosted
                          ? 'bg-[var(--color-success)]/15 text-[var(--color-success)] border-[var(--color-success)]/30'
                          : 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] border-[var(--accent-primary)]/30'
                      }`}
                    >
                      {ev.status}
                    </span>
                  </div>
                );
              })
          )}
        </div>
      )}

      {/* 6. Event Detail Bottom Sheet */}
      <MobileBottomSheet
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title}
        subtitle={`${getClient(selectedEvent?.client_id || '')?.name} • ${selectedEvent?.platform}`}
      >
        {selectedEvent && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Publishing Slot</span>
                <span className="font-bold text-[var(--text-primary)] font-mono">
                  {formatDate(selectedEvent.scheduled_date)} at {selectedEvent.scheduled_time}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Content Type</span>
                <span className="font-semibold text-[var(--accent-primary)]">{selectedEvent.content_type}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Platform Status</span>
                <span className="font-semibold text-[var(--color-success)]">{selectedEvent.status}</span>
              </div>
              {selectedEvent.actual_posted_date && (
                <div className="flex items-center justify-between pt-1 border-t border-[var(--border-subtle)]">
                  <span className="text-[var(--color-success)]">Recorded Timestamp</span>
                  <span className="font-mono text-[var(--color-success)] text-[10px]">
                    {new Date(selectedEvent.actual_posted_date).toLocaleString('en-IN')}
                  </span>
                </div>
              )}
            </div>

            {/* Note on manual tracking */}
            <div className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)]">
              Manual Tracking: When you publish via the Instagram app, tap &quot;Mark as Posted&quot; below to stamp the live record into Akari OS.
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-1">
              {selectedEvent.status !== 'Posted' && (
                <button
                  type="button"
                  onClick={() => handleMarkPosted(selectedEvent.id)}
                  className="w-full py-3 rounded-2xl bg-[var(--color-success)] text-[#09090B] font-bold text-xs active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-md"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Mark as Posted (Record Live)
                </button>
              )}

              {selectedEvent.content_id && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectContent?.(selectedEvent.content_id!);
                    setSelectedEvent(null);
                  }}
                  className="w-full py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--accent-primary)] font-semibold text-xs active:scale-95 flex items-center justify-center gap-1.5"
                >
                  View Content Studio Item <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={async () => {
                  if (confirm(`Remove event "${selectedEvent.title}" from calendar?`)) {
                    await deleteCalendarEvent(selectedEvent.id);
                    setSelectedEvent(null);
                  }
                }}
                className="w-full py-2.5 rounded-2xl bg-[var(--color-danger)]/15 border border-[var(--color-danger)]/30 text-[var(--color-danger)] font-semibold text-xs active:scale-95"
              >
                Delete Calendar Entry
              </button>
            </div>
          </div>
        )}
      </MobileBottomSheet>

      {/* 7. Schedule Post Modal Sheet */}
      <MobileBottomSheet
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Schedule Social Post"
        subtitle="Book a calendar publishing slot"
      >
        <form onSubmit={handleSaveEvent} className="space-y-3.5 text-xs">
          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Client *</label>
            <select
              value={eventForm.client_id}
              onChange={(e) => setEventForm({ ...eventForm, client_id: e.target.value })}
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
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
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Post Title *</label>
            <input
              type="text"
              required
              value={eventForm.title}
              onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
              placeholder="e.g. Tourbillon Launch Reel"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Platform</label>
              <select
                value={eventForm.platform}
                onChange={(e) => setEventForm({ ...eventForm, platform: e.target.value as PlatformType })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="Instagram">Instagram</option>
                <option value="YouTube Shorts">YouTube Shorts</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Twitter/X">Twitter/X</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Type</label>
              <select
                value={eventForm.content_type}
                onChange={(e) => setEventForm({ ...eventForm, content_type: e.target.value as ContentType })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="Reel">Reel</option>
                <option value="Carousel">Carousel</option>
                <option value="Static Post">Static Post</option>
                <option value="Story">Story</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Publishing Date</label>
              <input
                type="date"
                required
                value={eventForm.scheduled_date}
                onChange={(e) => setEventForm({ ...eventForm, scheduled_date: e.target.value })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Publishing Time</label>
              <input
                type="time"
                value={eventForm.scheduled_time}
                onChange={(e) => setEventForm({ ...eventForm, scheduled_time: e.target.value })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[var(--accent-primary)] text-[#09090B] font-bold text-xs active:scale-[0.98] transition-all shadow-md"
            >
              Add to Calendar
            </button>
          </div>
        </form>
      </MobileBottomSheet>
    </div>
  );
}
