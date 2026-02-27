import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar as CalendarIcon, X } from 'lucide-react';

interface CalendarModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: any;
}

export default function CalendarModal({ isOpen, onClose, event }: CalendarModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-[440px] overflow-hidden rounded-[32px] bg-white p-8 soft-shadow"
        >
          <button
            onClick={onClose}
            className="absolute right-6 top-6 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
            <CalendarIcon className="h-8 w-8" />
          </div>

          <h2 className="mb-3 text-2xl font-bold text-gray-900 font-display">Ajouter au calendrier</h2>
          <p className="mb-8 text-gray-500 leading-relaxed">
            Lorsque vous vous inscrivez, nous vous envoyons un e-mail qui devrait avoir ajouté cet événement à votre calendrier.
            <br /><br />
            Vous pouvez également cliquer sur l'un des boutons ci-dessous pour ajouter manuellement l'événement à votre calendrier.
          </p>

          <div className="flex flex-col gap-3">
            <button className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#eef2ff] px-6 py-4 font-semibold text-[#4f46e5] transition-colors hover:bg-[#e0e7ff]">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"/>
              </svg>
              Google Calendar
            </button>
            <button className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#f3e8ff] px-6 py-4 font-semibold text-[#9333ea] transition-colors hover:bg-[#e9d5ff]">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22 22.5H2V1.5h20v21zM2.5 22h19V2h-19v20z"/>
                <path d="M12 18.5c-3.584 0-6.5-2.916-6.5-6.5s2.916-6.5 6.5-6.5 6.5 2.916 6.5 6.5-2.916 6.5-6.5 6.5zm0-12c-3.033 0-5.5 2.467-5.5 5.5s2.467 5.5 5.5 5.5 5.5-2.467 5.5-5.5-2.467-5.5-5.5-5.5z"/>
                <path d="M12 16.5c-2.481 0-4.5-2.019-4.5-4.5s2.019-4.5 4.5-4.5 4.5 2.019 4.5 4.5-2.019 4.5-4.5 4.5zm0-8c-1.93 0-3.5 1.57-3.5 3.5s1.57 3.5 3.5 3.5 3.5-1.57 3.5-3.5-1.57-3.5-3.5-3.5z"/>
              </svg>
              Yahoo
            </button>
            <button className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#fffbeb] px-6 py-4 font-semibold text-[#d97706] transition-colors hover:bg-[#fef3c7]">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M11.5 2.5v9h-9v-9h9zm10 0v9h-9v-9h9zm-10 10v9h-9v-9h9zm10 0v9h-9v-9h9z"/>
              </svg>
              Outlook.com
            </button>
            <button className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gray-100 px-6 py-4 font-semibold text-gray-700 transition-colors hover:bg-gray-200">
              <CalendarIcon className="h-5 w-5" />
              iCal (Apple / Outlook)
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
