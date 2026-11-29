'use client';

import React, { useState, useMemo } from 'react';
import {
  Video,
  Plus,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Circle,
  PackageCheck,
  Package,
  Users,
  Search,
  Filter,
  Trash2,
  Edit2,
  CheckSquare,
  AlertTriangle,
} from 'lucide-react';
import { useAkariStore } from '@/lib/data/storage';
import { Shoot, ShootCategory, ShootStatus, ShotItem, EquipmentItem } from '@/types/database';
import { formatDate } from '@/lib/utils/formatters';
import { MobileBottomSheet } from '../mobile/MobileBottomSheet';

export function ShootModule({
  initialShootId,
  autoOpenAdd,
  onHandledAutoOpen,
}: {
  initialShootId?: string;
  autoOpenAdd?: boolean;
  onHandledAutoOpen?: () => void;
}) {
  const {
    shoots,
    clients,
    addShoot,
    updateShoot,
    deleteShoot,
    toggleShotItem,
    toggleEquipmentItem,
  } = useAkariStore();

  const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');
  const [selectedShoot, setSelectedShoot] = useState<Shoot | null>(() => {
    return initialShootId ? shoots.find((s) => s.id === initialShootId) || null : null;
  });

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(Boolean(autoOpenAdd));
  const [editingShoot, setEditingShoot] = useState<Shoot | null>(null);

  // Form State
  const [shootForm, setShootForm] = useState({
    client_id: clients[0]?.id || '',
    title: '',
    shoot_date: '2026-11-30',
    start_time: '10:00',
    end_time: '16:00',
    location: '',
    category: 'Reel Production' as ShootCategory,
    assigned_team: 'Aryan (Lead DP), Dev (Lighting)',
    production_notes: '',
    status: 'Planned' as ShootStatus,
    rawShotList: '360 Turntable Macro 120fps\nHero Reveal Profile Shot\nBehind The Scenes Audio',
    rawEquipmentList: 'Sony FX6 Cinema Camera\n24-70mm f/2.8 GM Lens\nAputure 600d Light Dome\nV-Mount Batteries & Charger',
  });

  const handleOpenAdd = () => {
    setEditingShoot(null);
    setShootForm({
      client_id: clients[0]?.id || '',
      title: '',
      shoot_date: '2026-11-30',
      start_time: '10:00',
      end_time: '16:00',
      location: 'Studio Cyclorama, Akari Studios',
      category: 'Reel Production',
      assigned_team: 'Aryan (Lead DP), Dev (Grip)',
      production_notes: '',
      status: 'Planned',
      rawShotList: 'Hook Visual 0-3s\nProduct Texture Close-up\nCall to Action End Frame',
      rawEquipmentList: 'Sony FX6 Cinema Camera\nPrime Lenses 35mm & 85mm\nWireless Audio Lavs\nGimbal Stabilizer',
    });
    setIsCreateModalOpen(true);
  };

  // Auto open schedule modal if requested
  React.useEffect(() => {
    if (autoOpenAdd) {
      const timer = setTimeout(() => {
        handleOpenAdd();
        onHandledAutoOpen?.();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [autoOpenAdd, onHandledAutoOpen]);

  const handleSaveShoot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shootForm.title.trim()) {
      alert('Please enter a shoot title.');
      return;
    }
    const effectiveClientId = shootForm.client_id || (clients.length > 0 ? clients[0].id : '');
    if (!effectiveClientId) {
      alert('Please add a client before scheduling a shoot.');
      return;
    }

    const shotList: ShotItem[] = shootForm.rawShotList
      .split('\n')
      .filter((s) => s.trim().length > 0)
      .map((title, i) => ({
        id: `shot-${Date.now()}-${i}`,
        title: title.trim(),
        completed: false,
      }));

    const equipmentList: EquipmentItem[] = shootForm.rawEquipmentList
      .split('\n')
      .filter((e) => e.trim().length > 0)
      .map((item, i) => ({
        id: `eq-${Date.now()}-${i}`,
        item: item.trim(),
        packed: false,
      }));

    if (editingShoot) {
      const updated = await updateShoot(editingShoot.id, {
        client_id: effectiveClientId,
        title: shootForm.title,
        shoot_date: shootForm.shoot_date,
        start_time: shootForm.start_time,
        end_time: shootForm.end_time,
        location: shootForm.location,
        category: shootForm.category,
        assigned_team: shootForm.assigned_team,
        production_notes: shootForm.production_notes,
        status: shootForm.status,
      });
      if (selectedShoot?.id === editingShoot.id) {
        setSelectedShoot(updated);
      }
    } else {
      await addShoot({
        client_id: effectiveClientId,
        title: shootForm.title,
        shoot_date: shootForm.shoot_date,
        start_time: shootForm.start_time,
        end_time: shootForm.end_time,
        location: shootForm.location,
        category: shootForm.category,
        assigned_team: shootForm.assigned_team,
        shot_list: shotList,
        equipment_checklist: equipmentList,
        production_notes: shootForm.production_notes,
        status: shootForm.status,
      });
    }

    setIsCreateModalOpen(false);
  };

  const handleStatusChange = async (shootId: string, newStatus: ShootStatus) => {
    const updated = await updateShoot(shootId, { status: newStatus });
    if (selectedShoot && selectedShoot.id === shootId) {
      setSelectedShoot(updated);
    }
  };

  const handleDelete = async (shootId: string, title: string) => {
    if (confirm(`Delete shoot "${title}"?`)) {
      await deleteShoot(shootId);
      if (selectedShoot?.id === shootId) {
        setSelectedShoot(null);
      }
    }
  };

  const getClient = (clientId: string) => {
    return clients.find((c) => c.id === clientId);
  };

  const upcomingShoots = useMemo(() => {
    return shoots.filter((s) => s.status === 'Planned' || s.status === 'Confirmed');
  }, [shoots]);

  const historyShoots = useMemo(() => {
    return shoots.filter((s) => s.status === 'Completed' || s.status === 'Cancelled');
  }, [shoots]);

  const activeSelectedShoot = useMemo(() => {
    if (!selectedShoot) return null;
    return shoots.find((s) => s.id === selectedShoot.id) || null;
  }, [selectedShoot, shoots]);

  return (
    <div className="space-y-4 pb-12">
      {/* 1. Header */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#5EA2EF] animate-pulse" />
            <h2 className="text-sm font-mono font-black tracking-widest text-[var(--text-primary)] uppercase">
              PRODUCTION SHOOTS
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)] font-medium mt-0.5">
            On-Set Checklists & Gear Tracking
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-3.5 py-2 rounded-2xl bg-[var(--accent-primary)] text-[#09090B] font-bold text-xs flex items-center gap-1 active:scale-95 transition-transform shadow-md"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Schedule Shoot</span>
        </button>
      </div>

      {/* 2. Tabs */}
      <div className="flex p-1 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono">
        <button
          type="button"
          onClick={() => setActiveTab('upcoming')}
          className={`flex-1 py-2 rounded-xl font-bold transition-all ${
            activeTab === 'upcoming'
              ? 'bg-[var(--accent-primary)] text-[#09090B] shadow-sm'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          UPCOMING ({upcomingShoots.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2 rounded-xl font-bold transition-all ${
            activeTab === 'history'
              ? 'bg-[var(--accent-primary)] text-[#09090B] shadow-sm'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          COMPLETED ({historyShoots.length})
        </button>
      </div>

      {/* 3. Shoots List */}
      <div className="space-y-3">
        {(activeTab === 'upcoming' ? upcomingShoots : historyShoots).length === 0 ? (
          <div className="p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center">
            <Video className="w-8 h-8 text-[var(--text-secondary)] mx-auto mb-2 opacity-50" />
            <p className="text-xs font-bold text-[var(--text-primary)]">No shoots found in this tab</p>
            <p className="text-[11px] text-[var(--text-secondary)] mt-1">Tap &quot;+ Schedule Shoot&quot; to plan a new shoot.</p>
          </div>
        ) : (
          (activeTab === 'upcoming' ? upcomingShoots : historyShoots).map((shoot) => {
            const client = getClient(shoot.client_id);
            const completedShots = shoot.shot_list.filter((s) => s.completed).length;
            const packedGear = shoot.equipment_checklist.filter((e) => e.packed).length;

            return (
              <div
                key={shoot.id}
                onClick={() => setSelectedShoot(shoot)}
                className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] cursor-pointer transition-all active:scale-[0.99] space-y-3.5 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: client?.brand_color || 'var(--accent-primary)' }}
                      />
                      <span className="text-[11px] font-bold text-[var(--text-secondary)] truncate">
                        {client?.name || 'Studio Client'}
                      </span>
                    </div>
                    <h3 className="text-xs font-bold text-[var(--text-primary)] truncate">
                      {shoot.title}
                    </h3>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                      shoot.status === 'Confirmed'
                        ? 'bg-[var(--color-success)]/15 text-[var(--color-success)] border-[var(--color-success)]/30'
                        : shoot.status === 'Completed'
                        ? 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] border-[var(--accent-primary)]/30'
                        : 'bg-[var(--color-warning)]/15 text-[var(--color-warning)] border-[var(--color-warning)]/30'
                    }`}
                  >
                    {shoot.status}
                  </span>
                </div>

                {/* Date & Location */}
                <div className="flex items-center gap-3 text-[11px] text-[var(--text-secondary)] font-mono">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[var(--accent-primary)]" />
                    {formatDate(shoot.shoot_date)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[var(--accent-primary)]" />
                    {shoot.start_time} - {shoot.end_time}
                  </span>
                </div>

                {/* Progress Indicators */}
                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-[var(--border-subtle)] font-mono">
                  <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <CheckSquare className="w-3.5 h-3.5 text-[var(--color-success)]" />
                    <span>Shots: {completedShots}/{shoot.shot_list.length}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <PackageCheck className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    <span>Gear: {packedGear}/{shoot.equipment_checklist.length}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 4. Shoot Detail Bottom Sheet */}
      <MobileBottomSheet
        isOpen={Boolean(activeSelectedShoot)}
        onClose={() => setSelectedShoot(null)}
        title={activeSelectedShoot?.title}
        subtitle={getClient(activeSelectedShoot?.client_id || '')?.name}
        maxHeight="92vh"
      >
        {activeSelectedShoot && (
          <div className="space-y-4 text-xs">
            {/* Status Quick Switcher */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <span className="text-[var(--text-secondary)] font-bold">Status</span>
              <div className="flex gap-1 font-mono">
                {(['Planned', 'Confirmed', 'Completed', 'Cancelled'] as ShootStatus[]).map((st) => (
                  <button
                    key={st}
                    onClick={() => handleStatusChange(activeSelectedShoot.id, st)}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all ${
                      activeSelectedShoot.status === st
                        ? 'bg-[var(--accent-primary)] text-[#09090B]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Time & Location details */}
            <div className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Date & Time</span>
                <span className="font-bold text-[var(--text-primary)] font-mono">
                  {formatDate(activeSelectedShoot.shoot_date)} ({activeSelectedShoot.start_time} - {activeSelectedShoot.end_time})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-secondary)]">Category</span>
                <span className="font-bold text-[var(--accent-primary)]">{activeSelectedShoot.category}</span>
              </div>
              <div>
                <span className="text-[var(--text-secondary)] block mb-0.5">Location</span>
                <p className="text-[var(--text-primary)] font-semibold leading-snug">{activeSelectedShoot.location}</p>
              </div>
              <div>
                <span className="text-[var(--text-secondary)] block mb-0.5">Assigned Crew</span>
                <p className="text-[var(--text-primary)] font-semibold leading-snug">{activeSelectedShoot.assigned_team}</p>
              </div>
              {activeSelectedShoot.production_notes && (
                <div className="pt-2 border-t border-[var(--border-subtle)]">
                  <span className="text-[var(--text-secondary)] block mb-0.5 font-bold">Production Notes</span>
                  <p className="text-[var(--text-secondary)] italic leading-relaxed">{activeSelectedShoot.production_notes}</p>
                </div>
              )}
            </div>

            {/* Interactive Shot List */}
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <CheckSquare className="w-3.5 h-3.5 text-[var(--color-success)]" />
                  <span className="font-mono font-bold text-[var(--text-primary)] uppercase tracking-wider text-[11px]">
                    Shot List ({activeSelectedShoot.shot_list.filter((s) => s.completed).length}/{activeSelectedShoot.shot_list.length})
                  </span>
                </div>
                <span className="text-[10px] text-[var(--text-secondary)] font-mono">Tap on set</span>
              </div>

              <div className="space-y-1.5">
                {activeSelectedShoot.shot_list.map((shot) => (
                  <div
                    key={shot.id}
                    onClick={() => toggleShotItem(activeSelectedShoot.id, shot.id)}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] cursor-pointer active:scale-[0.99] transition-transform"
                  >
                    {shot.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-[var(--color-success)] shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    )}
                    <span className={`text-xs ${shot.completed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)] font-medium'}`}>
                      {shot.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Equipment Checklist */}
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <PackageCheck className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  <span className="font-mono font-bold text-[var(--text-primary)] uppercase tracking-wider text-[11px]">
                    Gear Checklist ({activeSelectedShoot.equipment_checklist.filter((e) => e.packed).length}/{activeSelectedShoot.equipment_checklist.length})
                  </span>
                </div>
                <span className="text-[10px] text-[var(--text-secondary)] font-mono">Tap to pack</span>
              </div>

              <div className="space-y-1.5">
                {activeSelectedShoot.equipment_checklist.map((eq) => (
                  <div
                    key={eq.id}
                    onClick={() => toggleEquipmentItem(activeSelectedShoot.id, eq.id)}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] cursor-pointer active:scale-[0.99] transition-transform"
                  >
                    {eq.packed ? (
                      <PackageCheck className="w-4 h-4 text-[var(--color-success)] shrink-0" />
                    ) : (
                      <Package className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    )}
                    <span className={`text-xs ${eq.packed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)] font-medium'}`}>
                      {eq.item}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Delete button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => handleDelete(activeSelectedShoot.id, activeSelectedShoot.title)}
                className="w-full py-2.5 rounded-2xl bg-[var(--color-danger)]/15 border border-[var(--color-danger)]/30 text-[var(--color-danger)] font-bold text-xs active:scale-95"
              >
                Delete Shoot Record
              </button>
            </div>
          </div>
        )}
      </MobileBottomSheet>

      {/* 5. Schedule Shoot Modal Sheet */}
      <MobileBottomSheet
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Schedule Production Shoot"
        subtitle="Plan dates, crew, shot list & equipment"
      >
        <form onSubmit={handleSaveShoot} className="space-y-3.5 text-xs">
          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Client *</label>
            <select
              value={shootForm.client_id}
              onChange={(e) => setShootForm({ ...shootForm, client_id: e.target.value })}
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
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Shoot Title *</label>
            <input
              type="text"
              required
              value={shootForm.title}
              onChange={(e) => setShootForm({ ...shootForm, title: e.target.value })}
              placeholder="e.g. Zen Botanicals Autumn Launch"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Date</label>
              <input
                type="date"
                required
                value={shootForm.shoot_date}
                onChange={(e) => setShootForm({ ...shootForm, shoot_date: e.target.value })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Category</label>
              <select
                value={shootForm.category}
                onChange={(e) => setShootForm({ ...shootForm, category: e.target.value as ShootCategory })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="Reel Production">Reel Production</option>
                <option value="Product Photography">Product Photography</option>
                <option value="Brand Story">Brand Story</option>
                <option value="Event Coverage">Event Coverage</option>
                <option value="Client Interview">Client Interview</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Start Time</label>
              <input
                type="time"
                value={shootForm.start_time}
                onChange={(e) => setShootForm({ ...shootForm, start_time: e.target.value })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">End Time</label>
              <input
                type="time"
                value={shootForm.end_time}
                onChange={(e) => setShootForm({ ...shootForm, end_time: e.target.value })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Location</label>
            <input
              type="text"
              value={shootForm.location}
              onChange={(e) => setShootForm({ ...shootForm, location: e.target.value })}
              placeholder="Studio Cyclorama / Client Office / On-Location"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Shot List (one per line)</label>
            <textarea
              rows={3}
              value={shootForm.rawShotList}
              onChange={(e) => setShootForm({ ...shootForm, rawShotList: e.target.value })}
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Equipment Needed (one per line)</label>
            <textarea
              rows={3}
              value={shootForm.rawEquipmentList}
              onChange={(e) => setShootForm({ ...shootForm, rawEquipmentList: e.target.value })}
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[var(--accent-primary)] text-[#09090B] font-bold text-xs active:scale-[0.98] transition-all shadow-md"
            >
              Confirm Shoot Schedule
            </button>
          </div>
        </form>
      </MobileBottomSheet>
    </div>
  );
}
