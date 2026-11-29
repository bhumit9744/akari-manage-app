'use client';

import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Plus,
  Filter,
  Phone,
  Mail,
  MapPin,
  Calendar,
  DollarSign,
  Video,
  Film,
  CheckSquare,
  Edit2,
  Trash2,
  X,
  ChevronRight,
  ExternalLink,
  Briefcase,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useAkariStore } from '@/lib/data/storage';
import { Client, ClientStatus } from '@/types/database';
import { formatINR, formatDate } from '@/lib/utils/formatters';
import { MobileBottomSheet } from '../mobile/MobileBottomSheet';

export function ClientsModule({
  onSelectShoot,
  onSelectContent,
  autoOpenAdd,
  onHandledAutoOpen,
}: {
  onSelectShoot?: (id: string) => void;
  onSelectContent?: (id: string) => void;
  autoOpenAdd?: boolean;
  onHandledAutoOpen?: () => void;
}) {
  const {
    clients,
    projects,
    invoices,
    shoots,
    contentItems,
    socialEvents,
    tasks,
    addClient,
    updateClient,
    deleteClient,
  } = useAkariStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  // Selected client for Profile View (Full Sheet)
  const [viewingClient, setViewingClient] = useState<Client | null>(null);
  const [profileTab, setProfileTab] = useState<'overview' | 'projects' | 'payments' | 'shoots' | 'content' | 'tasks'>('overview');

  // Edit / Add Modal state
  const [isFormOpen, setIsFormOpen] = useState(Boolean(autoOpenAdd));
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    business_name: '',
    contact_person: '',
    phone: '',
    email: '',
    address: '',
    category: 'Fashion & Luxury',
    services: 'Reel Production, Brand Storytelling',
    monthly_retainer: 150000,
    contract_start_date: '2026-11-29',
    contract_end_date: '',
    payment_terms: 'Net 15',
    notes: '',
    status: 'Active' as ClientStatus,
    brand_logo: '✨',
    brand_color: '#9274FF',
  });

  const handleOpenAdd = () => {
    setEditingClient(null);
    setFormData({
      name: '',
      business_name: '',
      contact_person: '',
      phone: '',
      email: '',
      address: '',
      category: 'Fashion & Luxury',
      services: 'Reel Production, Brand Storytelling',
      monthly_retainer: 150000,
      contract_start_date: '2026-11-29',
      contract_end_date: '',
      payment_terms: 'Net 15',
      notes: '',
      status: 'Active',
      brand_logo: '✨',
      brand_color: '#9274FF',
    });
    setIsFormOpen(true);
  };

  // Auto-open add modal if requested
  React.useEffect(() => {
    if (autoOpenAdd) {
      const timer = setTimeout(() => {
        handleOpenAdd();
        onHandledAutoOpen?.();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [autoOpenAdd, onHandledAutoOpen]);

  // Filtered clients
  const filteredClients = useMemo(() => {
    return clients.filter((client) => {
      const matchesSearch =
        client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.business_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.contact_person.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = selectedStatus === 'All' || client.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [clients, searchQuery, selectedStatus]);

  const handleOpenEdit = (client: Client) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      business_name: client.business_name,
      contact_person: client.contact_person,
      phone: client.phone,
      email: client.email,
      address: client.address || '',
      category: client.category,
      services: client.services.join(', '),
      monthly_retainer: client.monthly_retainer,
      contract_start_date: client.contract_start_date,
      contract_end_date: client.contract_end_date || '',
      payment_terms: client.payment_terms,
      notes: client.notes || '',
      status: client.status,
      brand_logo: client.brand_logo || '✨',
      brand_color: client.brand_color || '#9274FF',
    });
    setIsFormOpen(true);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('Please enter a client or brand name.');
      return;
    }
    if (!formData.business_name.trim()) {
      alert('Please enter the registered company or entity name.');
      return;
    }

    const servicesArray = formData.services
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingClient) {
      const updated = await updateClient(editingClient.id, {
        ...formData,
        services: servicesArray,
      });
      if (viewingClient && viewingClient.id === editingClient.id) {
        setViewingClient(updated);
      }
    } else {
      await addClient({
        ...formData,
        services: servicesArray,
      });
    }
    setIsFormOpen(false);
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete client "${name}" and all associated records?`)) {
      await deleteClient(id);
      if (viewingClient?.id === id) {
        setViewingClient(null);
      }
    }
  };

  // Client Details Relations
  const clientProjects = useMemo(() => {
    return viewingClient ? projects.filter((p) => p.client_id === viewingClient.id) : [];
  }, [viewingClient, projects]);

  const clientInvoices = useMemo(() => {
    return viewingClient ? invoices.filter((i) => i.client_id === viewingClient.id) : [];
  }, [viewingClient, invoices]);

  const clientShoots = useMemo(() => {
    return viewingClient ? shoots.filter((s) => s.client_id === viewingClient.id) : [];
  }, [viewingClient, shoots]);

  const clientContent = useMemo(() => {
    return viewingClient ? contentItems.filter((c) => c.client_id === viewingClient.id) : [];
  }, [viewingClient, contentItems]);

  const clientTasks = useMemo(() => {
    return viewingClient ? tasks.filter((t) => t.client_id === viewingClient.id) : [];
  }, [viewingClient, tasks]);

  return (
    <div className="space-y-4 pb-12">
      {/* 1. Header & Quick Add */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] animate-pulse" />
            <h2 className="text-sm font-mono font-black tracking-widest text-[var(--text-primary)] uppercase">
              CLIENT ROSTER
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)] font-medium mt-0.5">
            {clients.length} Retained Brands • Studio Portfolio
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="px-3.5 py-2 rounded-2xl bg-[var(--accent-primary)] text-[#09090B] font-bold text-xs flex items-center gap-1 active:scale-95 transition-transform shadow-md"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Client</span>
        </button>
      </div>

      {/* 2. Search & Filter Bar */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search brands, contacts, categories..."
            className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl pl-10 pr-4 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Status Chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          {['All', 'Active', 'Onboarding', 'Paused', 'Inactive'].map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold whitespace-nowrap border transition-all ${
                selectedStatus === st
                  ? 'bg-[var(--accent-primary)] text-[#09090B] border-[var(--accent-primary)] shadow-sm'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              {st.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Clients List (Luxury CRED-style cards) */}
      <div className="space-y-3">
        {filteredClients.length === 0 ? (
          <div className="p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center">
            <Users className="w-8 h-8 text-[var(--text-secondary)] mx-auto mb-2 opacity-50" />
            <p className="text-xs font-bold text-[var(--text-primary)]">No clients found</p>
            <p className="text-[11px] text-[var(--text-secondary)] mt-1">Try resetting search or status filters.</p>
          </div>
        ) : (
          filteredClients.map((client) => {
            const clientInv = invoices.filter((i) => i.client_id === client.id);
            const pendingInv = clientInv.filter((i) => i.status !== 'Paid');
            const totalOutstanding = pendingInv.reduce((sum, i) => sum + i.outstanding_amount, 0);

            return (
              <div
                key={client.id}
                onClick={() => {
                  setViewingClient(client);
                  setProfileTab('overview');
                }}
                className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] cursor-pointer transition-all active:scale-[0.99] space-y-3.5 shadow-sm"
              >
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center text-lg font-bold border shrink-0 shadow-sm"
                      style={{
                        backgroundColor: `${client.brand_color || '#9274FF'}15`,
                        borderColor: `${client.brand_color || '#9274FF'}40`,
                      }}
                    >
                      {client.brand_logo || client.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[var(--text-primary)] leading-tight">
                        {client.name}
                      </h3>
                      <p className="text-[11px] text-[var(--text-secondary)] leading-snug mt-0.5">
                        {client.business_name}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                      client.status === 'Active'
                        ? 'bg-[var(--color-success)]/15 text-[var(--color-success)] border-[var(--color-success)]/30'
                        : client.status === 'Onboarding'
                        ? 'bg-[#5EA2EF]/15 text-[#5EA2EF] border-[#5EA2EF]/30'
                        : 'bg-[var(--color-warning)]/15 text-[var(--color-warning)] border-[var(--color-warning)]/30'
                    }`}
                  >
                    {client.status}
                  </span>
                </div>

                {/* Key Metrics Strip */}
                <div className="grid grid-cols-2 gap-2 text-xs bg-[var(--bg-elevated)] p-3 rounded-2xl border border-[var(--border-subtle)]">
                  <div>
                    <span className="text-[10px] text-[var(--text-secondary)] block font-medium">Monthly Retainer</span>
                    <span className="font-bold text-[var(--text-primary)] font-mono">
                      {formatINR(client.monthly_retainer)}/mo
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[var(--text-secondary)] block font-medium">Payment Terms</span>
                    <span className="font-bold text-[var(--accent-primary)] font-mono">
                      {client.payment_terms}
                    </span>
                  </div>
                </div>

                {/* Footer details */}
                <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)] pt-1 border-t border-[var(--border-subtle)]">
                  <span>Contact: {client.contact_person}</span>
                  {totalOutstanding > 0 ? (
                    <span className="text-[var(--color-danger)] font-mono font-bold">
                      {formatINR(totalOutstanding)} pending
                    </span>
                  ) : (
                    <span className="text-[var(--color-success)] font-mono font-bold">Account Settled</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 4. Client Detail Bottom Sheet / Fullscreen Profile */}
      <MobileBottomSheet
        isOpen={Boolean(viewingClient)}
        onClose={() => setViewingClient(null)}
        title={viewingClient?.name}
        subtitle={viewingClient?.category}
        maxHeight="92vh"
      >
        {viewingClient && (
          <div className="space-y-4">
            {/* Quick Actions (Call, Mail, Edit, Delete) */}
            <div className="flex items-center gap-2">
              <a
                href={`tel:${viewingClient.phone}`}
                className="flex-1 py-2.5 px-3 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] flex items-center justify-center gap-1.5 active:scale-95 shadow-sm"
              >
                <Phone className="w-3.5 h-3.5 text-[var(--color-success)]" />
                Call
              </a>
              <a
                href={`mailto:${viewingClient.email}`}
                className="flex-1 py-2.5 px-3 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] flex items-center justify-center gap-1.5 active:scale-95 shadow-sm"
              >
                <Mail className="w-3.5 h-3.5 text-[#5EA2EF]" />
                Email
              </a>
              <button
                type="button"
                onClick={() => handleOpenEdit(viewingClient)}
                className="w-10 h-10 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent-primary)] active:scale-95 shadow-sm"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(viewingClient.id, viewingClient.name)}
                className="w-10 h-10 rounded-2xl bg-[var(--color-danger)]/15 border border-[var(--color-danger)]/30 flex items-center justify-center text-[var(--color-danger)] active:scale-95 shadow-sm"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Tabs Navigation */}
            <div className="flex gap-1 overflow-x-auto pb-1 text-xs border-b border-[var(--border-subtle)] no-scrollbar font-mono">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'projects', label: `Projects (${clientProjects.length})` },
                { id: 'payments', label: `Invoices (${clientInvoices.length})` },
                { id: 'shoots', label: `Shoots (${clientShoots.length})` },
                { id: 'content', label: `Reels (${clientContent.length})` },
                { id: 'tasks', label: `Tasks (${clientTasks.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setProfileTab(tab.id as typeof profileTab)}
                  className={`pb-2 px-2.5 text-xs font-bold whitespace-nowrap transition-all border-b-2 -mb-[2px] ${
                    profileTab === tab.id
                      ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB CONTENT */}
            {profileTab === 'overview' && (
              <div className="space-y-3 text-xs">
                {/* Brand & Financial Overview */}
                <div className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Business Name</span>
                    <span className="font-bold text-[var(--text-primary)] text-right">{viewingClient.business_name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Contact Person</span>
                    <span className="font-bold text-[var(--text-primary)]">{viewingClient.contact_person}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Monthly Retainer</span>
                    <span className="font-black font-mono text-[var(--color-success)]">{formatINR(viewingClient.monthly_retainer)}/mo</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Payment Terms</span>
                    <span className="font-bold text-[var(--text-primary)] font-mono">{viewingClient.payment_terms}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Contract Period</span>
                    <span className="text-[var(--text-primary)] font-mono font-medium">
                      {formatDate(viewingClient.contract_start_date)} - {formatDate(viewingClient.contract_end_date) || 'Ongoing'}
                    </span>
                  </div>
                </div>

                {/* Services Provided */}
                <div className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <span className="text-[10px] font-mono font-bold text-[var(--text-secondary)] uppercase tracking-wider block mb-2">
                    Retained Studio Services
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {viewingClient.services.map((svc, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-xl bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold border border-[var(--border-subtle)] text-[11px]"
                      >
                        {svc}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: INVOICES */}
            {profileTab === 'payments' && (
              <div className="space-y-2 text-xs">
                {clientInvoices.length === 0 ? (
                  <p className="text-[var(--text-secondary)] text-center py-4">No invoices recorded for this client.</p>
                ) : (
                  clientInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="p-3 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between"
                    >
                      <div>
                        <span className="font-mono font-bold text-[var(--text-primary)]">{inv.invoice_number}</span>
                        <p className="text-[10px] text-[var(--text-secondary)]">Due {formatDate(inv.due_date)}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-[var(--text-primary)]">{formatINR(inv.amount)}</span>
                        <span className="block text-[9px] uppercase font-mono text-[var(--color-success)]">{inv.status}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB: SHOOTS */}
            {profileTab === 'shoots' && (
              <div className="space-y-2 text-xs">
                {clientShoots.length === 0 ? (
                  <p className="text-[var(--text-secondary)] text-center py-4">No shoots recorded for this client.</p>
                ) : (
                  clientShoots.map((s) => (
                    <div
                      key={s.id}
                      className="p-3 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between"
                    >
                      <div>
                        <h4 className="font-bold text-[var(--text-primary)]">{s.title}</h4>
                        <p className="text-[10px] text-[var(--text-secondary)] font-mono">{formatDate(s.shoot_date)} • {s.location}</p>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]">
                        {s.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB: CONTENT */}
            {profileTab === 'content' && (
              <div className="space-y-2 text-xs">
                {clientContent.length === 0 ? (
                  <p className="text-[var(--text-secondary)] text-center py-4">No content items recorded for this client.</p>
                ) : (
                  clientContent.map((c) => (
                    <div
                      key={c.id}
                      className="p-3 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between"
                    >
                      <div>
                        <h4 className="font-bold text-[var(--text-primary)]">{c.title}</h4>
                        <p className="text-[10px] text-[var(--text-secondary)]">{c.content_type} • {c.platform}</p>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[var(--color-warning)]/15 text-[var(--color-warning)]">
                        {c.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* TAB: TASKS */}
            {profileTab === 'tasks' && (
              <div className="space-y-2 text-xs">
                {clientTasks.length === 0 ? (
                  <p className="text-[var(--text-secondary)] text-center py-4">No tasks recorded for this client.</p>
                ) : (
                  clientTasks.map((t) => (
                    <div
                      key={t.id}
                      className="p-3 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between"
                    >
                      <div>
                        <h4 className="font-bold text-[var(--text-primary)]">{t.title}</h4>
                        <p className="text-[10px] text-[var(--text-secondary)]">Due {formatDate(t.due_date)}</p>
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[var(--color-success)]/15 text-[var(--color-success)]">
                        {t.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </MobileBottomSheet>

      {/* 5. Client Add/Edit Modal Sheet */}
      <MobileBottomSheet
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingClient ? `Edit ${editingClient.name}` : 'New Client Retainer'}
        subtitle="Manage brand profile & commercial terms"
      >
        <form onSubmit={handleSaveForm} className="space-y-3.5 text-xs">
          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Brand Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Lumina Watches"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Company / Legal Entity *</label>
            <input
              type="text"
              required
              value={formData.business_name}
              onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
              placeholder="e.g. Lumina Horology Private Limited"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Contact Person</label>
              <input
                type="text"
                value={formData.contact_person}
                onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                placeholder="Rohan Kapoor"
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Phone</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98200 12345"
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Monthly Retainer (INR) *</label>
              <input
                type="number"
                required
                value={formData.monthly_retainer}
                onChange={(e) => setFormData({ ...formData, monthly_retainer: Number(e.target.value) })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] font-mono focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Payment Terms</label>
              <input
                type="text"
                value={formData.payment_terms}
                onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
                placeholder="Net 15"
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Services (comma separated)</label>
            <input
              type="text"
              value={formData.services}
              onChange={(e) => setFormData({ ...formData, services: e.target.value })}
              placeholder="Reel Production, Brand Storytelling, Social Strategy"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[var(--accent-primary)] text-[#09090B] font-bold text-xs active:scale-[0.98] transition-all shadow-md"
            >
              {editingClient ? 'Update Client Profile' : 'Add Client to Portfolio'}
            </button>
          </div>
        </form>
      </MobileBottomSheet>
    </div>
  );
}
