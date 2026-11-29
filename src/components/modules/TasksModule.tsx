'use client';

import React, { useState, useMemo } from 'react';
import {
  CheckSquare,
  Plus,
  Calendar,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Circle,
  Filter,
  Search,
  Trash2,
  User,
  ArrowRight,
  ListTodo,
} from 'lucide-react';
import { useAkariStore } from '@/lib/data/storage';
import { Task, TaskPriority, TaskCategory, TaskStatus } from '@/types/database';
import { formatDate } from '@/lib/utils/formatters';
import { MobileBottomSheet } from '../mobile/MobileBottomSheet';

export function TasksModule({
  autoOpenAdd,
  onHandledAutoOpen,
}: {
  autoOpenAdd?: boolean;
  onHandledAutoOpen?: () => void;
} = {}) {
  const { tasks, clients, addTask, toggleTaskStatus, deleteTask } = useAkariStore();

  const [activeFilter, setActiveFilter] = useState<'all' | 'my_day' | 'in_progress' | 'completed'>('all');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [todayStr] = useState<string>(() => new Date().toISOString().split('T')[0]);

  // Auto open add modal if requested
  React.useEffect(() => {
    if (autoOpenAdd) {
      const timer = setTimeout(() => {
        setIsAddModalOpen(true);
        onHandledAutoOpen?.();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [autoOpenAdd, onHandledAutoOpen]);

  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    client_id: '',
    due_date: todayStr,
    priority: 'High' as TaskPriority,
    category: 'Production' as TaskCategory,
  });

  const getClientName = (clientId?: string) => {
    return clients.find((c) => c.id === clientId)?.name;
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const matchesSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));

      let matchesFilter = true;
      if (activeFilter === 'my_day') {
        matchesFilter = t.status !== 'Done' && t.due_date <= todayStr;
      } else if (activeFilter === 'in_progress') {
        matchesFilter = t.status === 'In Progress';
      } else if (activeFilter === 'completed') {
        matchesFilter = t.status === 'Done';
      }

      return matchesSearch && matchesFilter;
    });
  }, [tasks, activeFilter, searchQuery, todayStr]);

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskForm.title.trim()) {
      alert('Please enter a task title.');
      return;
    }

    await addTask({
      title: taskForm.title,
      description: taskForm.description,
      client_id: taskForm.client_id || undefined,
      due_date: taskForm.due_date,
      priority: taskForm.priority,
      status: 'To Do',
      category: taskForm.category,
    });

    setIsAddModalOpen(false);
    setTaskForm({
      title: '',
      description: '',
      client_id: '',
      due_date: todayStr,
      priority: 'High',
      category: 'Production',
    });
  };

  const completedCount = tasks.filter((t) => t.status === 'Done').length;
  const progressPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-4 pb-12">
      {/* 1. BRAINBASE HEADER & SEARCH (Image 5 inspired) */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] animate-pulse" />
            <h2 className="text-sm font-mono font-black tracking-widest text-[var(--text-primary)] uppercase">
              TASKS & SPRINTS
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)] font-medium mt-0.5">
            Founder Action Items & Milestones
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="px-3.5 py-2 rounded-2xl bg-[var(--color-warning)] text-[#09090B] font-bold text-xs flex items-center gap-1 active:scale-95 shadow-md transition-transform"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Progress Bar (Brainbase style) */}
      <div className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2 shadow-sm">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--text-secondary)] font-medium">Sprint Completion</span>
          <span className="font-mono font-bold text-[var(--text-primary)]">
            {completedCount}/{tasks.length} Done ({progressPercent}%)
          </span>
        </div>
        <div className="w-full bg-[var(--bg-elevated)] rounded-full h-2 overflow-hidden">
          <div
            className="h-2 rounded-full bg-[var(--accent-primary)] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* 2. Filter Tabs (Brainbase "All", "My Tasks", "In Progress", "Done") */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-mono">
        <button
          type="button"
          onClick={() => setActiveFilter('all')}
          className={`py-2 rounded-xl font-bold transition-all ${
            activeFilter === 'all'
              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm border border-[var(--border-subtle)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          ALL
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('my_day')}
          className={`py-2 rounded-xl font-bold transition-all ${
            activeFilter === 'my_day'
              ? 'bg-[var(--accent-primary)] text-[#09090B] shadow-sm'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          TODAY
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('in_progress')}
          className={`py-2 rounded-xl font-bold transition-all ${
            activeFilter === 'in_progress'
              ? 'bg-[var(--color-warning)] text-[#09090B] shadow-sm'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          ACTIVE
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter('completed')}
          className={`py-2 rounded-xl font-bold transition-all ${
            activeFilter === 'completed'
              ? 'bg-[var(--color-success)] text-[#09090B] shadow-sm'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          DONE
        </button>
      </div>

      {/* 3. Task Cards List */}
      <div className="space-y-2.5">
        {filteredTasks.length === 0 ? (
          <div className="p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center">
            <CheckCircle2 className="w-8 h-8 text-[var(--color-success)] mx-auto mb-2 opacity-60" />
            <p className="text-xs font-bold text-[var(--text-primary)]">All clear in this view!</p>
            <p className="text-[11px] text-[var(--text-secondary)] mt-1">No pending action items.</p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isDone = task.status === 'Done';
            const isOverdue = !isDone && task.due_date < todayStr;
            const clientName = getClientName(task.client_id);

            return (
              <div
                key={task.id}
                onClick={() => setSelectedTask(task)}
                className={`p-4 rounded-3xl bg-[var(--bg-surface)] border transition-all flex items-start justify-between gap-3.5 shadow-sm cursor-pointer active:scale-[0.99] ${
                  isOverdue ? 'border-[var(--brand-red)]/50' : 'border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  {/* Interactive Checkbox */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleTaskStatus(task.id);
                    }}
                    className="mt-0.5 shrink-0 text-[var(--text-secondary)] hover:text-[var(--color-success)] active:scale-90 transition-transform"
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-[var(--color-success)]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[var(--text-muted)]" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <h4
                      className={`text-xs font-bold leading-snug ${
                        isDone ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {task.title}
                    </h4>

                    {task.description && (
                      <p className="text-[11px] text-[var(--text-secondary)] mt-1 line-clamp-2">
                        {task.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5 mt-2.5 font-mono">
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] text-[var(--accent-primary)] border border-[var(--border-subtle)] font-bold">
                        {task.category}
                      </span>
                      {clientName && (
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)] font-medium">
                          {clientName}
                        </span>
                      )}
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          isOverdue
                            ? 'bg-[var(--brand-red)]/15 text-[var(--brand-red)] border border-[var(--brand-red)]/30'
                            : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                        }`}
                      >
                        {isOverdue ? 'OVERDUE' : formatDate(task.due_date)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0 flex items-center pt-0.5">
                  <span
                    className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full uppercase border ${
                      task.priority === 'High'
                        ? 'bg-[var(--brand-red)]/15 text-[var(--brand-red)] border-[var(--brand-red)]/30'
                        : task.priority === 'Medium'
                        ? 'bg-[var(--color-warning)]/15 text-[var(--color-warning)] border-[var(--color-warning)]/30'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 4. Task Detail Bottom Sheet (Brainbase Slide-over style from Image 5) */}
      <MobileBottomSheet
        isOpen={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        title={selectedTask?.title}
        subtitle={`${selectedTask?.category} • ${getClientName(selectedTask?.client_id) || 'General'}`}
      >
        {selectedTask && (
          <div className="space-y-4 text-xs">
            {/* Status & Priority Badge */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <div>
                <span className="text-[10px] font-mono text-[var(--text-secondary)] uppercase block">Status</span>
                <span className="font-bold text-[var(--text-primary)] font-mono">{selectedTask.status}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  toggleTaskStatus(selectedTask.id);
                  setSelectedTask({
                    ...selectedTask,
                    status: selectedTask.status === 'Done' ? 'To Do' : 'Done',
                  });
                }}
                className={`px-3 py-1.5 rounded-xl font-bold text-xs active:scale-95 transition-transform flex items-center gap-1 ${
                  selectedTask.status === 'Done'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                    : 'bg-[var(--color-success)] text-[#09090B]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {selectedTask.status === 'Done' ? 'Mark Incomplete' : 'Complete Task'}
              </button>
            </div>

            {/* Description */}
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1">
              <span className="text-[10px] font-mono font-bold text-[var(--text-secondary)] uppercase">
                Description
              </span>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                {selectedTask.description || 'No detailed description provided.'}
              </p>
            </div>

            {/* Interactive Checklist (Image 5 style) */}
            <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2.5">
              <span className="text-[10px] font-mono font-bold text-[var(--text-secondary)] uppercase">
                Checklist & Deliverables
              </span>
              <div className="space-y-2">
                <label className="flex items-center gap-2.5 text-xs text-[var(--text-primary)] cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded accent-[var(--accent-primary)]" />
                  <span>Review client visual briefing notes</span>
                </label>
                <label className="flex items-center gap-2.5 text-xs text-[var(--text-primary)] cursor-pointer">
                  <input type="checkbox" defaultChecked={selectedTask.status === 'Done'} className="rounded accent-[var(--accent-primary)]" />
                  <span>Export color-graded video cut</span>
                </label>
                <label className="flex items-center gap-2.5 text-xs text-[var(--text-primary)] cursor-pointer">
                  <input type="checkbox" className="rounded accent-[var(--accent-primary)]" />
                  <span>Update Reel Buffer status inventory</span>
                </label>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={async () => {
                  if (confirm(`Delete task "${selectedTask.title}"?`)) {
                    await deleteTask(selectedTask.id);
                    setSelectedTask(null);
                  }
                }}
                className="w-full py-2.5 rounded-2xl bg-[var(--color-danger)]/15 border border-[var(--color-danger)]/30 text-[var(--color-danger)] font-semibold text-xs active:scale-95"
              >
                Delete Task
              </button>
            </div>
          </div>
        )}
      </MobileBottomSheet>

      {/* 5. Add Task Modal Sheet */}
      <MobileBottomSheet
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create New Task"
        subtitle="Add a milestone to Akari OS"
      >
        <form onSubmit={handleSaveTask} className="space-y-3.5 text-xs">
          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Task Title *</label>
            <input
              type="text"
              required
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              placeholder="e.g. Color grade Zen Botanicals Hero Reel"
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Description</label>
            <textarea
              rows={3}
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              placeholder="Key notes, shot codes, deliverables..."
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Client</label>
              <select
                value={taskForm.client_id}
                onChange={(e) => setTaskForm({ ...taskForm, client_id: e.target.value })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="">General Agency Task</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Category</label>
              <select
                value={taskForm.category}
                onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value as TaskCategory })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="Production">Production</option>
                <option value="Post-Production">Post-Production</option>
                <option value="Client Review">Client Review</option>
                <option value="Operations">Operations</option>
                <option value="Finance">Finance</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Priority</label>
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as TaskPriority })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Due Date</label>
              <input
                type="date"
                required
                value={taskForm.due_date}
                onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })}
                className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[var(--color-warning)] text-[#09090B] font-bold text-xs active:scale-[0.98] transition-all shadow-md"
            >
              Save Task
            </button>
          </div>
        </form>
      </MobileBottomSheet>
    </div>
  );
}
