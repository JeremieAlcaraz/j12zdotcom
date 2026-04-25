import React, { useMemo } from 'react';
import { formatEventDate } from '../lib/formatDate';
import { motion, AnimatePresence } from 'motion/react';
import { X, Link2, Facebook, Linkedin, Twitter, Mail, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';

type ShareAction = 'copy' | 'facebook' | 'linkedin' | 'nextdoor' | 'x' | 'email';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: {
    id: string;
    title: string;
    eventDate: string;
    image: string;
  };
}

function NextdoorIcon({ className }: { className?: string }) {
  return <span className={className}>n</span>;
}

async function copyTextToClipboard(value: string) {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }

  if (typeof document !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return;
  }

  throw new Error('Clipboard indisponible');
}

function buildShareUrl(eventId: string) {
  if (typeof window !== 'undefined') return window.location.href;
  return `https://jeremie.test/events/${eventId}`;
}

export default function ShareModal({ isOpen, onClose, event }: ShareModalProps) {
  const shareUrl = useMemo(() => buildShareUrl(event.id), [event.id]);
  const shareTitle = event.title;

  if (!isOpen) return null;

  const shareOptions: Array<{ name: string; action: ShareAction; icon: React.ComponentType<{ className?: string }>; color: string }> = [
    { name: 'Copier le lien', action: 'copy', icon: Link2, color: 'text-gray-700' },
    { name: 'Facebook', action: 'facebook', icon: Facebook, color: 'text-blue-600' },
    { name: 'LinkedIn', action: 'linkedin', icon: Linkedin, color: 'text-blue-700' },
    { name: 'Nextdoor', action: 'nextdoor', icon: NextdoorIcon, color: 'text-green-500 font-bold' },
    { name: 'X', action: 'x', icon: Twitter, color: 'text-black' },
    { name: 'Email', action: 'email', icon: Mail, color: 'text-gray-600' },
  ];

  const openPopup = (url: string) => {
    if (typeof window === 'undefined') return;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleShare = async (action: ShareAction) => {
    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(shareTitle);

    try {
      switch (action) {
        case 'copy': {
          await copyTextToClipboard(shareUrl);
          toast.success('Lien copié ✨');
          break;
        }
        case 'facebook': {
          openPopup(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`);
          toast.success('Ouverture de Facebook');
          break;
        }
        case 'linkedin': {
          openPopup(`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`);
          toast.success('Ouverture de LinkedIn');
          break;
        }
        case 'nextdoor': {
          await copyTextToClipboard(shareUrl);
          toast.success('Lien copié pour Nextdoor');
          break;
        }
        case 'x': {
          openPopup(`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`);
          toast.success('Ouverture de X');
          break;
        }
        case 'email': {
          if (typeof window !== 'undefined') {
            window.location.href = `mailto:?subject=${encodedTitle}&body=${encodedUrl}`;
            toast.success('Client email ouvert');
          }
          break;
        }
        default:
          break;
      }
    } catch {
      toast.error('Impossible de partager pour le moment');
    }
  };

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
          className="relative w-full max-w-md overflow-hidden rounded-[32px] bg-white p-8 soft-shadow"
        >
          <button
            onClick={onClose}
            className="absolute right-6 top-6 rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          <h2 className="mb-8 text-center text-xl font-semibold text-gray-900">Partager</h2>

          <div className="flex justify-between px-2 mb-8">
            {shareOptions.map((option) => (
              <button
                key={option.name}
                type="button"
                onClick={() => void handleShare(option.action)}
                className="flex flex-col items-center gap-2 group"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-gray-200 bg-white group-hover:border-gray-300 group-hover:bg-gray-50 transition-all">
                  <option.icon className={`h-5 w-5 ${option.color}`} />
                </div>
                <span className="text-xs font-medium text-gray-600">{option.name}</span>
              </button>
            ))}
          </div>

          <div className="relative flex items-center py-4">
            <div className="flex-grow border-t border-gray-100"></div>
            <span className="mx-4 flex-shrink-0 text-sm text-gray-400">ou partager un flyer</span>
            <div className="flex-grow border-t border-gray-100"></div>
          </div>

          <div className="relative mt-6 flex items-center justify-center">
            <button className="absolute left-0 z-10 flex h-8 w-8 -translate-x-4 items-center justify-center rounded-full bg-white shadow-md hover:bg-gray-50">
              <ChevronLeft className="h-4 w-4 text-gray-600" />
            </button>

            <div className="relative aspect-[4/5] w-64 overflow-hidden rounded-2xl shadow-lg">
              <img src={event.image} alt="Flyer" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-6 flex flex-col justify-end">
                <h3 className="text-white font-bold text-lg leading-tight mb-2">{event.title}</h3>
                <p className="text-white/80 text-sm">{formatEventDate(event.eventDate)}</p>
              </div>
            </div>

            <button className="absolute right-0 z-10 flex h-8 w-8 translate-x-4 items-center justify-center rounded-full bg-white shadow-md hover:bg-gray-50">
              <ChevronRight className="h-4 w-4 text-gray-600" />
            </button>
          </div>

          <div className="mt-6 flex justify-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-gray-300"></div>
            <div className="h-1.5 w-1.5 rounded-full bg-gray-800"></div>
            <div className="h-1.5 w-1.5 rounded-full bg-gray-300"></div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
