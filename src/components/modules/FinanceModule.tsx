'use client';

import React, { useState, useMemo } from 'react';
import {
  DollarSign,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Receipt,
  FileText,
  Search,
  Filter,
  CreditCard,
  PieChart as PieIcon,
  TrendingUp,
  ChevronDown,
  Clock,
  X,
} from 'lucide-react';
import { useAkariStore } from '@/lib/data/storage';
import { Invoice, Payment, Expense, ExpenseCategory, PaymentMethod } from '@/types/database';
import { formatINR, formatCompactINR, formatDate } from '@/lib/utils/formatters';
import { MobileBottomSheet } from '../mobile/MobileBottomSheet';

export function FinanceModule({
  autoOpenAdd,
  onHandledAutoOpen,
}: {
  autoOpenAdd?: boolean;
  onHandledAutoOpen?: () => void;
} = {}) {
  const {
    invoices,
    payments,
    expenses,
    clients,
    metrics,
    addInvoice,
    recordPayment,
    addExpense,
    deleteInvoice,
  } = useAkariStore();

  const [activeTab, setActiveTab] = useState<'invoices' | 'expenses' | 'profitability'>('invoices');
  const [invoiceFilter, setInvoiceFilter] = useState<'All' | 'Pending' | 'Paid' | 'Overdue'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(Boolean(autoOpenAdd));
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  // Auto open invoice modal if requested
  React.useEffect(() => {
    if (autoOpenAdd) {
      const timer = setTimeout(() => {
        setIsInvoiceModalOpen(true);
        onHandledAutoOpen?.();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [autoOpenAdd, onHandledAutoOpen]);

  // Selected invoice for payment
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState<Invoice | null>(null);

  // Form states
  const [invoiceForm, setInvoiceForm] = useState(() => ({
    client_id: clients[0]?.id || '',
    invoice_number: 'AKARI-2026-105',
    amount: 150000,
    issue_date: '2026-11-29',
    due_date: '2026-12-14',
    notes: '',
  }));

  const [paymentForm, setPaymentForm] = useState({
    amount: 0,
    payment_date: '2026-11-29',
    payment_method: 'Bank Transfer' as PaymentMethod,
    reference_number: '',
    notes: '',
  });

  const [expenseForm, setExpenseForm] = useState({
    title: '',
    category: 'Production' as ExpenseCategory,
    amount: 15000,
    expense_date: '2026-11-29',
    client_id: '',
    payment_method: 'UPI',
    notes: '',
  });

  const getClientName = (clientId: string) => {
    return clients.find((c) => c.id === clientId)?.name || 'Client';
  };

  // Filtered invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const clientName = getClientName(inv.client_id).toLowerCase();
      const matchesSearch =
        inv.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        clientName.includes(searchQuery.toLowerCase());
      const matchesFilter =
        invoiceFilter === 'All'
          ? true
          : invoiceFilter === 'Pending'
            ? inv.status === 'Pending' || inv.status === 'Partially Paid'
            : inv.status === invoiceFilter;
      return matchesSearch && matchesFilter;
    });
  }, [invoices, searchQuery, invoiceFilter, clients]);

  // Client-wise Revenue Breakdown
  const clientRevenueBreakdown = useMemo(() => {
    const map: Record<string, { name: string; billed: number; collected: number; color: string }> = {};
    clients.forEach((c) => {
      map[c.id] = { name: c.name, billed: 0, collected: 0, color: c.brand_color || '#9274FF' };
    });

    invoices.forEach((inv) => {
      if (map[inv.client_id]) {
        map[inv.client_id].billed += inv.amount;
        map[inv.client_id].collected += inv.amount_paid;
      }
    });

    return Object.values(map).sort((a, b) => b.billed - a.billed);
  }, [clients, invoices]);

  // Open Payment Sheet for an invoice
  const handleOpenPaymentSheet = (inv: Invoice) => {
    setSelectedInvoiceForPayment(inv);
    setPaymentForm({
      amount: inv.outstanding_amount,
      payment_date: new Date().toISOString().split('T')[0],
      payment_method: 'Bank Transfer',
      reference_number: '',
      notes: `Payment towards #${inv.invoice_number}`,
    });
    setIsPaymentModalOpen(true);
  };

  const handleSaveInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveClientId = invoiceForm.client_id || (clients.length > 0 ? clients[0].id : '');
    if (!effectiveClientId) {
      alert('Please add at least one client to your roster before issuing an invoice.');
      return;
    }
    if (!invoiceForm.amount || Number(invoiceForm.amount) <= 0) {
      alert('Please enter a valid invoice amount.');
      return;
    }
    await addInvoice({
      ...invoiceForm,
      client_id: effectiveClientId,
      amount: Number(invoiceForm.amount),
    });
    setIsInvoiceModalOpen(false);
  };

  // Rule: Never automatically mark an invoice as paid without recording a payment
  const handleSavePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoiceForPayment) return;
    if (!paymentForm.amount || Number(paymentForm.amount) <= 0) {
      alert('Please enter a valid payment amount.');
      return;
    }

    await recordPayment({
      invoice_id: selectedInvoiceForPayment.id,
      client_id: selectedInvoiceForPayment.client_id,
      amount: Number(paymentForm.amount),
      payment_date: paymentForm.payment_date,
      payment_method: paymentForm.payment_method,
      reference_number: paymentForm.reference_number,
      notes: paymentForm.notes,
    });
    setIsPaymentModalOpen(false);
    setSelectedInvoiceForPayment(null);
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseForm.title.trim()) {
      alert('Please enter an expense title.');
      return;
    }
    if (!expenseForm.amount || Number(expenseForm.amount) <= 0) {
      alert('Please enter a valid expense amount.');
      return;
    }

    await addExpense({
      ...expenseForm,
      amount: Number(expenseForm.amount),
      client_id: expenseForm.client_id || undefined,
    });
    setIsExpenseModalOpen(false);
  };

  return (
    <div className="space-y-4 pb-12">
      {/* 1. Header (Reference Mockup Screen 4) */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h1 className="font-serif font-black text-2xl tracking-tight text-[var(--text-primary)]">
            Finance
          </h1>
          <p className="text-xs text-[var(--text-secondary)] font-normal mt-0.5">
            Invoices, payments and cashflow
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsInvoiceModalOpen(true)}
            className="px-3 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 shadow-sm active:scale-95 transition-all"
          >
            <span>This Month</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Hero Card: Total Collected (MTD) with Crimson Wave Vector */}
      <div className="rounded-3xl bg-[#0F0F11] border border-neutral-800 p-5 text-white relative overflow-hidden shadow-xl space-y-2">
        <div className="relative z-10">
          <span className="text-xs text-neutral-400 font-medium tracking-wide">
            Total Collected (MTD)
          </span>
          <h2 className="font-serif font-black text-3xl tracking-tight text-white mt-1">
            {formatINR(metrics.totalCollected)}
          </h2>
          <div className="flex items-center gap-1.5 mt-1 text-[11px] font-semibold text-emerald-400 font-mono">
            <span>•</span>
            <span>
              {metrics.totalCollected > 0
                ? `${((metrics.netProfit / metrics.totalCollected) * 100).toFixed(0)}% Realized Margin`
                : 'Studio Revenue Stream'}
            </span>
          </div>
        </div>

        {/* Dynamic Crimson Wave Graphic at the Bottom */}
        <div className="absolute inset-x-0 bottom-0 h-20 pointer-events-none overflow-hidden">
          <svg
            className="w-full h-full"
            viewBox="0 0 360 80"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M0 55 Q 90 20 180 50 T 360 40 L 360 80 L 0 80 Z"
              fill="url(#financeWaveGrad)"
            />
            <path
              d="M0 55 Q 90 20 180 50 T 360 40"
              stroke="#B72B25"
              strokeWidth="2.5"
              fill="none"
            />
            <defs>
              <linearGradient id="financeWaveGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#B72B25" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#B72B25" stopOpacity="0.02" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      {/* 3. Split Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Pending Card */}
        <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm flex items-start gap-3">
          <Clock className="w-4 h-4 text-[#D9822B] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="text-xs text-[var(--text-secondary)] font-medium block">
              Pending
            </span>
            <span className="text-base font-bold text-[var(--text-primary)] font-mono block mt-0.5">
              {formatINR(metrics.pendingPayments)}
            </span>
          </div>
        </div>

        {/* Total Invoiced Card */}
        <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm flex items-start gap-3">
          <FileText className="w-4 h-4 text-[var(--text-secondary)] shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="text-xs text-[var(--text-secondary)] font-medium block">
              Total Invoiced
            </span>
            <span className="text-base font-bold text-[var(--text-primary)] font-mono block mt-0.5">
              {formatINR(metrics.monthlyRevenue)}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Section Header: Recent Invoices */}
      <div className="flex items-center justify-between pt-1">
        <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center">
          <span className="text-[#B72B25] font-black mr-1.5">/</span>
          Recent Invoices
        </h3>
        <button
          type="button"
          onClick={() => setActiveTab(activeTab === 'invoices' ? 'expenses' : 'invoices')}
          className="text-xs font-semibold text-[#B72B25] hover:underline"
        >
          {activeTab === 'invoices' ? 'View Expenses' : 'View Invoices'}
        </button>
      </div>

      {/* 5. Clean Invoices List (Matching Reference Mockup Screen 4) */}
      {activeTab === 'invoices' && (
        <div className="space-y-2.5">
          {filteredInvoices.length === 0 ? (
            <div className="p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center">
              <FileText className="w-8 h-8 text-[var(--text-secondary)] mx-auto mb-2 opacity-50" />
              <p className="text-xs font-bold text-[var(--text-primary)]">No invoices found</p>
              <p className="text-[11px] text-[var(--text-secondary)] mt-1">Tap &quot;+ Invoice&quot; in header to generate one.</p>
            </div>
          ) : (
            filteredInvoices.map((inv) => {
              const isPaid = inv.status === 'Paid';
              const isPartial = inv.status === 'Partially Paid';

              return (
                <div
                  key={inv.id}
                  onClick={() => handleOpenPaymentSheet(inv)}
                  className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] cursor-pointer transition-all active:scale-[0.99] flex items-center justify-between shadow-sm"
                >
                  {/* Left: Inv number & Client Name */}
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-mono font-bold text-[var(--text-primary)] shrink-0">
                      {inv.invoice_number}
                    </span>
                    <span className="text-xs text-[var(--text-secondary)] truncate">
                      {getClientName(inv.client_id)}
                    </span>
                  </div>

                  {/* Right: Amount & Status pill */}
                  <div className="text-right flex flex-col items-end gap-1 shrink-0 ml-3">
                    <span className="text-xs font-bold font-mono text-[var(--text-primary)]">
                      {formatINR(inv.amount)}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isPaid
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : isPartial
                          ? 'bg-amber-500/10 text-amber-500'
                          : 'bg-red-500/10 text-red-500'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Expenses Tab if toggled */}
      {activeTab === 'expenses' && (
        <div className="space-y-2.5">
          {expenses.length === 0 ? (
            <div className="p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center">
              <Receipt className="w-8 h-8 text-[var(--text-secondary)] mx-auto mb-2 opacity-50" />
              <p className="text-xs font-bold text-[var(--text-primary)]">No recorded expenses</p>
            </div>
          ) : (
            expenses.map((exp) => (
              <div
                key={exp.id}
                className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between shadow-sm"
              >
                <div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">{exp.title}</h4>
                  <span className="text-[11px] text-[var(--text-secondary)]">{exp.category} • {formatDate(exp.expense_date)}</span>
                </div>
                <span className="text-xs font-mono font-bold text-[var(--color-danger)]">
                  -{formatINR(exp.amount)}
                </span>
              </div>
            ))
          )}
          <button
            type="button"
            onClick={() => setIsExpenseModalOpen(true)}
            className="w-full py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] active:scale-95"
          >
            + Record New Expense
          </button>
        </div>
      )}

      {/* 5. TAB 2: EXPENSES */}
      {activeTab === 'expenses' && (
        <div className="space-y-3">
          <div className="space-y-2">
            {expenses.map((exp) => (
              <div
                key={exp.id}
                className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between shadow-sm"
              >
                <div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">{exp.title}</h4>
                  <p className="text-[11px] text-[var(--text-secondary)] font-mono">
                    {exp.category} • {formatDate(exp.expense_date)}
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-xs text-[var(--text-primary)] block">
                    {formatINR(exp.amount)}
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)] font-mono">{exp.payment_method}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. TAB 3: PROFITABILITY & CLIENT BREAKDOWN */}
      {activeTab === 'profitability' && (
        <div className="space-y-3">
          <div className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3 shadow-sm">
            <h4 className="text-xs font-mono font-bold text-[var(--text-secondary)] uppercase">
              REVENUE CONTRIBUTION BY CLIENT
            </h4>
            <div className="space-y-3">
              {clientRevenueBreakdown.map((item) => (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--text-primary)]">{item.name}</span>
                    <span className="font-mono font-bold text-[var(--color-success)]">{formatINR(item.billed)}</span>
                  </div>
                  <div className="w-full bg-[var(--bg-elevated)] rounded-full h-2 overflow-hidden">
                    <div
                      className="h-2 rounded-full"
                      style={{
                        backgroundColor: item.color,
                        width: `${Math.min(100, (item.billed / (metrics.monthlyRevenue || 1)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 7. Record Payment Sheet */}
      <MobileBottomSheet
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title="Record Client Payment"
        subtitle={selectedInvoiceForPayment ? `Invoice #${selectedInvoiceForPayment.invoice_number}` : ''}
      >
        <form onSubmit={handleSavePayment} className="space-y-3.5 text-xs">
          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Amount to Record (INR) *</label>
            <input
              type="number"
              required
              value={paymentForm.amount}
              onChange={(e) => setPaymentForm({ ...paymentForm, amount: Number(e.target.value) })}
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] font-mono focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Payment Method</label>
              <select
                value={paymentForm.payment_method}
                onChange={(e) => setPaymentForm({ ...paymentForm, payment_method: e.target.value as PaymentMethod })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                <option value="UPI">UPI (Google Pay / PhonePe)</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Cash">Cash</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Payment Date</label>
              <input
                type="date"
                required
                value={paymentForm.payment_date}
                onChange={(e) => setPaymentForm({ ...paymentForm, payment_date: e.target.value })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Transaction Ref / UTR</label>
            <input
              type="text"
              value={paymentForm.reference_number}
              onChange={(e) => setPaymentForm({ ...paymentForm, reference_number: e.target.value })}
              placeholder="e.g. UTR4928172901"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[var(--color-success)] text-[#09090B] font-bold text-xs active:scale-[0.98] transition-all shadow-md"
            >
              Confirm Payment Record
            </button>
          </div>
        </form>
      </MobileBottomSheet>

      {/* 8. New Invoice Sheet */}
      <MobileBottomSheet
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        title="Issue Client Invoice"
        subtitle="Create an invoice entry in Akari OS"
      >
        <form onSubmit={handleSaveInvoice} className="space-y-3.5 text-xs">
          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Client *</label>
            <select
              value={invoiceForm.client_id}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, client_id: e.target.value })}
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

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Invoice Number *</label>
              <input
                type="text"
                required
                value={invoiceForm.invoice_number}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, invoice_number: e.target.value })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] font-mono focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Amount (INR) *</label>
              <input
                type="number"
                required
                value={invoiceForm.amount}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, amount: Number(e.target.value) })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] font-mono focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Issue Date</label>
              <input
                type="date"
                required
                value={invoiceForm.issue_date}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, issue_date: e.target.value })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Due Date</label>
              <input
                type="date"
                required
                value={invoiceForm.due_date}
                onChange={(e) => setInvoiceForm({ ...invoiceForm, due_date: e.target.value })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[var(--color-success)] text-[#09090B] font-bold text-xs active:scale-[0.98] transition-all shadow-md"
            >
              Issue Invoice
            </button>
          </div>
        </form>
      </MobileBottomSheet>

      {/* 9. Expense Sheet */}
      <MobileBottomSheet
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        title="Record Operating Expense"
        subtitle="Log equipment, studio, crew or software costs"
      >
        <form onSubmit={handleSaveExpense} className="space-y-3.5 text-xs">
          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Title *</label>
            <input
              type="text"
              required
              value={expenseForm.title}
              onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
              placeholder="e.g. Sony FX6 Lens Rental"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Category</label>
              <select
                value={expenseForm.category}
                onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value as ExpenseCategory })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="Production">Production</option>
                <option value="Software">Software</option>
                <option value="Equipment">Equipment</option>
                <option value="Crew">Crew</option>
                <option value="Travel">Travel</option>
                <option value="Marketing">Marketing</option>
                <option value="Office">Office</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Amount (INR) *</label>
              <input
                type="number"
                required
                value={expenseForm.amount}
                onChange={(e) => setExpenseForm({ ...expenseForm, amount: Number(e.target.value) })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] font-mono focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[var(--accent-primary)] text-[#09090B] font-bold text-xs active:scale-[0.98] transition-all shadow-md"
            >
              Record Expense
            </button>
          </div>
        </form>
      </MobileBottomSheet>
    </div>
  );
}
