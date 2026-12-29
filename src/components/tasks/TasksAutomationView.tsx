'use client';

import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Plus,
  ChevronLeft,
  ChevronRight,
  Mail,
  TrendingUp,
  Bell,
  FileBarChart2,
  X,
  Check,
  Clock,
  Trash2,
  Pencil,
} from 'lucide-react';

type TaskStatus = 'TODO' | 'Progress' | 'On Hold' | 'Done';
type TaskPriority = 'Low' | 'Medium' | 'High';

interface TodoTask {
  id: string;
  title: string;
  category: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  notes: string;
  createdAt: string;
  badgeColor: string;
}

const INITIAL_TASKS: TodoTask[] = [
  {
    id: 'task-1',
    title: 'Verify GST Return (GSTR-1)',
    category: 'GST',
    priority: 'High',
    status: 'TODO',
    dueDate: '2026-12-31',
    notes: 'Check sales invoices before filing.',
    createdAt: '2 min ago',
    badgeColor: 'bg-rose-500',
  },
  {
    id: 'task-2',
    title: 'Follow up with Sharma Infotech',
    category: 'Billing',
    priority: 'Medium',
    status: 'Progress',
    dueDate: '2026-12-30',
    notes: 'Pending balance realization ₹68,622.',
    createdAt: '15 min ago',
    badgeColor: 'bg-sky-500',
  },
  {
    id: 'task-3',
    title: 'Confirm Supertron Electronics PO',
    category: 'Purchase',
    priority: 'Medium',
    status: 'On Hold',
    dueDate: '2027-01-03',
    notes: 'Waiting for revised quotation from vendor.',
    createdAt: '1 hr ago',
    badgeColor: 'bg-amber-400',
  },
  {
    id: 'task-4',
    title: 'Monthly Stock Audit Complete',
    category: 'Inventory',
    priority: 'Low',
    status: 'Done',
    dueDate: '2026-12-28',
    notes: 'All serial numbers reconciled.',
    createdAt: '2 days ago',
    badgeColor: 'bg-emerald-500',
  },
];

const STATUS_STYLES: Record<TaskStatus, { pill: string; badge: string }> = {
  TODO: {
    pill: 'bg-slate-100 text-slate-700 border-slate-200',
    badge: 'bg-slate-700',
  },
  Progress: {
    pill: 'bg-blue-50 text-blue-600 border-blue-200/80',
    badge: 'bg-sky-500',
  },
  'On Hold': {
    pill: 'bg-amber-50 text-amber-600 border-amber-200/80',
    badge: 'bg-amber-400',
  },
  Done: {
    pill: 'bg-emerald-50 text-emerald-600 border-emerald-200/70',
    badge: 'bg-emerald-500',
  },
};

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  High: 'text-rose-600 font-semibold',
  Medium: 'text-amber-600 font-semibold',
  Low: 'text-emerald-600 font-semibold',
};

interface TemplateCard {
  id: string;
  title: string;
  description: string;
  badgeColor: string;
  defaultCategory: string;
  icon: React.ReactNode;
  illustration: React.ReactNode;
}

