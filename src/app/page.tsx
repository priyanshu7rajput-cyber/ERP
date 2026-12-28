'use client';

import React from 'react';
import { useERP } from '@/context/ERPContext';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import DashboardView from '@/components/dashboard/DashboardView';
import TasksAutomationView from '@/components/tasks/TasksAutomationView';
import SalesView from '@/components/sales/SalesView';
import SalesReturnView from '@/components/sales-return/SalesReturnView';
import PurchaseView from '@/components/purchase/PurchaseView';
import PurchaseReturnView from '@/components/purchase-return/PurchaseReturnView';
import BankingView from '@/components/banking/BankingView';
import InventoryView from '@/components/inventory/InventoryView';
import PartiesView from '@/components/parties/PartiesView';
import SettingsView from '@/components/settings/SettingsView';
import ReportsView from '@/components/reports/ReportsView';

export default function Home() {
  const { activeTab } = useERP();

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'reports':
        return <ReportsView />;
      case 'tasks':
        return <TasksAutomationView />;
      case 'sales':
        return <SalesView />;
      case 'sales-return':
        return <SalesReturnView />;
      case 'purchase':
        return <PurchaseView />;
      case 'purchase-return':
        return <PurchaseReturnView />;
      case 'banking':
        return <BankingView />;
      case 'inventory':
        return <InventoryView />;
      case 'parties':
        return <PartiesView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#e8ecf1] flex flex-col justify-start">
      {/* Full-bleed Application Canvas */}
      <div className="w-full max-w-full bg-[#e8ecf1] overflow-x-hidden flex flex-col min-h-screen">
        {/* Top Navbar */}
        <Navbar />

        {/* Main Body: Left Floating Vertical Icon Rail + Content Canvas */}
        <div className="flex-1 flex flex-col md:flex-row items-stretch min-w-0 w-full max-w-full overflow-x-hidden pt-[62px] print:pt-0">
          {/* Vertical Floating Pill Dock */}
          <Sidebar />

          {/* Core Module Content Area */}
          <main className="flex-1 p-2 sm:p-3 md:p-4 md:pl-3 overflow-y-auto overflow-x-hidden min-w-0 w-full">
            {renderContent()}
          </main>
        </div>
      </div>
    </div>
  );
}
