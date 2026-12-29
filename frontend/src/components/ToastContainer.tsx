import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle, ShieldAlert, X } from 'lucide-react';
import { ToastItem } from '../types';

export const ToastContainer: React.FC<{
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  const iconMap = {
    info: <Info className="h-4 w-4 text-[#20DDF0]" />,
    success: <CheckCircle2 className="h-4 w-4 text-[#20D6A0]" />,
    warning: <AlertTriangle className="h-4 w-4 text-[#FFB547]" />,
    critical: <ShieldAlert className="h-4 w-4 text-[#FF526B]" />,
  };
  const borderMap = {
    info: 'border-[#20DDF0]/35',
    success: 'border-[#20D6A0]/35',
    warning: 'border-[#FFB547]/35',
    critical: 'border-[#FF526B]/45',
  };

  return (
    <div className="fixed bottom-5 right-5 z-[70] flex flex-col gap-2.5 w-[340px] max-w-[92vw] pointer-events-none no-print">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border ${borderMap[t.type]} bg-[#0E1729]/95 backdrop-blur-xl px-4 py-3 shadow-2xl shadow-black/60`}
          >
            <div className="mt-0.5 shrink-0">{iconMap[t.type]}</div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white">{t.title}</p>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{t.message}</p>
            </div>
            <button
              onClick={() => onDismiss(t.id)}
              className="text-slate-500 hover:text-white transition-colors"
              aria-label="Dismiss toast"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