const TEMPLATES: TemplateCard[] = [
  {
    id: 'email-auto-reply',
    title: 'Email Auto-Reply',
    description: 'Auto-classify incoming emails and route...',
    badgeColor: 'bg-rose-500',
    defaultCategory: 'Email',
    icon: <Mail className="w-3 h-3 text-white" />,
    illustration: (
      <svg viewBox="0 0 120 90" className="w-24 h-20 drop-shadow-sm" fill="none">
        <path d="M24 38L60 16L96 38V70C96 74.4 92.4 78 88 78H32C27.6 78 24 74.4 24 70V38Z" fill="url(#envBg)" />
        <rect x="34" y="24" width="52" height="36" rx="4" fill="#3a3a3d" />
        <rect x="42" y="32" width="22" height="3" rx="1.5" fill="#d4d4d8" />
        <rect x="42" y="39" width="36" height="2.5" rx="1.25" fill="#71717a" />
        <rect x="42" y="45" width="30" height="2.5" rx="1.25" fill="#71717a" />
        <path d="M24 38L60 58L96 38V70C96 74.4 92.4 78 88 78H32C27.6 78 24 74.4 24 70V38Z" fill="url(#envFront)" fillOpacity="0.95" />
        <path d="M24 70L50 52M96 70L70 52" stroke="#d4d4d8" strokeWidth="1" strokeOpacity="0.6" />
        <defs>
          <linearGradient id="envBg" x1="24" y1="16" x2="96" y2="78" gradientUnits="userSpaceOnUse">
            <stop stopColor="#d4d4d8" />
            <stop offset="1" stopColor="#a1a1aa" />
          </linearGradient>
          <linearGradient id="envFront" x1="24" y1="38" x2="96" y2="78" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f4f4f5" />
            <stop offset="1" stopColor="#d4d4d8" />
          </linearGradient>
        </defs>
      </svg>
    ),
  },
  {
    id: 'lead-scoring',
    title: 'Lead Scoring',
    description: 'Auto-classify incoming emails and route...',
    badgeColor: 'bg-indigo-500',
    defaultCategory: 'Sales',
    icon: <TrendingUp className="w-3 h-3 text-white" />,
    illustration: (
      <svg viewBox="0 0 120 90" className="w-24 h-20 drop-shadow-sm" fill="none">
        <rect x="28" y="22" width="36" height="44" rx="10" fill="url(#leadBack)" transform="rotate(-6 28 22)" />
        <rect x="46" y="24" width="40" height="48" rx="9" fill="url(#leadFront)" stroke="#e4e4e7" strokeWidth="1" />
        <rect x="54" y="34" width="16" height="3" rx="1.5" fill="#71717a" />
        <rect x="54" y="42" width="24" height="2.5" rx="1.25" fill="#a1a1aa" />
        <rect x="54" y="49" width="20" height="2.5" rx="1.25" fill="#a1a1aa" />
        <rect x="54" y="56" width="14" height="2.5" rx="1.25" fill="#d4d4d8" />
        <defs>
          <linearGradient id="leadBack" x1="28" y1="22" x2="64" y2="66" gradientUnits="userSpaceOnUse">
            <stop stopColor="#71717a" />
            <stop offset="1" stopColor="#3f3f46" />
          </linearGradient>
          <linearGradient id="leadFront" x1="46" y1="24" x2="86" y2="72" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f4f4f5" />
            <stop offset="1" stopColor="#d4d4d8" />
          </linearGradient>
        </defs>
      </svg>
    ),
  },
  {
    id: 'slack-alerts',
    title: 'Slack Alerts',
    description: 'Auto-classify incoming emails and route...',
    badgeColor: 'bg-amber-500',
    defaultCategory: 'Alerts',
    icon: <Bell className="w-3 h-3 text-white" />,
    illustration: (
      <svg viewBox="0 0 120 90" className="w-24 h-20 drop-shadow-sm" fill="none">
        <circle cx="78" cy="40" r="14" fill="#3f3f46" />
        <path
          d="M58 18C55.8 18 54 19.8 54 22V24.4C44.8 26.2 38 34.3 38 44V58L32 64V67H84V64L78 58V44C78 34.3 71.2 26.2 62 24.4V22C62 19.8 60.2 18 58 18Z"
          fill="url(#bellGrad)"
        />
        <circle cx="58" cy="71" r="6" fill="#71717a" />
        <defs>
          <linearGradient id="bellGrad" x1="34" y1="18" x2="82" y2="68" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f4f4f5" />
            <stop offset="0.6" stopColor="#d4d4d8" />
            <stop offset="1" stopColor="#a1a1aa" />
          </linearGradient>
        </defs>
      </svg>
    ),
  },
  {
    id: 'report-generator',
    title: 'Report Generator',
    description: 'Auto-classify incoming emails and route...',
    badgeColor: 'bg-cyan-500',
    defaultCategory: 'Reports',
    icon: <FileBarChart2 className="w-3 h-3 text-white" />,
    illustration: (
      <svg viewBox="0 0 120 90" className="w-24 h-20 drop-shadow-sm" fill="none">
        <path d="M36 42L60 32L84 42V66L60 76L36 66V42Z" fill="url(#boxBase)" />
        <path d="M38 42L60 51L82 42L60 33L38 42Z" fill="#52525b" />
        <path d="M36 42L24 34L48 24L60 32L36 42Z" fill="#d4d4d8" />
        <path d="M84 42L96 34L72 24L60 32L84 42Z" fill="#e4e4e7" />
        <path d="M48 34L66 20L76 30L58 44L48 34Z" fill="#3f3f46" />
        <path d="M60 51V76" stroke="#f4f4f5" strokeWidth="1" strokeOpacity="0.8" />
        <defs>
          <linearGradient id="boxBase" x1="36" y1="32" x2="84" y2="76" gradientUnits="userSpaceOnUse">
            <stop stopColor="#e4e4e7" />
            <stop offset="1" stopColor="#a1a1aa" />
          </linearGradient>
        </defs>
      </svg>
    ),
  },
];

