import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Calendar, Apple } from 'lucide-react';

interface ICalModalProps {
  isOpen: boolean;
  onClose: () => void;
  feedUrl: string;
}

function toWebcalUrl(feedUrl: string): string {
  return feedUrl.replace(/^https?:\/\//, 'webcal://');
}

export default function ICalModal({ isOpen, onClose, feedUrl }: ICalModalProps) {
  const [feedback, setFeedback] = useState<string | null>(null);

  const links = useMemo(() => {
    const webcalUrl = toWebcalUrl(feedUrl);
    const encodedFeedUrl = encodeURIComponent(feedUrl);
    const encodedWebcalUrl = encodeURIComponent(webcalUrl);
    const encodedName = encodeURIComponent('Jérémie Alcaraz — Events');

    return {
      google: `https://calendar.google.com/calendar/render?cid=${encodedWebcalUrl}`,
      outlook: `https://outlook.live.com/calendar/0/addfromweb?url=${encodedFeedUrl}&name=${encodedName}`,
      apple: webcalUrl,
      download: feedUrl,
    };
  }, [feedUrl]);

  if (!isOpen) return null;

  const handleExternalClick = (message: string) => {
    setFeedback(message);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md overflow-hidden rounded-[32px] bg-white p-8 shadow-2xl"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-6 top-6 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="mb-8">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
              <Calendar className="h-8 w-8" />
            </div>
            <h2 className="text-3xl font-bold font-display text-gray-900 mb-2">Add iCal Subscription</h2>
            <p className="text-gray-500 leading-relaxed">
              Add the event feed to your calendar app to keep up with new events and updates.
            </p>
          </div>

          <div className="space-y-3">
            <a
              href={links.google}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleExternalClick('Google Calendar ouvert')}
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#2563EB] py-4 font-bold text-white transition-transform active:scale-[0.98] hover:bg-[#1D4ED8]"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white">
                <span className="text-[#2563EB] text-xs font-black">G</span>
              </div>
              Google Calendar
            </a>
            <a
              href={links.outlook}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleExternalClick('Outlook Calendar ouvert')}
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#2563EB] py-4 font-bold text-white transition-transform active:scale-[0.98] hover:bg-[#1D4ED8]"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-md">
                 <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white" aria-hidden="true">
                    <path d="M1.5 6a2.25 2.25 0 012.25-2.25h16.5A2.25 2.25 0 0122.5 6v12a2.25 2.25 0 01-2.25 2.25H3.75A2.25 2.25 0 011.5 18V6zM3 18a.75.75 0 00.75.75h16.5a.75.75 0 00.75-.75V6a.75.75 0 00-.75-.75H3.75A.75.75 0 003 6v12zm10.5-9.75a.75.75 0 01.75-.75h4.5a.75.75 0 010 1.5h-4.5a.75.75 0 01-.75-.75zm0 3a.75.75 0 01.75-.75h4.5a.75.75 0 010 1.5h-4.5a.75.75 0 01-.75-.75zm0 3a.75.75 0 01.75-.75h4.5a.75.75 0 010 1.5h-4.5a.75.75 0 01-.75-.75zM6 9a.75.75 0 01.75-.75h3a.75.75 0 010 1.5h-3A.75.75 0 016 9zm0 3a.75.75 0 01.75-.75h3a.75.75 0 010 1.5h-3A.75.75 0 016 12zm0 3a.75.75 0 01.75-.75h3a.75.75 0 010 1.5h-3A.75.75 0 016 15z" />
                 </svg>
              </div>
              Outlook Calendar
            </a>
            <a
              href={links.apple}
              onClick={() => handleExternalClick('Apple Calendar ouvert')}
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[#0F172A] py-4 font-bold text-white transition-transform active:scale-[0.98] hover:bg-black"
            >
              <Apple className="h-5 w-5" />
              Apple Calendar
            </a>
          </div>

          <a
            href={links.download}
            download="jeremiealcaraz-events.ics"
            onClick={() => handleExternalClick('Téléchargement du feed iCal lancé')}
            className="mt-6 block w-full text-center text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
          >
            Click here to download .ics file instead
          </a>

          {feedback && (
            <p className="mt-4 text-center text-sm font-medium text-emerald-600" role="status">
              {feedback}
            </p>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
