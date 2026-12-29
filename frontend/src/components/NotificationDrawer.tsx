import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCheck, ArrowUpRight } from 'lucide-react';
import { NotificationItem, PageId } from '../types';
import { SeverityBadge } from './Badges';

interface NotificationDrawerProps {
  open: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onSelect: (item: NotificationItem) => void;
  onNavigate: (page: PageId) => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  open,
  onClose,
  notifications,
  onMarkAllRead,
  onSelect,
  onNavigate,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-[#20DDF0]/25 bg-[#0B1220]"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 bg-[#111B2E]/90">
              <div>
                <h3 className="font-display text-base font-semibold text-white">Notification Center</h3>
                <p className="text-[11px] text-slate-400">Live simulated alert stream</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={onMarkAllRead}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-[#20DDF0] hover:bg-[#17243A] transition-colors"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all
                </button>
                <button
                  onClick={onClose}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-[#17243A] hover:text-white"
                  aria-label="Close notifications"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  onClick={() => {
                    onSelect(n);
                    onNavigate(n.targetPage);
                    onClose();
                  }}
                  className={`w-full text-left rounded-xl border p-3.5 transition-all ${
                    n.read
                      ? 'border-slate-800 bg-[#0F172A]/60 opacity-80 hover:opacity-100'
                      : 'border-[#20DDF0]/30 bg-[#111B2E] hover:border-[#20DDF0]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <SeverityBadge severity={n.severity} pulse={!n.read && n.severity === 'critical'} />
                    <span className="font-mono text-[10px] text-slate-400">{n.time}</span>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-white flex items-center justify-between gap-2">
                    <span>{n.title}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">{n.description}</p>
                </button>
              ))}
            </div>

            <div className="border-t border-slate-800 p-3">
              <button
                onClick={() => {
                  onNavigate('alerts');
                  onClose();
                }}
                className="w-full rounded-xl border border-[#4285FF]/35 bg-[#4285FF]/15 hover:bg-[#4285FF]/25 py-2 text-xs font-semibold text-white transition-colors"
              >
                Open Incident Command Queue
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
