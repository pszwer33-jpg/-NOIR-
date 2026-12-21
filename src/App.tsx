/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle2, Info, X, AlertCircle } from 'lucide-react';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CustomerPortal } from './components/customer/CustomerPortal';
import { NoireProvider, useNoire } from './store/useNoireStore';

const ToastBanner: React.FC = () => {
  const { toast, dismissToast } = useNoire();
  if (!toast) return null;

  return (
    <div
      role="status"
      className={`fixed bottom-5 right-5 z-[60] max-w-sm px-4 py-3 rounded-lg border shadow-2xl flex items-center gap-3 text-xs transition-all ${
        toast.type === 'error'
          ? 'bg-[#261416] border-rose-500/50 text-rose-100'
          : toast.type === 'info'
            ? 'bg-[#17171C] border-white/20 text-[#F5F2EC]'
            : 'bg-[#1C1812] border-[#D4AF72]/60 text-[#F5F2EC]'
      }`}
    >
      {toast.type === 'error' ? (
        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
      ) : toast.type === 'info' ? (
        <Info className="w-4 h-4 text-[#B7B0A3] shrink-0" />
      ) : (
        <CheckCircle2 className="w-4 h-4 text-[#E7C996] shrink-0" />
      )}
      <span className="leading-snug flex-1">{toast.text}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="ปิดการแจ้งเตือน"
        className="text-[#817A6F] hover:text-[#F5F2EC] shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

const NoireShell: React.FC = () => {
  const [viewMode, setViewMode] = useState<'customer' | 'admin'>('customer');

  return (
    <>
      {viewMode === 'customer' ? (
        <CustomerPortal
          onOpenAdmin={() => {
            setViewMode('admin');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
        />
      ) : (
        <AdminDashboard
          onBackToCustomer={() => {
            setViewMode('customer');
            window.scrollTo({ top: 0, behavior: 'auto' });
          }}
        />
      )}
      <ToastBanner />
    </>
  );
};

export default function App() {
  return (
    <NoireProvider>
      <NoireShell />
    </NoireProvider>
  );
}
