'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import {
  Client,
  Project,
  Invoice,
  Payment,
  Expense,
  Shoot,
  ContentItem,
  ClientPostingTarget,
  SocialCalendarEvent,
  Task,
  ActivityLog,
  AppSettings,
  ReelBufferMetrics,
  ContentStatus,
  TaskStatus,
} from '@/types/database';
import {
  initialClients,
  initialProjects,
  initialInvoices,
  initialPayments,
  initialExpenses,
  initialShoots,
  initialContentItems,
  initialPostingTargets,
  initialSocialEvents,
  initialTasks,
  initialActivityLogs,
  initialSettings,
} from './seedData';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

const STORAGE_KEY = 'akari_os_clean_v2';

const initialCleanState: AkariStoreState = {
  clients: [],
  projects: [],
  invoices: [],
  payments: [],
  expenses: [],
  shoots: [],
  contentItems: [],
  postingTargets: [],
  socialEvents: [],
  tasks: [],
  activityLogs: [],
  settings: {
    id: 'settings-1',
    agency_name: 'Akari Studios',
    founder_name: 'Bhumit',
    founder_email: 'founder@akaristudios.com',
    founder_phone: '+91 98765 43210',
    edition: 'Founder Edition',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    default_tax_rate: 18,
    notification_reminders: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
};

interface AkariStoreState {
  clients: Client[];
  projects: Project[];
  invoices: Invoice[];
  payments: Payment[];
  expenses: Expense[];
  shoots: Shoot[];
  contentItems: ContentItem[];
  postingTargets: ClientPostingTarget[];
  socialEvents: SocialCalendarEvent[];
  tasks: Task[];
  activityLogs: ActivityLog[];
  settings: AppSettings;
}

interface AkariStoreContextType extends AkariStoreState {
  isLoaded: boolean;
  isSupabaseConnected: boolean;
  // Client CRUD
  addClient: (client: Omit<Client, 'id' | 'created_at' | 'updated_at'>) => Promise<Client>;
  updateClient: (id: string, updates: Partial<Client>) => Promise<Client | null>;
  deleteClient: (id: string) => Promise<boolean>;
  getClientById: (id: string) => Client | undefined;

  // Invoice & Payment CRUD
  addInvoice: (invoice: Omit<Invoice, 'id' | 'created_at' | 'updated_at' | 'amount_paid' | 'outstanding_amount' | 'status'> & { amount_paid?: number }) => Promise<Invoice>;
  updateInvoice: (id: string, updates: Partial<Invoice>) => Promise<Invoice | null>;
  deleteInvoice: (id: string) => Promise<boolean>;
  recordPayment: (payment: Omit<Payment, 'id' | 'created_at'>) => Promise<Payment>;

  // Expense CRUD
  addExpense: (expense: Omit<Expense, 'id' | 'created_at'>) => Promise<Expense>;
  updateExpense: (id: string, updates: Partial<Expense>) => Promise<Expense | null>;
  deleteExpense: (id: string) => Promise<boolean>;

  // Shoot CRUD
  addShoot: (shoot: Omit<Shoot, 'id' | 'created_at' | 'updated_at'>) => Promise<Shoot>;
  updateShoot: (id: string, updates: Partial<Shoot>) => Promise<Shoot | null>;
  deleteShoot: (id: string) => Promise<boolean>;
  toggleShotItem: (shootId: string, shotId: string) => Promise<void>;
  toggleEquipmentItem: (shootId: string, itemId: string) => Promise<void>;

  // Content Item CRUD
  addContentItem: (item: Omit<ContentItem, 'id' | 'created_at' | 'updated_at'>) => Promise<ContentItem>;
  updateContentItem: (id: string, updates: Partial<ContentItem>) => Promise<ContentItem | null>;
  updateContentStatus: (id: string, status: ContentStatus) => Promise<void>;
  deleteContentItem: (id: string) => Promise<boolean>;

  // Posting Target CRUD
  upsertPostingTarget: (target: Omit<ClientPostingTarget, 'id' | 'created_at' | 'updated_at'>) => Promise<ClientPostingTarget>;

  // Social Calendar CRUD
  addCalendarEvent: (event: Omit<SocialCalendarEvent, 'id' | 'created_at' | 'updated_at'>) => Promise<SocialCalendarEvent>;
  updateCalendarEvent: (id: string, updates: Partial<SocialCalendarEvent>) => Promise<SocialCalendarEvent | null>;
  markEventPosted: (id: string, actualDate?: string) => Promise<void>;
  deleteCalendarEvent: (id: string) => Promise<boolean>;

  // Task CRUD
  addTask: (task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => Promise<Task>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<Task | null>;
  toggleTaskStatus: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<boolean>;

  // Settings
  updateSettings: (updates: Partial<AppSettings>) => Promise<void>;
  resetToDemoData: () => Promise<void>;
  clearAllData: () => Promise<void>;
  exportDataJSON: () => string;
  importDataJSON: (json: string) => boolean;

  // Calculated Real Metrics
  metrics: {
    monthlyRevenue: number;
    totalCollected: number;
    pendingPayments: number;
    monthlyExpenses: number;
    netProfit: number;
    activeClientsCount: number;
    activeProjectsCount: number;
    upcomingShootsCount: number;
    reelsScheduledCount: number;
    reelsPostedCount: number;
    reelsAwaitingApprovalCount: number;
    reelBufferMetrics: ReelBufferMetrics[];
  };
}

const AkariStoreContext = createContext<AkariStoreContextType | null>(null);

function generateId(): string {
  return 'ak_' + Math.random().toString(36).substring(2, 9) + '_' + Date.now().toString(36);
}

export function AkariStoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AkariStoreState>(initialCleanState);

  const [isLoaded, setIsLoaded] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Initialize from LocalStorage or Supabase
  useEffect(() => {
    setMounted(true);
    try {
      if (typeof window !== 'undefined') {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          setData((prev) => ({
            ...prev,
            ...parsed,
          }));
        } else {
          // Store clean initial state (no mock data)
          localStorage.setItem(STORAGE_KEY, JSON.stringify(initialCleanState));
        }
      }
    } catch (e) {
      console.warn('LocalStorage error:', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save to LocalStorage whenever data changes
  const persistState = useCallback((newState: AkariStoreState) => {
    setData(newState);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      } catch (err) {
        console.error('Failed to persist to localStorage', err);
      }
    }
  }, []);

  const logActivity = useCallback((action: string, entity_type: string, details: string, entity_id?: string) => {
    const newLog: ActivityLog = {
      id: generateId(),
      action,
      entity_type,
      entity_id,
      details,
      timestamp: new Date().toISOString(),
    };
    setData((prev) => {
      const updatedLogs = [newLog, ...prev.activityLogs].slice(0, 50);
      const next = { ...prev, activityLogs: updatedLogs };
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      }
      return next;
    });
  }, []);

  // ----------------------------------------------------
  // CLIENT CRUD
  // ----------------------------------------------------
  const addClient = useCallback(async (clientData: Omit<Client, 'id' | 'created_at' | 'updated_at'>): Promise<Client> => {
    const newClient: Client = {
      ...clientData,
      id: generateId(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const nextState = {
      ...data,
      clients: [newClient, ...data.clients],
    };
    persistState(nextState);
    logActivity('Client Added', 'Client', `Added new client: ${newClient.name} (${newClient.business_name})`, newClient.id);
    return newClient;
  }, [data, persistState, logActivity]);

  const updateClient = useCallback(async (id: string, updates: Partial<Client>): Promise<Client | null> => {
    const existing = data.clients.find((c) => c.id === id);
    if (!existing) return null;
    const updatedClient: Client = { ...existing, ...updates, updated_at: new Date().toISOString() };
    const nextClients = data.clients.map((c) => (c.id === id ? updatedClient : c));
    persistState({ ...data, clients: nextClients });
    logActivity('Client Updated', 'Client', `Updated client details for ${updatedClient.name}`, id);
    return updatedClient;
  }, [data, persistState, logActivity]);

  const deleteClient = useCallback(async (id: string): Promise<boolean> => {
    const client = data.clients.find((c) => c.id === id);
    if (!client) return false;
    const nextState = {
      ...data,
      clients: data.clients.filter((c) => c.id !== id),
      invoices: data.invoices.filter((i) => i.client_id !== id),
      payments: data.payments.filter((p) => p.client_id !== id),
      shoots: data.shoots.filter((s) => s.client_id !== id),
      contentItems: data.contentItems.filter((c) => c.client_id !== id),
      socialEvents: data.socialEvents.filter((e) => e.client_id !== id),
      tasks: data.tasks.filter((t) => t.client_id !== id),
    };
    persistState(nextState);
    logActivity('Client Removed', 'Client', `Removed client: ${client.name}`, id);
    return true;
  }, [data, persistState, logActivity]);

  const getClientById = useCallback((id: string) => {
    return data.clients.find((c) => c.id === id);
  }, [data.clients]);

  // ----------------------------------------------------
  // INVOICE & PAYMENT CRUD
  // ----------------------------------------------------
  const addInvoice = useCallback(async (invData: Omit<Invoice, 'id' | 'created_at' | 'updated_at' | 'amount_paid' | 'outstanding_amount' | 'status'> & { amount_paid?: number }): Promise<Invoice> => {
    const paid = invData.amount_paid || 0;
    const outstanding = Math.max(0, invData.amount - paid);
    let status: Invoice['status'] = 'Pending';
    if (paid >= invData.amount && invData.amount > 0) status = 'Paid';
    else if (paid > 0) status = 'Partially Paid';

    const newInvoice: Invoice = {
      ...invData,
      id: generateId(),
      amount_paid: paid,
      outstanding_amount: outstanding,
      status,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const nextState = {
      ...data,
      invoices: [newInvoice, ...data.invoices],
    };
    persistState(nextState);
    logActivity('Invoice Created', 'Invoice', `Created invoice #${newInvoice.invoice_number} for ₹${newInvoice.amount.toLocaleString('en-IN')}`, newInvoice.id);
    return newInvoice;
  }, [data, persistState, logActivity]);

  const updateInvoice = useCallback(async (id: string, updates: Partial<Invoice>): Promise<Invoice | null> => {
    const existing = data.invoices.find((i) => i.id === id);
    if (!existing) return null;
    const amount = updates.amount !== undefined ? updates.amount : existing.amount;
    const amount_paid = updates.amount_paid !== undefined ? updates.amount_paid : existing.amount_paid;
    const outstanding = Math.max(0, amount - amount_paid);
    let status = updates.status || existing.status;
    if (amount_paid >= amount && amount > 0) status = 'Paid';
    else if (amount_paid > 0) status = 'Partially Paid';
    else if (new Date(existing.due_date) < new Date()) status = 'Overdue';

    const updatedInv: Invoice = {
      ...existing,
      ...updates,
      amount,
      amount_paid,
      outstanding_amount: outstanding,
      status,
      updated_at: new Date().toISOString(),
    };
    const nextInvoices = data.invoices.map((inv) => (inv.id === id ? updatedInv : inv));
    persistState({ ...data, invoices: nextInvoices });
    logActivity('Invoice Updated', 'Invoice', `Updated invoice #${updatedInv.invoice_number}`, id);
    return updatedInv;
  }, [data, persistState, logActivity]);

  const deleteInvoice = useCallback(async (id: string): Promise<boolean> => {
    const inv = data.invoices.find((i) => i.id === id);
    if (!inv) return false;
    const nextState = {
      ...data,
      invoices: data.invoices.filter((i) => i.id !== id),
      payments: data.payments.filter((p) => p.invoice_id !== id),
    };
    persistState(nextState);
    logActivity('Invoice Deleted', 'Invoice', `Deleted invoice #${inv.invoice_number}`, id);
    return true;
  }, [data, persistState, logActivity]);

  // Strict Rule: Never automatically mark an invoice as paid without recording a payment!
  const recordPayment = useCallback(async (paymentData: Omit<Payment, 'id' | 'created_at'>): Promise<Payment> => {
    const newPayment: Payment = {
      ...paymentData,
      id: generateId(),
      created_at: new Date().toISOString(),
    };

    // Update the invoice
    const updatedInvoices = data.invoices.map((inv) => {
      if (inv.id === paymentData.invoice_id) {
        const newPaid = inv.amount_paid + paymentData.amount;
        const newOutstanding = Math.max(0, inv.amount - newPaid);
        let newStatus: Invoice['status'] = 'Pending';
        if (newPaid >= inv.amount) newStatus = 'Paid';
        else if (newPaid > 0) newStatus = 'Partially Paid';
        return {
          ...inv,
          amount_paid: newPaid,
          outstanding_amount: newOutstanding,
          status: newStatus,
          updated_at: new Date().toISOString(),
        };
      }
      return inv;
    });

    const nextState = {
      ...data,
      payments: [newPayment, ...data.payments],
      invoices: updatedInvoices,
    };
    persistState(nextState);
    logActivity('Payment Recorded', 'Payment', `Recorded ₹${paymentData.amount.toLocaleString('en-IN')} payment via ${paymentData.payment_method}`, newPayment.id);
    return newPayment;
  }, [data, persistState, logActivity]);

  // ----------------------------------------------------
  // EXPENSE CRUD
  // ----------------------------------------------------
  const addExpense = useCallback(async (expenseData: Omit<Expense, 'id' | 'created_at'>): Promise<Expense> => {
    const newExpense: Expense = {
      ...expenseData,
      id: generateId(),
      created_at: new Date().toISOString(),
    };
    persistState({
      ...data,
      expenses: [newExpense, ...data.expenses],
    });
    logActivity('Expense Recorded', 'Expense', `Recorded expense: ${newExpense.title} (₹${newExpense.amount.toLocaleString('en-IN')})`, newExpense.id);
    return newExpense;
  }, [data, persistState, logActivity]);

  const updateExpense = useCallback(async (id: string, updates: Partial<Expense>): Promise<Expense | null> => {
    let updated: Expense | null = null;
    const nextExpenses = data.expenses.map((exp) => {
      if (exp.id === id) {
        updated = { ...exp, ...updates };
        return updated;
      }
      return exp;
    });
    if (updated) {
      persistState({ ...data, expenses: nextExpenses });
    }
    return updated;
  }, [data, persistState]);

  const deleteExpense = useCallback(async (id: string): Promise<boolean> => {
    persistState({
      ...data,
      expenses: data.expenses.filter((e) => e.id !== id),
    });
    return true;
  }, [data, persistState]);

  // ----------------------------------------------------
  // SHOOT CRUD
  // ----------------------------------------------------
  const addShoot = useCallback(async (shootData: Omit<Shoot, 'id' | 'created_at' | 'updated_at'>): Promise<Shoot> => {
    const newShoot: Shoot = {
      ...shootData,
      id: generateId(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    persistState({
      ...data,
      shoots: [newShoot, ...data.shoots],
    });
    logActivity('Shoot Created', 'Shoot', `Created shoot "${newShoot.title}" for ${newShoot.shoot_date}`, newShoot.id);
    return newShoot;
  }, [data, persistState, logActivity]);

  const updateShoot = useCallback(async (id: string, updates: Partial<Shoot>): Promise<Shoot | null> => {
    const existing = data.shoots.find((s) => s.id === id);
    if (!existing) return null;
    const updated: Shoot = { ...existing, ...updates, updated_at: new Date().toISOString() };
    const nextShoots = data.shoots.map((s) => (s.id === id ? updated : s));
    persistState({ ...data, shoots: nextShoots });
    logActivity('Shoot Updated', 'Shoot', `Updated shoot "${updated.title}"`, id);
    return updated;
  }, [data, persistState, logActivity]);

  const deleteShoot = useCallback(async (id: string): Promise<boolean> => {
    persistState({
      ...data,
      shoots: data.shoots.filter((s) => s.id !== id),
    });
    return true;
  }, [data, persistState]);

  const toggleShotItem = useCallback(async (shootId: string, shotId: string) => {
    const nextShoots = data.shoots.map((s) => {
      if (s.id === shootId) {
        const nextList = s.shot_list.map((item) =>
          item.id === shotId ? { ...item, completed: !item.completed } : item
        );
        return { ...s, shot_list: nextList, updated_at: new Date().toISOString() };
      }
      return s;
    });
    persistState({ ...data, shoots: nextShoots });
  }, [data, persistState]);

  const toggleEquipmentItem = useCallback(async (shootId: string, itemId: string) => {
    const nextShoots = data.shoots.map((s) => {
      if (s.id === shootId) {
        const nextList = s.equipment_checklist.map((item) =>
          item.id === itemId ? { ...item, packed: !item.packed } : item
        );
        return { ...s, equipment_checklist: nextList, updated_at: new Date().toISOString() };
      }
      return s;
    });
    persistState({ ...data, shoots: nextShoots });
  }, [data, persistState]);

  // ----------------------------------------------------
  // CONTENT ITEM CRUD
  // ----------------------------------------------------
  const addContentItem = useCallback(async (itemData: Omit<ContentItem, 'id' | 'created_at' | 'updated_at'>): Promise<ContentItem> => {
    const newItem: ContentItem = {
      ...itemData,
      id: generateId(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    persistState({
      ...data,
      contentItems: [newItem, ...data.contentItems],
    });
    logActivity('Content Created', 'ContentItem', `Created content item "${newItem.title}" in status ${newItem.status}`, newItem.id);
    return newItem;
  }, [data, persistState, logActivity]);

  const updateContentItem = useCallback(async (id: string, updates: Partial<ContentItem>): Promise<ContentItem | null> => {
    let updated: ContentItem | null = null;
    const nextItems = data.contentItems.map((item) => {
      if (item.id === id) {
        updated = { ...item, ...updates, updated_at: new Date().toISOString() };
        return updated;
      }
      return item;
    });
    if (updated) {
      persistState({ ...data, contentItems: nextItems });
    }
    return updated;
  }, [data, persistState]);

  const updateContentStatus = useCallback(async (id: string, newStatus: ContentStatus) => {
    let updatedTitle = '';
    const nextItems = data.contentItems.map((item) => {
      if (item.id === id) {
        updatedTitle = item.title;
        const now = new Date().toISOString();
        const updates: Partial<ContentItem> = {
          status: newStatus,
          updated_at: now,
        };
        if (newStatus === 'POSTED' && !item.actual_publishing_date) {
          updates.actual_publishing_date = now.split('T')[0];
        }
        return { ...item, ...updates };
      }
      return item;
    });
    persistState({ ...data, contentItems: nextItems });
    logActivity('Content Status Changed', 'ContentItem', `Moved "${updatedTitle}" to ${newStatus}`, id);
  }, [data, persistState, logActivity]);

  const deleteContentItem = useCallback(async (id: string): Promise<boolean> => {
    persistState({
      ...data,
      contentItems: data.contentItems.filter((c) => c.id !== id),
      socialEvents: data.socialEvents.filter((e) => e.content_id !== id),
    });
    return true;
  }, [data, persistState]);

  // ----------------------------------------------------
  // POSTING TARGETS
  // ----------------------------------------------------
  const upsertPostingTarget = useCallback(async (targetData: Omit<ClientPostingTarget, 'id' | 'created_at' | 'updated_at'>): Promise<ClientPostingTarget> => {
    const existing = data.postingTargets.find((t) => t.client_id === targetData.client_id);
    let target: ClientPostingTarget;
    if (existing) {
      target = { ...existing, ...targetData, updated_at: new Date().toISOString() };
      persistState({
        ...data,
        postingTargets: data.postingTargets.map((t) => (t.id === existing.id ? target : t)),
      });
    } else {
      target = {
        ...targetData,
        id: generateId(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      persistState({
        ...data,
        postingTargets: [...data.postingTargets, target],
      });
    }
    return target;
  }, [data, persistState]);

  // ----------------------------------------------------
  // SOCIAL CALENDAR CRUD
  // ----------------------------------------------------
  const addCalendarEvent = useCallback(async (eventData: Omit<SocialCalendarEvent, 'id' | 'created_at' | 'updated_at'>): Promise<SocialCalendarEvent> => {
    const newEvent: SocialCalendarEvent = {
      ...eventData,
      id: generateId(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    persistState({
      ...data,
      socialEvents: [newEvent, ...data.socialEvents],
    });
    logActivity('Calendar Event Added', 'SocialCalendar', `Scheduled post "${newEvent.title}" for ${newEvent.scheduled_date} at ${newEvent.scheduled_time}`, newEvent.id);
    return newEvent;
  }, [data, persistState, logActivity]);

  const updateCalendarEvent = useCallback(async (id: string, updates: Partial<SocialCalendarEvent>): Promise<SocialCalendarEvent | null> => {
    let updated: SocialCalendarEvent | null = null;
    const nextEvents = data.socialEvents.map((e) => {
      if (e.id === id) {
        updated = { ...e, ...updates, updated_at: new Date().toISOString() };
        return updated;
      }
      return e;
    });
    if (updated) {
      persistState({ ...data, socialEvents: nextEvents });
    }
    return updated;
  }, [data, persistState]);

  const markEventPosted = useCallback(async (id: string, actualDate?: string) => {
    const dateStr = actualDate || new Date().toISOString();
    let contentIdToUpdate: string | undefined;
    const nextEvents = data.socialEvents.map((e) => {
      if (e.id === id) {
        contentIdToUpdate = e.content_id;
        return {
          ...e,
          status: 'Posted' as const,
          actual_posted_date: dateStr,
          updated_at: new Date().toISOString(),
        };
      }
      return e;
    });

    // If tied to content item, mark content item as POSTED as well
    let nextContent = data.contentItems;
    if (contentIdToUpdate) {
      nextContent = data.contentItems.map((c) =>
        c.id === contentIdToUpdate
          ? { ...c, status: 'POSTED' as ContentStatus, actual_publishing_date: dateStr.split('T')[0], updated_at: new Date().toISOString() }
          : c
      );
    }

    persistState({
      ...data,
      socialEvents: nextEvents,
      contentItems: nextContent,
    });
    logActivity('Post Published', 'SocialCalendar', `Marked event #${id} as Posted on ${dateStr}`, id);
  }, [data, persistState, logActivity]);

  const deleteCalendarEvent = useCallback(async (id: string): Promise<boolean> => {
    persistState({
      ...data,
      socialEvents: data.socialEvents.filter((e) => e.id !== id),
    });
    return true;
  }, [data, persistState]);

  // ----------------------------------------------------
  // TASK CRUD
  // ----------------------------------------------------
  const addTask = useCallback(async (taskData: Omit<Task, 'id' | 'created_at' | 'updated_at'>): Promise<Task> => {
    const newTask: Task = {
      ...taskData,
      id: generateId(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    persistState({
      ...data,
      tasks: [newTask, ...data.tasks],
    });
    logActivity('Task Created', 'Task', `Created task: ${newTask.title}`, newTask.id);
    return newTask;
  }, [data, persistState, logActivity]);

  const updateTask = useCallback(async (id: string, updates: Partial<Task>): Promise<Task | null> => {
    let updated: Task | null = null;
    const nextTasks = data.tasks.map((t) => {
      if (t.id === id) {
        updated = { ...t, ...updates, updated_at: new Date().toISOString() };
        return updated;
      }
      return t;
    });
    if (updated) {
      persistState({ ...data, tasks: nextTasks });
    }
    return updated;
  }, [data, persistState]);

  const toggleTaskStatus = useCallback(async (id: string) => {
    const nextTasks: Task[] = data.tasks.map((t) => {
      if (t.id === id) {
        const nextStatus: TaskStatus = t.status === 'Done' ? 'To Do' : 'Done';
        return { ...t, status: nextStatus, updated_at: new Date().toISOString() };
      }
      return t;
    });
    persistState({ ...data, tasks: nextTasks });
  }, [data, persistState]);

  const deleteTask = useCallback(async (id: string): Promise<boolean> => {
    persistState({
      ...data,
      tasks: data.tasks.filter((t) => t.id !== id),
    });
    return true;
  }, [data, persistState]);

  // ----------------------------------------------------
  // SETTINGS & BACKUP
  // ----------------------------------------------------
  const updateSettings = useCallback(async (updates: Partial<AppSettings>) => {
    const nextSettings = { ...data.settings, ...updates, updated_at: new Date().toISOString() };
    persistState({ ...data, settings: nextSettings });
  }, [data, persistState]);

  const resetToDemoData = useCallback(async () => {
    const fresh: AkariStoreState = {
      clients: initialClients,
      projects: initialProjects,
      invoices: initialInvoices,
      payments: initialPayments,
      expenses: initialExpenses,
      shoots: initialShoots,
      contentItems: initialContentItems,
      postingTargets: initialPostingTargets,
      socialEvents: initialSocialEvents,
      tasks: initialTasks,
      activityLogs: initialActivityLogs,
      settings: initialSettings,
    };
    persistState(fresh);
    logActivity('System Reset', 'Settings', 'Reset Akari OS to demo state with realistic agency records');
  }, [persistState, logActivity]);

  const clearAllData = useCallback(async () => {
    persistState(initialCleanState);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialCleanState));
      } catch {}
    }
    logActivity('Database Cleared', 'Settings', 'Cleared all mock data and reset database to empty production state');
  }, [persistState, logActivity]);

  const exportDataJSON = useCallback(() => {
    return JSON.stringify(data, null, 2);
  }, [data]);

  const importDataJSON = useCallback((json: string): boolean => {
    try {
      const parsed = JSON.parse(json);
      if (parsed.clients && parsed.invoices) {
        persistState(parsed);
        logActivity('Data Imported', 'Settings', 'Successfully restored database from JSON backup');
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [persistState, logActivity]);

  // ----------------------------------------------------
  // REALTIME CALCULATIONS & METRICS (NO FABRICATION)
  // ----------------------------------------------------
  const metrics = useMemo(() => {
    if (!mounted) {
      return {
        monthlyRevenue: 0,
        totalCollected: 0,
        pendingPayments: 0,
        monthlyExpenses: 0,
        netProfit: 0,
        activeClientsCount: data.clients.filter((c) => c.status === 'Active').length,
        activeProjectsCount: data.projects.filter((p) => p.status === 'Active').length,
        upcomingShootsCount: data.shoots.filter((s) => s.status !== 'Completed' && s.status !== 'Cancelled').length,
        reelsScheduledCount: data.contentItems.filter((c) => c.status === 'SCHEDULED').length,
        reelsPostedCount: data.contentItems.filter((c) => c.status === 'POSTED').length,
        reelsAwaitingApprovalCount: data.contentItems.filter((c) => c.status === 'REVIEW').length,
        reelBufferMetrics: [],
      };
    }

    // 1. Finance calculations
    // Monthly revenue: total sum of invoices issued this month
    // Total collected: sum of payments recorded this month
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let monthlyRevenue = 0;
    let totalCollected = 0;
    let pendingPayments = 0;

    data.invoices.forEach((inv) => {
      const invDate = new Date(inv.issue_date);
      // If issued in current month/year
      if (invDate.getMonth() === currentMonth && invDate.getFullYear() === currentYear) {
        monthlyRevenue += inv.amount;
      }
      // Pending payments = sum of outstanding amount across all pending/partially paid/overdue invoices
      if (inv.status !== 'Paid') {
        pendingPayments += inv.outstanding_amount;
      }
    });

    data.payments.forEach((pay) => {
      const payDate = new Date(pay.payment_date);
      if (payDate.getMonth() === currentMonth && payDate.getFullYear() === currentYear) {
        totalCollected += pay.amount;
      }
    });

    let monthlyExpenses = 0;
    data.expenses.forEach((exp) => {
      const expDate = new Date(exp.expense_date);
      if (expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear) {
        monthlyExpenses += exp.amount;
      }
    });

    const netProfit = totalCollected - monthlyExpenses;

    // 2. Operations metrics
    const activeClientsCount = data.clients.filter((c) => c.status === 'Active').length;
    const activeProjectsCount = data.projects.filter((p) => p.status === 'Active').length;
    const upcomingShootsCount = data.shoots.filter(
      (s) => s.status !== 'Completed' && s.status !== 'Cancelled'
    ).length;

    const reelsScheduledCount = data.contentItems.filter((c) => c.status === 'SCHEDULED').length;
    const reelsPostedCount = data.contentItems.filter((c) => c.status === 'POSTED').length;
    const reelsAwaitingApprovalCount = data.contentItems.filter((c) => c.status === 'REVIEW').length;

    // 3. Reel Buffer calculation per client
    // CRITICAL REQUIREMENT: "Do not count scheduled or published reels as available unscheduled buffer content."
    const reelBufferMetrics: ReelBufferMetrics[] = data.clients
      .filter((c) => c.status === 'Active')
      .map((client) => {
        const clientContent = data.contentItems.filter((item) => item.client_id === client.id && item.content_type === 'Reel');
        const target = data.postingTargets.find((t) => t.client_id === client.id) || {
          target_type: 'weekly' as const,
          target_count: 3,
        };

        // Ready-to-post reels: MUST be in APPROVED state, NOT scheduled, NOT posted
        const readyCount = clientContent.filter((c) => c.status === 'APPROVED').length;
        const inEditingCount = clientContent.filter((c) => c.status === 'EDITING' || c.status === 'SHOT').length;
        const awaitingApprovalCount = clientContent.filter((c) => c.status === 'REVIEW').length;
        const scheduledCount = clientContent.filter((c) => c.status === 'SCHEDULED').length;
        const postedCount = clientContent.filter((c) => c.status === 'POSTED').length;

        // Calculate weekly requirement pace: e.g. 4 reels/week -> 4/7 reels per day
        const dailyBurnRate = target.target_type === 'weekly' ? target.target_count / 7 : target.target_count / 30;
        const requiredReels = target.target_count;
        const shortage = Math.max(0, requiredReels - readyCount);
        const coverageDays = dailyBurnRate > 0 ? Math.floor(readyCount / dailyBurnRate) : 0;

        let status: 'Healthy' | 'Warning' | 'Critical' = 'Healthy';
        if (readyCount === 0 || coverageDays < 3) {
          status = 'Critical';
        } else if (coverageDays < 7) {
          status = 'Warning';
        }

        return {
          client_id: client.id,
          client_name: client.name,
          brand_color: client.brand_color,
          target_type: target.target_type,
          target_count: target.target_count,
          ready_reel_count: readyCount,
          in_editing_count: inEditingCount,
          awaiting_approval_count: awaitingApprovalCount,
          scheduled_count: scheduledCount,
          posted_count: postedCount,
          required_reel_count: requiredReels,
          buffer_shortage: shortage,
          buffer_coverage_days: coverageDays,
          status,
        };
      });

    return {
      monthlyRevenue,
      totalCollected,
      pendingPayments,
      monthlyExpenses,
      netProfit,
      activeClientsCount,
      activeProjectsCount,
      upcomingShootsCount,
      reelsScheduledCount,
      reelsPostedCount,
      reelsAwaitingApprovalCount,
      reelBufferMetrics,
    };
  }, [data]);

  const value = {
    ...data,
    isLoaded,
    isSupabaseConnected: isSupabaseConfigured,
    addClient,
    updateClient,
    deleteClient,
    getClientById,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    recordPayment,
    addExpense,
    updateExpense,
    deleteExpense,
    addShoot,
    updateShoot,
    deleteShoot,
    toggleShotItem,
    toggleEquipmentItem,
    addContentItem,
    updateContentItem,
    updateContentStatus,
    deleteContentItem,
    upsertPostingTarget,
    addCalendarEvent,
    updateCalendarEvent,
    markEventPosted,
    deleteCalendarEvent,
    addTask,
    updateTask,
    toggleTaskStatus,
    deleteTask,
    updateSettings,
    resetToDemoData,
    clearAllData,
    exportDataJSON,
    importDataJSON,
    metrics,
  };

  return <AkariStoreContext.Provider value={value}>{children}</AkariStoreContext.Provider>;
}

export function useAkariStore() {
  const context = useContext(AkariStoreContext);
  if (!context) {
    throw new Error('useAkariStore must be used within an AkariStoreProvider');
  }
  return context;
}
