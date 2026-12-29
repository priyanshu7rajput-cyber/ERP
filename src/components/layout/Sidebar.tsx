'use client';

import React from 'react';
import { useERP } from '@/context/ERPContext';
import { ActiveTab } from '@/types/erp';
import {
  LayoutDashboard,
  Sparkles,
  UserCheck,
  Receipt,
  RotateCcw,
  ShoppingBag,
  Undo2,
  Landmark,
  Boxes,
  Users2,
  Sliders,
  BarChart3,
} from 'lucide-react';

interface RailItem {
  id: ActiveTab;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

export default function Sidebar() {
  const { activeTab, setActiveTab } = useERP();

  const railItems: RailItem[] = [
    {
      id: 'dashboard',
      title: 'ERP Dashboard',
      subtitle: 'Analytics & Parts Map',
      icon: LayoutDashboard,
    },
    {
      id: 'reports',
      title: 'Reports & Audit',
      subtitle: 'Overview & Fiscal Metrics',
      icon: BarChart3,
    },
    {
      id: 'tasks',
      title: 'Mytasky Automation',
      subtitle: 'Tasks & AI Bot Suite',
      icon: Sparkles,
    },
    {
      id: 'sales',
      title: 'Sales Invoices',
      subtitle: 'GST Billing',
      icon: Receipt,
    },
    {
      id: 'sales-return',
      title: 'Sales Returns',
      subtitle: 'Credit Notes',
      icon: RotateCcw,
    },
    {
      id: 'purchase',
      title: 'Purchase Bills',
      subtitle: 'Vendor Inward',
      icon: ShoppingBag,
    },
    {
      id: 'purchase-return',
      title: 'Purchase Returns',
      subtitle: 'Debit Notes',
      icon: Undo2,
    },
    {
      id: 'banking',
      title: 'Cash & Bank',
      subtitle: 'Ledgers & Vouchers',
      icon: Landmark,
    },
    {
      id: 'inventory',
      title: 'Inventory Master',
      subtitle: 'HSN & Stock',
      icon: Boxes,
    },
    {
      id: 'parties',
      title: 'Contacts',
      subtitle: 'Customers & Suppliers',
      icon: Users2,
    },
    {
      id: 'settings',
      title: 'Branches & Cloud DB',
      subtitle: 'Settings',
      icon: Sliders,
    },
  ];

  return (
    <aside className="p-2 md:p-0 shrink-0 flex items-center md:items-start justify-center md:w-[68px] overflow-x-auto md:overflow-visible print:hidden">
      {/* Floating Pill Dock: Horizontal on Mobile, Fixed Vertical Rail on Desktop */}
        <div className="bg-white rounded-full shadow-[0_4px_25px_rgba(6,39,87,0.08)] border border-[#d6e0ed] py-2 px-3 md:py-3 md:px-2 flex flex-row md:flex-col items-center md:justify-between gap-2 md:gap-0 md:fixed md:left-3 md:top-[74px] md:bottom-4 z-30 max-w-[95vw] md:max-w-none overflow-x-auto md:overflow-visible">
          {railItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <div key={item.id} className="relative group flex items-center shrink-0">
                <button
                  onClick={() => setActiveTab(item.id)}
                  title={item.title}
                  className={`w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${isActive
                    ? 'bg-[#0a2046] text-white shadow-md shadow-blue-950/25 scale-105'
                    : 'text-[#7c8ba1] hover:text-[#06204c] hover:bg-[#e8ecf1]'
                    }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : ''}`} />
                </button>

                {/* Dot indicator as seen next to the active icon in reference image */}
                {isActive && (
                  <span className="hidden md:block absolute -right-1 w-1.5 h-1.5 rounded-full bg-[#0a2046]" />
                )}

                {/* Hover Tooltip Card */}
                <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-[#0a2046] text-white rounded-xl text-xs font-semibold shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap">
                  <div>{item.title}</div>
                  <div className="text-[10px] text-blue-200 font-normal font-mono">{item.subtitle}</div>
                </div>
              </div>
            );
          })}
        </div>
    </aside>
  );
}
