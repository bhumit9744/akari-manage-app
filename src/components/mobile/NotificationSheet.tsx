'use client';

import React from 'react';
import {
  AlertTriangle,
  Calendar,
  DollarSign,
  Film,
  Video,
  ChevronRight,
} from 'lucide-react';
import { MobileBottomSheet } from './MobileBottomSheet';
import { useAkariStore } from '@/lib/data/storage';
import { formatINR, formatDate } from '@/lib/utils/formatters';

interface NotificationSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (module: string) => void;
}

export function NotificationSheet({
  isOpen,
  onClose,
  onNavigate,
}: NotificationSheetProps) {
  const { shoots, invoices, contentItems, tasks, clients } = useAkariStore();

  const getClientName = (clientId?: string) => {
    return clients.find((c) => c.id === clientId)?.name || 'Studio Client';
  };

  const upcomingShoots = shoots
    .filter((s) => s.status !== 'Completed' && s.status !== 'Cancelled')
    .slice(0, 3);

  const pendingInvoices = invoices
    .filter((i) => i.status === 'Overdue' || (i.status === 'Pending' && i.outstanding_amount > 0))
    .slice(0, 3);

  const urgentContent = contentItems
    .filter((c) => c.status === 'EDITING' || c.status === 'REVIEW')
    .slice(0, 3);

  const scheduledPosts = contentItems
    .filter((c) => c.status === 'SCHEDULED' && c.scheduled_date)
    .slice(0, 3);

  const urgentTasks = tasks
    .filter((t) => t.status !== 'Done' && (t.priority === 'Urgent' || t.priority === 'High'))
    .slice(0, 3);

  return (
    <MobileBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Founder Alerts & Deadlines"
      subtitle="Automated reminders across agency operations"
    >
      <div className="space-y-4 pt-1">
        {/* 1. Payment Deadlines */}
        {pendingInvoices.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--status-warning)] mb-2 uppercase tracking-wider">
              <DollarSign className="w-3.5 h-3.5" />
              <span>Payment Follow-ups ({pendingInvoices.length})</span>
            </div>
            <div className="space-y-2">
              {pendingInvoices.map((inv) => (
                <div
                  key={inv.id}
                  onClick={() => {
                    onNavigate('finance');
                    onClose();
                  }}
                  className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between cursor-pointer btn-press"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-[var(--text-primary)]">{inv.invoice_number}</span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                        inv.status === 'Overdue'
                          ? 'bg-[var(--status-danger)]/20 text-[var(--status-danger)]'
                          : 'bg-[var(--status-warning)]/20 text-[var(--status-warning)]'
                      }`}>
                        {inv.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                      {getClientName(inv.client_id)} • Due {formatDate(inv.due_date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-[var(--text-primary)] font-tabular block">
                      {formatINR(inv.outstanding_amount)}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--text-secondary)] ml-auto mt-0.5" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Upcoming Shoots */}
        {upcomingShoots.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--accent-primary)] mb-2 uppercase tracking-wider">
              <Video className="w-3.5 h-3.5" />
              <span>Upcoming Productions ({upcomingShoots.length})</span>
            </div>
            <div className="space-y-2">
              {upcomingShoots.map((shoot) => (
                <div
                  key={shoot.id}
                  onClick={() => {
                    onNavigate('shoots');
                    onClose();
                  }}
                  className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between cursor-pointer btn-press"
                >
                  <div className="min-w-0 pr-2">
                    <h5 className="text-xs font-bold text-[var(--text-primary)] truncate">{shoot.title}</h5>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 truncate">
                      {getClientName(shoot.client_id)} • {formatDate(shoot.shoot_date)} at {shoot.start_time}
                    </p>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] border border-[var(--accent-primary)]/30 shrink-0">
                    {shoot.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Editing & Approval Deadlines */}
        {urgentContent.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--accent-secondary)] mb-2 uppercase tracking-wider">
              <Film className="w-3.5 h-3.5" />
              <span>Editing & Review Attention</span>
            </div>
            <div className="space-y-2">
              {urgentContent.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    onNavigate('content');
                    onClose();
                  }}
                  className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between cursor-pointer btn-press"
                >
                  <div className="min-w-0 pr-2">
                    <h5 className="text-xs font-bold text-[var(--text-primary)] truncate">{item.title}</h5>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                      {getClientName(item.client_id)} • {item.content_type}
                    </p>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[var(--status-warning)]/15 text-[var(--status-warning)] border border-[var(--status-warning)]/30 shrink-0">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Scheduled Posts */}
        {scheduledPosts.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--status-success)] mb-2 uppercase tracking-wider">
              <Calendar className="w-3.5 h-3.5" />
              <span>Scheduled Publishing</span>
            </div>
            <div className="space-y-2">
              {scheduledPosts.map((post) => (
                <div
                  key={post.id}
                  onClick={() => {
                    onNavigate('calendar');
                    onClose();
                  }}
                  className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between cursor-pointer btn-press"
                >
                  <div className="min-w-0 pr-2">
                    <h5 className="text-xs font-bold text-[var(--text-primary)] truncate">{post.title}</h5>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                      {getClientName(post.client_id)} • {formatDate(post.scheduled_date)} {post.scheduled_time}
                    </p>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[var(--status-success)]/15 text-[var(--status-success)] border border-[var(--status-success)]/30 shrink-0">
                    Ready
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. Priority Tasks */}
        {urgentTasks.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--brand-red)] mb-2 uppercase tracking-wider">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Priority Action Items</span>
            </div>
            <div className="space-y-2">
              {urgentTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => {
                    onNavigate('tasks');
                    onClose();
                  }}
                  className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between cursor-pointer btn-press"
                >
                  <div className="min-w-0 pr-2">
                    <h5 className="text-xs font-bold text-[var(--text-primary)] truncate">{task.title}</h5>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                      Due {formatDate(task.due_date)} • {task.category}
                    </p>
                  </div>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[var(--brand-red)]/20 text-[var(--brand-red)] shrink-0">
                    {task.priority}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </MobileBottomSheet>
  );
}
