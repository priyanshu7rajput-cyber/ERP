'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Lightbulb,
  AlarmClock,
  Zap,
  CheckCheck,
  Trash2,
  Bell,
  Cpu,
  ChevronRight,
} from 'lucide-react';

export interface NotificationItem {
  id: string;
  category: 'Device Status' | 'Reminders' | 'Cost Alert' | 'New Device';
  title: string;
  time: string;
  isUnread: boolean;
  icon: 'lightbulb' | 'reminder' | 'cost' | 'device';
}

const initialNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    category: 'Device Status',
    title: 'Your smart lights turn off suddenly',
    time: '12:45 AM',
    isUnread: true,
    icon: 'lightbulb',
  },
  {
    id: 'notif-2',
    category: 'Reminders',
    title: 'Routine 1 will be active in 10 minutes',
    time: 'Aug 16',
    isUnread: true,
    icon: 'reminder',
  },
  {
    id: 'notif-3',
    category: 'Cost Alert',
    title: 'Your electricity costs have increased from last...',
    time: 'Nov 1',
    isUnread: false,
    icon: 'cost',
  },
  {
    id: 'notif-4',
    category: 'Cost Alert',
    title: 'Your electricity costs have increased from last month',
    time: 'Nov 1',
    isUnread: false,
    icon: 'cost',
  },
  {
    id: 'notif-5',
    category: 'Cost Alert',
    title: 'Your electricity costs have increased from last quarter',
    time: 'Nov 1',
    isUnread: false,
    icon: 'cost',
  },
  {
    id: 'notif-6',
    category: 'New Device',
    title: 'Mi LED Smart Lamp 2 connected to main hub',
    time: 'Oct 28',
    isUnread: false,
    icon: 'device',
  },
];

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>(initialNotifications);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const panelRef = useRef<HTMLDivElement>(null);

  const categories = ['All', 'New Device', 'Device Status', 'Reminders', 'Cost Alert'];

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  // Handle Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredNotifications =
    activeCategory === 'All'
      ? notifications
      : notifications.filter((n) => n.category === activeCategory);

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isUnread: false })));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const toggleItemRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isUnread: !n.isUnread } : n))
    );
  };

  const renderIcon = (type: NotificationItem['icon']) => {
    switch (type) {
      case 'lightbulb':
        return <Lightbulb className="w-4 h-4 text-slate-800 stroke-[2]" />;
      case 'reminder':
        return <AlarmClock className="w-4 h-4 text-slate-800 stroke-[2]" />;
      case 'cost':
        return <Zap className="w-4 h-4 text-slate-800 stroke-[2]" />;
      case 'device':
        return <Cpu className="w-4 h-4 text-slate-800 stroke-[2]" />;
    }
  };

  return (
    <div
      ref={panelRef}
      className="absolute right-0 top-12 sm:top-14 w-[92vw] sm:w-[410px] bg-white rounded-[32px] shadow-[0_20px_60px_-15px_rgba(6,39,87,0.18)] border border-slate-100 p-5 sm:p-6 z-50 animate-in fade-in zoom-in-95 duration-200 select-none text-slate-800"
    >
      {/* Header: Title + Close Button */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Notifications</h2>
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
          title="Close"
        >
          <X className="w-4 h-4 stroke-[2.2]" />
        </button>
      </div>

      {/* Filter Pill Tabs (Exact same as screenshot) */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-3 mb-2">
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`transition-all duration-150 text-xs font-medium rounded-full cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-black text-white px-4 py-2 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-black px-3.5 py-2 hover:bg-slate-100/70'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Notifications List */}
      <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1 no-scrollbar">
        {filteredNotifications.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <Bell className="w-8 h-8 mx-auto text-slate-300 stroke-[1.5] mb-2" />
            <p className="text-xs font-semibold">No notifications in {activeCategory}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">All updates have been cleared.</p>
          </div>
        ) : (
          filteredNotifications.map((item) => (
            <div
              key={item.id}
              onClick={() => toggleItemRead(item.id)}
              className="group relative bg-[#f8fafc]/90 hover:bg-[#f1f5f9] rounded-[22px] p-3.5 flex items-start gap-3.5 transition-all cursor-pointer border border-slate-100/60 hover:border-slate-200/80"
            >
              {/* Left Circular Icon Container with Unread Orange Dot */}
              <div className="relative shrink-0 mt-0.5">
                {/* Orange Dot matching screenshot */}
                {item.isUnread && (
                  <span className="absolute -top-1 -left-1 w-2.5 h-2.5 rounded-full bg-[#ff5722] ring-2 ring-white" />
                )}
                <div className="w-9 h-9 rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] border border-slate-100 flex items-center justify-center">
                  {renderIcon(item.icon)}
                </div>
              </div>

              {/* Text Information */}
              <div className="flex-1 min-w-0 pr-1">
                <div className="flex items-center justify-between mb-0.5">
                  <span className="text-[11px] font-medium text-slate-400 tracking-tight">
                    {item.category}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400 shrink-0 ml-2">
                    {item.time}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-800 leading-snug truncate">
                  {item.title}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Controls: Mark all read & Clear */}
      {notifications.length > 0 && (
        <div className="border-t border-slate-100 mt-3 pt-3 flex items-center justify-between text-[11px]">
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-1.5 text-slate-500 hover:text-slate-800 font-medium transition-colors cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Mark all as read</span>
          </button>
          <button
            onClick={clearAll}
            className="flex items-center gap-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear all</span>
          </button>
        </div>
      )}
    </div>
  );
}
