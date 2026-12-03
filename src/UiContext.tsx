import React, { useState, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --------------------------------------------
// UI: Toasts + Dialogs (no browser popups)
// --------------------------------------------

export type ToastVariant = 'success' | 'error' | 'info';
export type Toast = { id: string; message: string; variant: ToastVariant };

export type DialogState =
  | null
  | { type: 'alert'; title?: string; message: string; resolve: () => void }
  | { type: 'confirm'; title?: string; message: string; resolve: (v: boolean) => void }
  | { type: 'prompt'; title?: string; message: string; defaultValue?: string; resolve: (v: string | null) => void };

export type UiApi = {
  toast: (message: string, variant?: ToastVariant) => void;
  alert: (message: string, title?: string) => Promise<void>;
  confirm: (message: string, title?: string) => Promise<boolean>;
  prompt: (message: string, defaultValue?: string, title?: string) => Promise<string | null>;
};

const UiContext = createContext<UiApi | null>(null);

export const useUi = () => {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error('useUi must be used within UiProvider');
  return ctx;
};

export const UiProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [dialog, setDialog] = useState<DialogState>(null);

  const toast: UiApi['toast'] = (message, variant = 'info') => {
    const id = `t-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
    const next: Toast = { id, message, variant };
    setToasts((prev) => [...prev, next]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  const alert: UiApi['alert'] = (message, title) =>
    new Promise<void>((resolve) => setDialog({ type: 'alert', title, message, resolve }));

  const confirm: UiApi['confirm'] = (message, title) =>
    new Promise<boolean>((resolve) => setDialog({ type: 'confirm', title, message, resolve }));

  const prompt: UiApi['prompt'] = (message, defaultValue, title) =>
    new Promise<string | null>((resolve) =>
      setDialog({ type: 'prompt', title, message, defaultValue, resolve })
    );

  return (
    <UiContext.Provider value={{ toast, alert, confirm, prompt }}>
      {children}

      {/* Toasts */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[1000] space-y-2 px-4 w-full max-w-md">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              className={cn(
                "rounded-2xl shadow-2xl border px-4 py-3 font-bold text-sm backdrop-blur-md",
                t.variant === 'success' && "bg-green-50/95 border-green-200 text-green-800",
                t.variant === 'error' && "bg-red-50/95 border-red-200 text-red-800",
                t.variant === 'info' && "bg-white/95 border-slate-200 text-slate-800"
              )}
            >
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Dialog */}
      <AnimatePresence>
        {dialog && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-[1000]"
              onClick={() => {
                if (!dialog) return;
                if (dialog.type === 'alert') {
                  const r = dialog.resolve;
                  setDialog(null);
                  r();
                } else if (dialog.type === 'confirm') {
                  const r = dialog.resolve;
                  setDialog(null);
                  r(false);
                } else if (dialog.type === 'prompt') {
                  const r = dialog.resolve;
                  setDialog(null);
                  r(null);
                }
              }}
            />
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.98 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-[1010] max-w-lg mx-auto bg-white rounded-[2rem] shadow-2xl border border-slate-100 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-slate-100">
                <p className="text-lg font-black text-slate-900">{dialog.title || 'Please confirm'}</p>
                <p className="text-sm text-slate-600 font-medium mt-1 whitespace-pre-wrap">{dialog.message}</p>
              </div>

              {dialog.type === 'prompt' && (
                <div className="p-6">
                  <PromptBody
                    defaultValue={dialog.defaultValue || ''}
                    onCancel={() => {
                      const r = dialog.resolve;
                      setDialog(null);
                      r(null);
                    }}
                    onOk={(v) => {
                      const r = dialog.resolve;
                      setDialog(null);
                      r(v);
                    }}
                  />
                </div>
              )}

              {dialog.type !== 'prompt' && (
                <div className="p-6 flex justify-end gap-3">
                  {dialog.type === 'confirm' && (
                    <button
                      onClick={() => {
                        const r = dialog.resolve;
                        setDialog(null);
                        r(false);
                      }}
                      className="px-5 py-2 rounded-xl border border-slate-200 bg-white font-black text-slate-700 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    onClick={() => {
                      if (!dialog) return;
                      if (dialog.type === 'alert') {
                        const r = dialog.resolve;
                        setDialog(null);
                        r();
                      } else if (dialog.type === 'confirm') {
                        const r = dialog.resolve;
                        setDialog(null);
                        r(true);
                      }
                    }}
                    className="px-6 py-2 rounded-xl bg-star-red text-white font-black hover:bg-red-600"
                  >
                    OK
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </UiContext.Provider>
  );
};

const PromptBody = ({
  defaultValue,
  onCancel,
  onOk,
}: {
  defaultValue: string;
  onCancel: () => void;
  onOk: (value: string) => void;
}) => {
  const [value, setValue] = useState(defaultValue);
  return (
    <div className="space-y-4">
      <input
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onOk(value);
          if (e.key === 'Escape') onCancel();
        }}
        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 font-bold"
      />
      <div className="flex justify-end gap-3">
        <button onClick={onCancel} className="px-5 py-2 rounded-xl border border-slate-200 bg-white font-black text-slate-700 hover:bg-slate-50">
          Cancel
        </button>
        <button onClick={() => onOk(value)} className="px-6 py-2 rounded-xl bg-star-red text-white font-black hover:bg-red-600">
          OK
        </button>
      </div>
    </div>
  );
};