const StatCard = ({
  label,
  value,
  subLabel,
  isActive,
  onClick,
}: {
  label: string;
  value: string;
  subLabel: string;
  isActive: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full text-left bg-white rounded-2xl border p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all cursor-pointer ${
      isActive
        ? 'border-[#1e1e1e] ring-2 ring-[#1e1e1e]/10'
        : 'border-[#e6e8ec] hover:border-[#d1d5db]'
    }`}
  >
    <div className="bg-[#f6f7f9] rounded-xl px-4 py-3.5 flex flex-col justify-between min-h-[104px]">
      <div className="flex items-center gap-2.5">
        <div className="w-6 h-6 rounded-md bg-white border border-[#e5e7eb] shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-center justify-center shrink-0">
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 text-[#1f2937]" fill="currentColor">
            <rect x="2" y="3" width="12" height="3" rx="1" />
            <rect x="2" y="7" width="4" height="6" rx="1" />
            <rect x="8" y="7" width="4" height="2.5" rx="1" opacity="0.35" />
          </svg>
        </div>
        <span className="text-[13px] font-medium text-[#4b5563]">{label}</span>
      </div>
      <div className="text-center text-2xl font-semibold tracking-wider text-[#1f2937] tabular-nums py-1">
        {value}
      </div>
    </div>
    <div className="flex items-center justify-between px-3 py-2">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-500">
        <span className="w-3 h-3 rounded-full border-[1.5px] border-dashed border-emerald-400 inline-block" />
        <span>{subLabel}</span>
      </div>
      <span className="w-3.5 h-3.5 rounded-full border-[1.5px] border-dashed border-[#cbd5e1] inline-block" />
    </div>
  </button>
);

export default function TasksAutomationView() {
  const [tasks, setTasks] = useState<TodoTask[]>(INITIAL_TASKS);
  const [isHydrated, setIsHydrated] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<TaskStatus | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Modal state for creating / editing a Todo task
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('General');
  const [formPriority, setFormPriority] = useState<TaskPriority>('Medium');
  const [formStatus, setFormStatus] = useState<TaskStatus>('TODO');
  const [formDueDate, setFormDueDate] = useState('2026-12-31');
  const [formNotes, setFormNotes] = useState('');

  // Hydrate tasks from localStorage after mount to avoid hydration mismatches
  useEffect(() => {
    const saved = localStorage.getItem('erp_todo_tasks');
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem('erp_todo_tasks', JSON.stringify(tasks));
  }, [isHydrated, tasks]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  };

  const countByStatus = (status: TaskStatus) =>
    tasks.filter((t) => t.status === status).length;

  const formatCount = (n: number) => String(n).padStart(2, '0');

  const handleToggleStatus = (status: TaskStatus) => {
    setSelectedStatus((prev) => (prev === status ? null : status));
  };

  const openCreateModal = (defaults?: Partial<TodoTask>) => {
    setEditingTaskId(null);
    setFormTitle(defaults?.title || '');
    setFormCategory(defaults?.category || 'General');
    setFormPriority(defaults?.priority || 'Medium');
    setFormStatus(defaults?.status || selectedStatus || 'TODO');
    setFormDueDate(defaults?.dueDate || '2026-12-31');
    setFormNotes(defaults?.notes || '');
    setIsModalOpen(true);
  };

  const openEditModal = (task: TodoTask) => {
    setEditingTaskId(task.id);
    setFormTitle(task.title);
    setFormCategory(task.category);
    setFormPriority(task.priority);
    setFormStatus(task.status);
    setFormDueDate(task.dueDate);
    setFormNotes(task.notes);
    setIsModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    if (editingTaskId) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === editingTaskId
            ? {
                ...t,
                title: formTitle.trim(),
                category: formCategory.trim() || 'General',
                priority: formPriority,
                status: formStatus,
                dueDate: formDueDate,
                notes: formNotes.trim(),
                badgeColor: STATUS_STYLES[formStatus].badge,
              }
            : t
        )
      );
      showToast(`Task "${formTitle.trim()}" updated!`);
    } else {
      const newTask: TodoTask = {
        id: `task-${Date.now()}`,
        title: formTitle.trim(),
        category: formCategory.trim() || 'General',
        priority: formPriority,
        status: formStatus,
        dueDate: formDueDate,
        notes: formNotes.trim(),
        createdAt: 'Just now',
        badgeColor: STATUS_STYLES[formStatus].badge,
      };
      setTasks((prev) => [newTask, ...prev]);
      setSelectedStatus(formStatus);
      showToast(`Task "${newTask.title}" added to ${formStatus}!`);
    }

    setIsModalOpen(false);
    setEditingTaskId(null);
  };

  const handleQuickStatusChange = (id: string, status: TaskStatus) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status, badgeColor: STATUS_STYLES[status].badge } : t
      )
    );
    showToast(`Moved task to ${status}`);
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    showToast('Task deleted');
  };

  const handleUseTemplate = (tpl: TemplateCard) => {
    openCreateModal({
      title: tpl.title,
      category: tpl.defaultCategory,
      notes: tpl.description,
      status: 'TODO',
    });
  };

  const filteredTasks = selectedStatus
    ? tasks.filter((t) => t.status === selectedStatus)
    : [];

  return (
    <div className="w-full min-h-[calc(100vh-110px)] bg-[#ffffff] rounded-[24px] p-5 sm:p-7 text-[#1f2937] font-sans border border-[#e6e8ec] shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1f1f1f] text-white text-xs font-medium shadow-xl">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* 1. HEADER ROW */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#1a1a1a]">
            Welcome Back, Priyanshu!
          </h1>
          <p className="text-xs sm:text-[13px] text-[#6b7280] mt-1">
            Automate tasks using AI in minutes. No code required.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#e5e7eb] text-xs font-medium text-[#374151] shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <Calendar className="w-3.5 h-3.5 text-[#6b7280]" />
            <span>27 April, 2026</span>
          </div>

          <button
            onClick={() => openCreateModal()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1e1e1e] hover:bg-[#333333] text-white text-xs font-medium shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Todo Task</span>
          </button>
        </div>
      </div>

      {/* 2. TOP 4 STATUS STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="TODO"
          value={formatCount(countByStatus('TODO'))}
          subLabel="from last week"
          isActive={selectedStatus === 'TODO'}
          onClick={() => handleToggleStatus('TODO')}
        />
        <StatCard
          label="Progress"
          value={formatCount(countByStatus('Progress'))}
          subLabel="from last week"
          isActive={selectedStatus === 'Progress'}
          onClick={() => handleToggleStatus('Progress')}
        />
        <StatCard
          label="On Hold"
          value={formatCount(countByStatus('On Hold'))}
          subLabel="from last week"
          isActive={selectedStatus === 'On Hold'}
          onClick={() => handleToggleStatus('On Hold')}
        />
        <StatCard
          label="Done"
          value={formatCount(countByStatus('Done'))}
          subLabel="from last week"
          isActive={selectedStatus === 'Done'}
          onClick={() => handleToggleStatus('Done')}
        />
      </div>

      {/* 3. MIDDLE PANEL: Status-filtered Tasks Table OR Central PR ERP Hub */}
      {selectedStatus ? (
        <div className="rounded-2xl border border-[#e6e8ec] bg-white overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          {/* Table Header */}
          <div className="px-5 py-4 flex items-center justify-between border-b border-[#f0f2f5]">
            <div className="flex items-center gap-2.5">
              <h2 className="text-[15px] font-semibold text-[#1f2937]">
                {selectedStatus} Tasks
              </h2>
              <span
                className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${STATUS_STYLES[selectedStatus].pill}`}
              >
                {filteredTasks.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedStatus(null)}
              className="text-xs font-medium text-[#4b5563] hover:text-[#111827] underline underline-offset-2 cursor-pointer"
            >
              Back to Hub
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#f7f8f9] text-[#6b7280] text-[11px] font-medium border-b border-[#eef0f3]">
                  <th className="py-2.5 px-5 font-medium">Task Name</th>
                  <th className="py-2.5 px-4 font-medium">Category</th>
                  <th className="py-2.5 px-4 font-medium">Priority</th>
                  <th className="py-2.5 px-4 font-medium">Due Date</th>
                  <th className="py-2.5 px-4 font-medium">Created</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f3f5] text-[#374151]">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-[#6b7280] text-xs">
                      No tasks in <span className="font-semibold text-[#1f2937]">{selectedStatus}</span> yet. Click{' '}
                      <button
                        type="button"
                        onClick={() => openCreateModal({ status: selectedStatus })}
                        className="underline font-medium text-[#1e1e1e] cursor-pointer"
                      >
                        + Todo Task
                      </button>{' '}
                      to add one.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => (
                    <tr key={task.id} className="hover:bg-[#fafafa] transition-colors">
                      <td className="py-3 px-5 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-5 h-5 rounded-md ${task.badgeColor} flex items-center justify-center text-white text-[10px] font-bold shrink-0`}
                          >
                            ✦
                          </span>
                          <div>
                            <div className="font-medium text-[#1f2937]">{task.title}</div>
                            {task.notes && (
                              <div className="text-[11px] text-[#9ca3af] max-w-[260px] truncate">
                                {task.notes}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#6b7280] whitespace-nowrap">{task.category}</td>
                      <td className={`py-3 px-4 whitespace-nowrap ${PRIORITY_STYLES[task.priority]}`}>
                        {task.priority}
                      </td>
                      <td className="py-3 px-4 text-[#4b5563] tabular-nums whitespace-nowrap">
                        {task.dueDate}
                      </td>
                      <td className="py-3 px-4 text-[#6b7280] whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#9ca3af]" />
                          <span>{task.createdAt}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <select
                          value={task.status}
                          onChange={(e) =>
                            handleQuickStatusChange(task.id, e.target.value as TaskStatus)
                          }
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border cursor-pointer focus:outline-none ${STATUS_STYLES[task.status].pill}`}
                        >
                          <option value="TODO">TODO</option>
                          <option value="Progress">Progress</option>
                          <option value="On Hold">On Hold</option>
                          <option value="Done">Done</option>
                        </select>
                      </td>
                      <td className="py-3 px-5 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(task)}
                            className="p-1 text-[#6b7280] hover:text-[#111827] cursor-pointer"
                            title="Edit Task"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTask(task.id)}
                            className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                            title="Delete Task"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Bottom tick-mark ruler strip */}
          <div
            className="h-3.5 w-full border-t border-[#efefef] bg-white"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to right, #e5e7eb 0px, #e5e7eb 1px, transparent 1px, transparent 6px)',
              backgroundSize: '100% 60%',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-[#eceef1] bg-[#fafafa] overflow-hidden shadow-[inset_0_0_0_1px_rgba(255,255,255,0.6)]">
          {/* Top tick-mark ruler strip */}
          <div
            className="h-3.5 w-full border-b border-[#efefef] bg-white"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to right, #e5e7eb 0px, #e5e7eb 1px, transparent 1px, transparent 6px)',
              backgroundSize: '100% 60%',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          />

          {/* Hub Canvas */}
          <div className="relative h-[300px] sm:h-[340px] w-full flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,#f3f4f6_0%,#fbfbfc_68%,#ffffff_100%)]">
            <svg
              viewBox="0 0 800 320"
              className="w-full h-full max-w-[760px]"
              fill="none"
              preserveAspectRatio="xMidYMid meet"
            >
              {/* Left Top -> Trello */}
              <path d="M 350 160 L 320 160 Q 304 160 304 144 L 304 72 Q 304 56 288 56 L 265 56" stroke="#d1d5db" strokeWidth="1.2" />
              {/* Left Mid -> Monday */}
              <path d="M 350 160 L 210 160" stroke="#d1d5db" strokeWidth="1.2" />
              {/* Left Lower Mid -> Asana */}
              <path d="M 350 160 L 304 160 Q 288 160 288 176 L 288 202 Q 288 214 276 214 L 265 214" stroke="#d1d5db" strokeWidth="1.2" />
              {/* Left Bottom -> Intercom */}
              <path d="M 350 160 L 340 160 Q 324 160 324 176 L 324 252 Q 324 268 308 268 L 285 268" stroke="#d1d5db" strokeWidth="1.2" />

              {/* Right Top -> Globe/Dribbble */}
              <path d="M 450 160 L 460 160 Q 476 160 476 144 L 476 72 Q 476 56 492 56 L 495 56" stroke="#d1d5db" strokeWidth="1.2" />
              {/* Right Upper Mid -> Zendesk */}
              <path d="M 450 160 L 464 160 Q 476 160 476 148 L 476 122 Q 476 110 488 110 L 500 110" stroke="#d1d5db" strokeWidth="1.2" />
              {/* Right Mid -> Slack */}
              <path d="M 450 160 L 570 160" stroke="#d1d5db" strokeWidth="1.2" />
              {/* Right Bottom -> Arrow/Linear */}
              <path d="M 450 160 L 460 160 Q 476 160 476 176 L 476 244 Q 476 260 492 260 L 515 260" stroke="#d1d5db" strokeWidth="1.2" />

              {/* Central Hub Node: PR ERP Brand Logo */}
              <g filter="url(#hubShadow)">
                <rect x="342" y="130" width="116" height="60" rx="16" fill="#eef2f9" />
                <rect x="342.5" y="130.5" width="115" height="59" rx="15.5" stroke="#d6e0ed" />
                <rect x="357" y="147" width="7" height="26" rx="3.5" fill="#0a2046" />
                <rect x="367" y="147" width="7" height="26" rx="3.5" fill="#2563eb" />
                <text
                  x="384"
                  y="167"
                  fontFamily="var(--font-sans), ui-sans-serif, system-ui, sans-serif"
                  fontSize="19"
                  fontWeight="800"
                  letterSpacing="-0.5"
                  fill="#0a2046"
                >
                  PR
                </text>
                <text
                  x="415"
                  y="166"
                  fontFamily="var(--font-sans), ui-sans-serif, system-ui, sans-serif"
                  fontSize="14"
                  fontWeight="600"
                  letterSpacing="0.5"
                  fill="#3b82f6"
                >
                  ERP
                </text>
              </g>

              {/* Left Node 1 */}
              <g filter="url(#nodeShadow)" transform="translate(222, 34)">
                <rect width="44" height="44" rx="10" fill="#ffffff" stroke="#eceef1" />
                <rect x="13" y="13" width="18" height="18" rx="3" fill="#27272a" />
                <rect x="16" y="16" width="5" height="10" rx="1" fill="#ffffff" />
                <rect x="23" y="16" width="5" height="6" rx="1" fill="#ffffff" />
              </g>

              {/* Left Node 2 */}
              <g filter="url(#nodeShadow)" transform="translate(166, 138)">
                <rect width="44" height="44" rx="10" fill="#ffffff" stroke="#eceef1" />
                <rect x="11" y="16" width="4.5" height="12" rx="2.2" transform="rotate(20 11 16)" fill="#18181b" />
                <rect x="19" y="16" width="4.5" height="12" rx="2.2" transform="rotate(20 19 16)" fill="#52525b" />
                <circle cx="30" cy="24" r="2.6" fill="#71717a" />
              </g>

              {/* Left Node 3 */}
              <g filter="url(#nodeShadow)" transform="translate(230, 198)">
                <rect width="34" height="34" rx="9" fill="#ffffff" stroke="#eceef1" />
                <circle cx="17" cy="12" r="3" fill="#52525b" />
                <circle cx="12.5" cy="20" r="3" fill="#71717a" />
                <circle cx="21.5" cy="20" r="3" fill="#a1a1aa" />
              </g>

              {/* Left Node 4 */}
              <g filter="url(#nodeShadow)" transform="translate(242, 246)">
                <rect width="44" height="44" rx="10" fill="#ffffff" stroke="#eceef1" />
                <rect x="12" y="12" width="20" height="20" rx="4" fill="#27272a" />
                <path d="M16 17V24M19 16V25M22 16V25M25 16V25M28 17V24" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
                <path d="M16 27Q22 30 28 27" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />
              </g>

              {/* Right Node 1 */}
              <g filter="url(#nodeShadow)" transform="translate(495, 34)">
                <rect width="44" height="44" rx="10" fill="#ffffff" stroke="#eceef1" />
                <circle cx="22" cy="22" r="10" stroke="#3f3f46" strokeWidth="1.6" />
                <path d="M13 19C18 19 25 20 31 24M15 29C19 24 23 19 27 13M18 12C22 17 25 23 26 31" stroke="#3f3f46" strokeWidth="1.3" />
              </g>

              {/* Right Node 2 */}
              <g filter="url(#nodeShadow)" transform="translate(492, 92)">
                <rect width="34" height="34" rx="9" fill="#ffffff" stroke="#eceef1" />
                <path d="M10 12H16L10 19V12ZM18 22H24V15L18 22ZM18 12H24V15L18 12ZM10 19H16V22L10 19Z" fill="#27272a" />
              </g>

              {/* Right Node 3 */}
              <g filter="url(#nodeShadow)" transform="translate(568, 138)">
                <rect width="44" height="44" rx="10" fill="#ffffff" stroke="#eceef1" />
                <path d="M14 21H22M14 26H22M20 14V22M25 14V22M22 25H30M22 20H30M20 22V30M25 22V30" stroke="#27272a" strokeWidth="2.6" strokeLinecap="round" />
              </g>

              {/* Right Node 4 */}
              <g filter="url(#nodeShadow)" transform="translate(514, 238)">
                <rect width="44" height="44" rx="10" fill="#ffffff" stroke="#eceef1" />
                <path d="M14 16L18 20L14 24M20 16L24 20L20 24M26 16L30 20L26 24" stroke="#27272a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </g>

              <defs>
                <filter id="hubShadow" x="322" y="118" width="156" height="100" filterUnits="userSpaceOnUse">
                  <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#0a2046" floodOpacity="0.12" />
                </filter>
                <filter id="nodeShadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#0f172a" floodOpacity="0.06" />
                </filter>
              </defs>
            </svg>
          </div>

          {/* Bottom tick-mark ruler strip */}
          <div
            className="h-3.5 w-full border-t border-[#efefef] bg-white"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to right, #e5e7eb 0px, #e5e7eb 1px, transparent 1px, transparent 6px)',
              backgroundSize: '100% 60%',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          />
        </div>
      )}

      {/* 4. QUICK START SECTION */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-[#1f2937]">Quick Start</h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => showToast('Showing previous templates')}
              className="w-7 h-7 rounded-full border border-[#e5e7eb] bg-white hover:bg-[#f3f4f6] flex items-center justify-center text-[#6b7280] cursor-pointer transition-colors"
              aria-label="Previous templates"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => showToast('Showing more templates')}
              className="w-7 h-7 rounded-full border border-[#e5e7eb] bg-white hover:bg-[#f3f4f6] flex items-center justify-center text-[#374151] cursor-pointer transition-colors"
              aria-label="Next templates"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#eceef1] bg-[#fafafa] p-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                className="bg-white rounded-xl border border-[#e8eaed] p-2.5 flex flex-col justify-between hover:border-[#d1d5db] hover:shadow-sm transition-all"
              >
                <div className="relative h-32 rounded-lg bg-[#f9fafb] border border-[#f0f2f5] flex items-center justify-center overflow-hidden mb-3">
                  <div className="absolute inset-x-0 top-1/2 h-px bg-[#eceef1]" />
                  <div className="relative z-10">{tpl.illustration}</div>
                </div>

                <div className="px-1 space-y-1 mb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${tpl.badgeColor}`}
                    >
                      {tpl.icon}
                    </span>
                    <h3 className="text-xs font-semibold text-[#1f2937] truncate">
                      {tpl.title}
                    </h3>
                  </div>
                  <p className="text-[11px] text-[#6b7280] leading-snug line-clamp-1">
                    {tpl.description}
                  </p>
                </div>

                <button
                  onClick={() => handleUseTemplate(tpl)}
                  className="w-full py-2 rounded-lg bg-white hover:bg-[#f9fafb] border border-[#e5e7eb] text-[11px] font-medium text-[#374151] transition-colors cursor-pointer"
                >
                  Use this Template
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Create / Edit Todo Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="bg-white border border-[#e5e7eb] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#f0f2f5] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#1f2937]">
                {editingTaskId ? 'Edit Todo Task' : 'New Todo Task'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-[#6b7280] hover:bg-[#f3f4f6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveTask} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-[#374151] mb-1">Task Title</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Send payment reminder to Sharma Infotech"
                  className="w-full px-3 py-2 rounded-xl border border-[#d1d5db] text-[#1f2937] focus:outline-none focus:border-[#1f2937]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#374151] mb-1">Category</label>
                  <input
                    type="text"
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    placeholder="Billing / GST / Sales"
                    className="w-full px-3 py-2 rounded-xl border border-[#d1d5db] text-[#1f2937] focus:outline-none focus:border-[#1f2937]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#374151] mb-1">Due Date</label>
                  <input
                    type="date"
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#d1d5db] text-[#1f2937] focus:outline-none focus:border-[#1f2937]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#374151] mb-1">Priority</label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as TaskPriority)}
                    className="w-full px-3 py-2 rounded-xl border border-[#d1d5db] text-[#1f2937] bg-white focus:outline-none focus:border-[#1f2937]"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#374151] mb-1">Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as TaskStatus)}
                    className="w-full px-3 py-2 rounded-xl border border-[#d1d5db] text-[#1f2937] bg-white focus:outline-none focus:border-[#1f2937]"
                  >
                    <option value="TODO">TODO</option>
                    <option value="Progress">Progress</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Done">Done</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#374151] mb-1">Notes</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  rows={2}
                  placeholder="Optional details..."
                  className="w-full px-3 py-2 rounded-xl border border-[#d1d5db] text-[#1f2937] focus:outline-none focus:border-[#1f2937] resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#f0f2f5]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#e5e7eb] font-medium text-[#4b5563] hover:bg-[#f9fafb] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1e1e1e] hover:bg-[#333333] font-medium text-white cursor-pointer"
                >
                  {editingTaskId ? 'Save Changes' : 'Save Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
