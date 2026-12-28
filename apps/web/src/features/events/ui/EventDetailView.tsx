import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, Video, Share2, ArrowRight, ArrowLeft, Check, PlayCircle } from 'lucide-react';
import type { EventDetail } from '../model/types';
import { DEFAULT_EVENT_HOST_AVATAR } from '../model/defaultHost';
import ShareModal from './ShareModal';
import CalendarModal from './CalendarModal';
import NoTicketModal from './NoTicketModal';
import TicketChoiceModal from './TicketChoiceModal';
import UnregisterModal from './UnregisterModal';
import { getRefundRuleNotice, type RegistrationTicketInfo } from '../lib/unregisterNotice'
import EventCommentsSection from './EventCommentsSection';
import EventRegistrationConfirmation from './EventRegistrationConfirmation'
import { dispatchCatMessage } from '@features/shop/lib/catBus'
import { formatEventDate } from '../lib/formatDate'
import {
  isEventRegistrationOutcome,
  notifyEventRegistrationOutcomeSafely,
  type EventRegistrationOutcome,
} from '../lib/registrationOutcome'
import EventMarkdownContent from './EventMarkdownContent'
import EventLevelBadge from './EventLevelBadge'
import EventPrerequisitesSection from './EventPrerequisitesSection'

const JOIN_HOVER_MESSAGES = [
  "Psst... clique, je te juge pas si tu hésites 🐾",
  "Oh oh, quelqu'un s'intéresse... 👀",
  "T'as l'air intéressé(e)... vas-y ! 😏",
  "Ton ticket t’attend peut-être déjà 🎟️",
  "Je sens que tu vas adorer ça... 🔮",
  "Mon instinct de chat dit : fonce ! 🚀",
  "Un petit clic pour voir si tu peux participer 😺",
  "Tu survoles depuis un moment là... 🙈",
]

function randomJoinHoverMessage() {
  return JOIN_HOVER_MESSAGES[Math.floor(Math.random() * JOIN_HOVER_MESSAGES.length)]
};

function buildEventSignupUrl(event: EventDetail): string {
  const returnTo = `/events/${event.id}`
  const params = new URLSearchParams({
    redirect: returnTo,
    welcomeIntent: 'eventParticipation',
    eventSlug: event.id,
    eventTitle: event.title,
    eventDate: formatEventDate(event.eventDate),
  })

  if (event.image) params.set('eventImage', event.image.replace('.svg', '.4x3.svg'))
  if (event.format) params.set('eventFormat', event.format)

  return `/auth/signup?${params.toString()}`
}
import { AuthGateProvider, AuthRequiredAction } from '@features/auth'
import { useWallet as useGamificationWallet } from '@features/gamification'
import confetti from 'canvas-confetti';

interface EventDetailViewProps {
  event: EventDetail;
  body: string;
}

function EventHostAvatar({ name, className }: { name: string; className: string }) {
  return (
    <picture>
      <source srcSet={DEFAULT_EVENT_HOST_AVATAR.webp} type="image/webp" />
      <source srcSet={DEFAULT_EVENT_HOST_AVATAR.jpg} type="image/jpeg" />
      <img
        src={DEFAULT_EVENT_HOST_AVATAR.png}
        alt={name}
        className={className}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
      />
    </picture>
  )
}

export default function EventDetailView({ event, body }: EventDetailViewProps) {
  return (
    <AuthGateProvider>
      <EventDetailViewContent event={event} body={body} />
    </AuthGateProvider>
  )
}

type JoinStatus = 'idle' | 'loading' | 'registered' | 'already_registered'

export interface LiveParticipant {
  userId: string
  userName: string | null
  userImage: string | null
  registeredAt: string
}

type RegistrationReadiness = 'unknown' | 'ready' | 'preparing' | 'closed'

interface RegistrationsData {
  count: number
  isAlreadyRegistered: boolean
  participantsLabel: string | null
  urgencyLabel: string | null
  participants: LiveParticipant[]
  registrationStatus: RegistrationReadiness
}

function computeLabels(count: number, capacity?: number): { participantsLabel: string | null, urgencyLabel: string | null } {
  if (count < 5) return { participantsLabel: null, urgencyLabel: null }
  const remaining = capacity ? capacity - count : null
  const showUrgency = remaining !== null && capacity ? remaining / capacity <= 0.2 : false
  return {
    participantsLabel: `${count} personnes participent`,
    urgencyLabel: showUrgency && remaining !== null
      ? `🔥 Plus que ${remaining} place${remaining > 1 ? 's' : ''} !`
      : null,
  }
}

function useEventRegistrations(eventSlug: string, capacity?: number): RegistrationsData & { isLoading: boolean, refetch: (opts?: { silent?: boolean }) => Promise<void>, optimisticJoin: () => void, optimisticUnregister: () => void } {
  const [data, setData] = useState<RegistrationsData>({ count: 0, isAlreadyRegistered: false, participantsLabel: null, urgencyLabel: null, participants: [], registrationStatus: 'unknown' })
  const [isLoading, setIsLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<{ id: string, name?: string | null, image?: string | null } | null>(null)

  const refetch = useCallback(async (opts?: { silent?: boolean }) => {
    const silent = opts?.silent ?? false
    if (!silent) setIsLoading(true)

    const debugCount = typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('_debug_count')
      : null

    if (debugCount !== null) {
      const count = parseInt(debugCount, 10)
      const { participantsLabel, urgencyLabel } = computeLabels(count, capacity)
      setData({ count, isAlreadyRegistered: false, participantsLabel, urgencyLabel, participants: [], registrationStatus: 'unknown' })
      if (!silent) setIsLoading(false)
      return
    }

    try {
      const registrationsRes = await fetch(`/api/events/${eventSlug}/registrations`, { credentials: 'include' })
      const registrationsJson = registrationsRes.ok ? await registrationsRes.json() : null
      if (!registrationsJson?.success) {
        setData({ count: 0, isAlreadyRegistered: false, participantsLabel: null, urgencyLabel: null, participants: [], registrationStatus: 'unknown' })
        return
      }

      const count: number = registrationsJson.data.count
      const registrations: Array<{ userId: string; userName: string | null; userImage: string | null; registeredAt: string }> = registrationsJson.data.registrations
      const registrationStatus: RegistrationReadiness = ['ready', 'preparing', 'closed'].includes(registrationsJson.data.registrationStatus)
        ? registrationsJson.data.registrationStatus
        : 'unknown'

      let session: any = null
      try {
        const sessionRes = await fetch('/api/auth/get-session', { credentials: 'include' })
        session = sessionRes.ok ? await sessionRes.json() : null
      } catch {
        session = null
      }

      const userId = session?.user?.id
      setCurrentUser(userId ? { id: userId, name: session?.user?.name ?? null, image: session?.user?.image ?? null } : null)
      const isAlreadyRegistered = userId ? registrations.some(r => r.userId === userId) : false

      const { participantsLabel, urgencyLabel } = computeLabels(count, capacity)
      const participants = registrations.map(r => ({
        userId: r.userId,
        userName: r.userName,
        userImage: r.userImage,
        registeredAt: r.registeredAt,
      }))

      setData({ count, isAlreadyRegistered, participantsLabel, urgencyLabel, participants, registrationStatus })
    } catch {
      setData({ count: 0, isAlreadyRegistered: false, participantsLabel: null, urgencyLabel: null, participants: [], registrationStatus: 'unknown' })
    } finally {
      if (!silent) setIsLoading(false)
    }
  }, [eventSlug, capacity])

  const optimisticJoin = useCallback(() => {
    if (!currentUser) return
    setData(prev => {
      if (prev.participants.some(p => p.userId === currentUser.id)) {
        return { ...prev, isAlreadyRegistered: true }
      }
      const count = prev.count + 1
      const { participantsLabel, urgencyLabel } = computeLabels(count, capacity)
      const participants = [...prev.participants, {
        userId: currentUser.id,
        userName: currentUser.name ?? 'Moi',
        userImage: currentUser.image ?? null,
        registeredAt: new Date().toISOString(),
      }]
      return { ...prev, count, isAlreadyRegistered: true, participantsLabel, urgencyLabel, participants }
    })
  }, [currentUser, capacity])

  const optimisticUnregister = useCallback(() => {
    if (!currentUser) return
    setData(prev => {
      const participants = prev.participants.filter(p => p.userId !== currentUser.id)
      const count = Math.max(0, prev.count - (participants.length < prev.participants.length ? 1 : 0))
      const { participantsLabel, urgencyLabel } = computeLabels(count, capacity)
      return { ...prev, count, isAlreadyRegistered: false, participantsLabel, urgencyLabel, participants }
    })
  }, [currentUser, capacity])

  useEffect(() => {
    void refetch()
  }, [refetch])

  useEffect(() => {
    if (data.registrationStatus !== 'preparing') return
    const interval = window.setInterval(() => {
      void refetch({ silent: true })
    }, 3000)
    return () => window.clearInterval(interval)
  }, [data.registrationStatus, refetch])

  return { ...data, isLoading, refetch, optimisticJoin, optimisticUnregister }
}

function useJoinEvent(
  eventSlug: string,
  initialStatus: JoinStatus = 'idle',
  onJoinSuccess?: (outcome: EventRegistrationOutcome) => void,
  onUnregisterSuccess?: () => void,
) {
  const [status, setStatus] = useState<JoinStatus>('idle')
  const [ticketNotice, setTicketNotice] = useState<string | null>(null)
  const initialized = React.useRef(false)

  // Initialize once from live data — but never downgrade an active join
  useEffect(() => {
    if (!initialized.current && initialStatus !== 'idle') {
      initialized.current = true
      setStatus(initialStatus)
    }
  }, [initialStatus])

  const join = useCallback(async () => {
    if (status !== 'idle') return
    setStatus('loading')
    try {
      const res = await fetch(`/api/events/${eventSlug}/join`, {
        method: 'POST',
        credentials: 'include',
      })
      if (res.status === 201) {
        const json = await res.json().catch(() => null)
        setTicketNotice(json?.ticket ? getRefundRuleNotice(json.ticket) : null)
        setStatus('registered')
        setTimeout(() => {
          confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors: ['#a855f7', '#ec4899', '#f97316', '#22c55e', '#3b82f6'] })
        }, 150)
        dispatchCatMessage("Yesss ! Tu es inscrit(e) ! 🎉", 4000)
        notifyEventRegistrationOutcomeSafely(onJoinSuccess, 'registered')
      } else if (res.status === 409) {
        setStatus('already_registered')
        dispatchCatMessage("Tu es déjà inscrit(e) à cet événement ! 😄", 3000)
        notifyEventRegistrationOutcomeSafely(onJoinSuccess, 'already_registered')
      } else if (res.status === 404) {
        setStatus('idle')
        dispatchCatMessage("Cet événement est en cours de préparation. Réessaie dans un instant 💜", 4000)
      } else {
        setStatus('idle')
        dispatchCatMessage("Oups, une erreur s'est produite... 😬", 3000)
      }
    } catch {
      setStatus('idle')
      dispatchCatMessage("Problème de connexion... réessaie ! 🐾", 3000)
    }
  }, [eventSlug, status, onJoinSuccess])

  const unregister = useCallback(async () => {
    setStatus('loading')
    try {
      const res = await fetch(`/api/events/${eventSlug}/join`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (res.ok) {
        const json = await res.json().catch(() => null)
        setStatus('idle')
        dispatchCatMessage(json?.data?.ticketRefunded
          ? "Tu t'es désinscrit(e), et ton Ticket Violet est de retour 💜"
          : "Tu t'es désinscrit(e)... dommage ! 😿", 4000)
        onUnregisterSuccess?.()
      } else {
        setStatus('already_registered')
        dispatchCatMessage("Oups, erreur lors de la désinscription... 😬", 3000)
      }
    } catch {
      setStatus('already_registered')
      dispatchCatMessage("Problème de connexion... réessaie ! 🐾", 3000)
    }
  }, [eventSlug, onUnregisterSuccess])

  return { status, ticketNotice, join, unregister }
}

function EventDetailViewContent({ event, body }: EventDetailViewProps) {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);
  const [isNoTicketModalOpen, setIsNoTicketModalOpen] = useState(false);
  const [isTicketChoiceModalOpen, setIsTicketChoiceModalOpen] = useState(false);
  const [registrationConfirmation, setRegistrationConfirmation] = useState<EventRegistrationOutcome | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [unregisterTicket, setUnregisterTicket] = useState<RegistrationTicketInfo | null>(null);
  const [isCheckingTicket, setIsCheckingTicket] = useState(false);
  const { wallet, isLoading: walletLoading, refresh: refreshWallet } = useGamificationWallet()
  const { count, isAlreadyRegistered, participantsLabel, urgencyLabel, participants: liveParticipants, registrationStatus, isLoading: registrationsLoading, optimisticJoin, optimisticUnregister, refetch: refetchRegistrations } = useEventRegistrations(event.id, event.capacity);
  const { status: joinStatus, ticketNotice, join, unregister } = useJoinEvent(
    event.id,
    isAlreadyRegistered ? 'already_registered' : 'idle',
    outcome => {
      optimisticJoin()
      setRegistrationConfirmation(outcome)
      if (outcome === 'registered') setIsCalendarModalOpen(true)
      setTimeout(() => { void refetchRegistrations({ silent: true }) }, 800)
    },
    () => {
      optimisticUnregister()
      setRegistrationConfirmation(null)
      void refreshWallet()
      setTimeout(() => { void refetchRegistrations({ silent: true }) }, 800)
    }
  );

  // La fenêtre annonce ce que devient le ticket : sans cette réponse, on ne désinscrit pas.
  const askUnregister = async () => {
    setIsCheckingTicket(true)
    try {
      const res = await fetch(`/api/events/${event.id}/join`, { credentials: 'include' })
      const json = res.ok ? await res.json() : null
      if (!json?.success) throw new Error('ticket unavailable')
      setUnregisterTicket(json.data)
    } catch {
      dispatchCatMessage("Je n'arrive pas à vérifier ton ticket. Réessaie dans un instant 🐾", 4000)
    } finally {
      setIsCheckingTicket(false)
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0);
    dispatchCatMessage("Cet événement a l'air super ! 🎉", 4000)
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const welcomeEventJoin = params.get('welcomeEventJoin')
    if (!welcomeEventJoin) return

    if (isEventRegistrationOutcome(welcomeEventJoin)) {
      dispatchCatMessage(
        welcomeEventJoin === 'registered'
          ? "Yesss ! Ta participation est validée 🎉"
          : "Tu es déjà inscrit(e) à cet événement ! 😄",
        4000,
      )
      optimisticJoin()
      setRegistrationConfirmation(welcomeEventJoin)
      if (welcomeEventJoin === 'registered') setIsCalendarModalOpen(true)
      setTimeout(() => { void refetchRegistrations({ silent: true }) }, 800)
    } else if (welcomeEventJoin === 'declined') {
      dispatchCatMessage("Pas de pression, ton ticket reste au chaud 🎟️", 4000)
    } else if (welcomeEventJoin === 'ticket_unavailable') {
      dispatchCatMessage("Ton ticket n’est plus disponible, mais tu peux revoir l’événement 💜", 5000)
    } else if (welcomeEventJoin === 'event_ended') {
      dispatchCatMessage("Cet événement est déjà terminé, Todoux garde un œil sur les prochains 🐾", 5000)
    } else if (welcomeEventJoin === 'event_unavailable') {
      dispatchCatMessage("Cet événement est en cours de préparation. Réessaie dans un instant 💜", 4000)
    } else if (welcomeEventJoin === 'error') {
      dispatchCatMessage("Oups, la participation n’a pas pu être validée. Tu peux réessayer ici 💜", 5000)
    }

    params.delete('welcomeEventJoin')
    const nextSearch = params.toString()
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`
    window.history.replaceState({}, '', nextUrl)
  }, [optimisticJoin, refetchRegistrations]);

  const hasTicket = wallet !== null && (wallet.freeBalance + wallet.paidBalance) > 0
  const isMasterclass = event.format?.trim().toLowerCase() === 'masterclass'

  const isEventPast = event.eventDate
    ? Date.now() > new Date(event.eventDate).getTime() + 2 * 60 * 60 * 1000
    : (event.isPast ?? false)

  const relatedEvents = event.relatedEvents ?? [];
  const eventSignupUrl = buildEventSignupUrl(event);
  const eventReturnTo = `/events/${event.id}`;
  const isRegistrationConfirmed = isAlreadyRegistered || joinStatus === 'registered' || joinStatus === 'already_registered';

  return (
    <div className="min-h-screen pb-20 bg-pastel-bg">
      {/* Hero Section */}
      <header className="relative pt-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <a
          href="/events"
          className="inline-flex items-center gap-2 transition-colors font-medium mb-8"
          style={{ color: 'var(--card-text-muted)' }}
        >
          <ArrowLeft className="h-5 w-5" />
          Retour aux événements
        </a>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">

          {/* Left Column: Content */}
          <div
            className="event-enter-text lg:col-span-5 flex flex-col justify-center order-2 lg:order-1"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] tracking-tight mb-5 font-display" style={{ color: 'var(--var(--ds-text))' }}>
              {event.title}
            </h1>

            {event.level ? (
              <div className="mb-8">
                <EventLevelBadge level={event.level} showAccessibilityLabel />
              </div>
            ) : null}

            {/* Details Bar */}
            <div className="flex flex-col sm:flex-row gap-6 sm:gap-12 mb-10">
               <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg" style={{ backgroundColor: 'color-mix(in srgb, var(--ds-primary) 15%, transparent)', color: 'var(--ds-primary-ink)' }}>
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold" style={{ color: 'var(--var(--ds-text))' }}>{formatEventDate(event.eventDate)}</p>
                    {event.time && <p className="text-sm" style={{ color: 'var(--card-text-muted)' }}>{event.time}</p>}
                    <button
                      onClick={() => { setIsCalendarModalOpen(true); dispatchCatMessage("Note bien la date ! 📅", 2500) }}
                      className="text-sm font-medium mt-1 hover:underline"
                      style={{ color: 'var(--ds-primary-ink)' }}
                    >
                      Ajouter au calendrier
                    </button>
                  </div>
               </div>

               {event.format && (
                 <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: 'color-mix(in srgb, var(--event-replay-color) 15%, transparent)', color: 'var(--event-replay-ink)' }}>
                      <Video className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold" style={{ color: 'var(--var(--ds-text))' }}>{event.format}</p>
                      {event.formatDetails && <p className="text-sm" style={{ color: 'var(--card-text-muted)' }}>{event.formatDetails}</p>}
                    </div>
                 </div>
               )}
            </div>

            {event.host && (
              <div className="flex items-center gap-4 mb-8">
                <EventHostAvatar
                  name={event.host.name}
                  className="h-12 w-12 rounded-full border-2 border-white shadow-sm object-cover"
                />
                <div>
                  <p className="text-base font-medium uppercase tracking-wide" style={{ color: 'var(--card-text-muted)' }}>Organisé par</p>
                  <p className="font-semibold" style={{ color: 'var(--var(--ds-text))' }}>{event.host.name}</p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Image */}
          <div
            className="event-enter-image lg:col-span-7 order-1 lg:order-2"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[40px] shadow-2xl rotate-1 hover:rotate-0 transition-transform duration-500" style={{ boxShadow: 'var(--event-card-glow)' }}>
              <img
                src={event.image.replace('.svg', '.4x3.svg')}
                alt="Event Hero"
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>

            </div>
          </div>
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 lg:mt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

          {/* Left Column: Details & Description */}
          <div className="lg:col-span-8 space-y-12">

            <EventPrerequisitesSection
              level={event.level}
              prerequisites={event.prerequisites}
            />

            {/* Description */}
            <section>
              <h2 className="text-2xl font-bold mb-3 font-display">Détails</h2>
              <motion.div
                layout
                initial={false}
                transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                className="overflow-hidden"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={isExpanded ? 'expanded' : 'collapsed'}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <EventMarkdownContent
                      markdown={
                        isExpanded
                          ? body
                          : body.length > 723
                            ? body.substring(0, 723) + "..."
                            : body
                      }
                    />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
              {body.length > 723 && (
                <button
                  onClick={() => { const next = !isExpanded; setIsExpanded(next); if (next) dispatchCatMessage("Encore plus de détails... 📖", 2000) }}
                  className="mt-4 font-medium hover:opacity-80 flex items-center gap-1" style={{ color: 'var(--ds-primary-ink)' }}
                >
                  {isExpanded ? "Lire moins" : "Lire plus"} <ArrowRight className={cn("h-4 w-4 transition-transform", isExpanded && "rotate-180")} />
                </button>
              )}
            </section>

            {/* Participants */}
            {!registrationsLoading && (
              <section>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold font-display">Participants ({count})</h2>
                </div>

                <div className="rounded-[32px] p-8 soft-shadow" style={{ backgroundColor: 'var(--event-card-bg)', borderColor: 'var(--card-border)', boxShadow: 'var(--event-card-glow)' }}>
                  {liveParticipants.length === 0 ? (
                    <div className="flex flex-wrap items-center gap-6">
                      {event.host && (
                        <div className="flex flex-col items-center gap-2">
                          <div className="relative">
                            <EventHostAvatar
                              name={event.host.name}
                              className="h-16 w-16 rounded-full border-2 border-white shadow-md object-cover"
                            />
                            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wider" style={{ backgroundColor: 'var(--ds-primary)', color: 'var(--ds-primary-content)' }}>
                              Hôte
                            </span>
                          </div>
                          <span className="text-base font-medium" style={{ color: 'var(--var(--ds-text))' }}>{event.host.name}</span>
                        </div>
                      )}

                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-6">
                      {event.host && (
                        <div className="flex flex-col items-center gap-2">
                          <div className="relative">
                            <EventHostAvatar
                              name={event.host.name}
                              className="h-16 w-16 rounded-full border-2 border-white shadow-md object-cover"
                            />
                            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wider" style={{ backgroundColor: 'var(--ds-primary)', color: 'var(--ds-primary-content)' }}>
                              Hôte
                            </span>
                          </div>
                          <span className="text-base font-medium" style={{ color: 'var(--var(--ds-text))' }}>{event.host.name}</span>
                        </div>
                      )}
                      {liveParticipants.map((p) => (
                        <div key={p.userId} className="flex flex-col items-center gap-2">
                          <div className="relative">
                            {p.userImage ? (
                              <img
                                src={p.userImage}
                                alt={p.userName ?? ''}
                                className="h-16 w-16 rounded-full border-2 border-white shadow-md object-cover"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="h-16 w-16 rounded-full border-2 border-white shadow-md flex items-center justify-center text-lg font-bold" style={{ backgroundColor: 'color-mix(in srgb, var(--ds-primary) 15%, transparent)', color: 'var(--ds-primary-ink)' }}>
                                {(p.userName ?? '?').charAt(0).toUpperCase()}
                              </div>
                            )}
                          </div>
                          <span className="text-base font-medium" style={{ color: 'var(--var(--ds-text))' }}>{p.userName ?? 'Anonyme'}</span>
                        </div>
                      ))}

                      {count > liveParticipants.length && (
                        <div className="flex flex-col items-center gap-2">
                          <div className="h-16 w-16 rounded-full bg-pink-50 flex items-center justify-center border-2 border-white shadow-md text-pink-500 font-bold">
                            +{count - liveParticipants.length}
                          </div>
                          <span className="text-sm font-medium text-gray-400">plus</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>
            )}

            <EventCommentsSection eventSlug={event.id} />

          </div>

          {/* Right Column: Sticky Action Card */}
          <div className="lg:col-span-4 relative">
            <div className="sticky top-24 space-y-6">

              {/* Action Card */}
              <div className="rounded-[32px] p-6 soft-shadow" style={{ backgroundColor: 'var(--event-card-bg)', borderColor: 'var(--card-border)', boxShadow: 'var(--event-card-glow)' }}>
                <div className="mb-6 flex justify-end">
                   <div className="flex gap-2">
                      <button
                        onClick={() => { setIsShareModalOpen(true); dispatchCatMessage("Partage la bonne nouvelle ! ✨", 2500) }}
                        aria-label="Partager l'événement"
                        className="p-2.5 rounded-full hover:bg-gray-50 text-gray-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-primary)] focus-visible:ring-offset-2"
                      >
                        <Share2 className="h-5 w-5" />
                      </button>

                   </div>
                </div>

                <h3 className="text-xl font-bold font-display mb-2">{event.title}</h3>

                <div className="flex items-center gap-2 mb-4 text-base" style={{ color: 'var(--card-text-muted)' }}>
                   <Clock className="h-4 w-4" />
                   <span>{formatEventDate(event.eventDate)}</span>
                </div>

                {participantsLabel && (
                  <div className="mb-2 px-4 py-3 rounded-2xl bg-orange-50 text-orange-700 text-sm font-medium text-center">
                    {participantsLabel}
                  </div>
                )}
                {urgencyLabel && (
                  <div className="mb-6 px-4 py-2 rounded-2xl bg-red-50 text-red-600 text-sm font-bold text-center">
                    {urgencyLabel}
                  </div>
                )}
                {!participantsLabel && !urgencyLabel && <div className="mb-6" />}

                {isEventPast ? (
                  event.replayUrl ? (
                    <a
                      href={event.replayUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full font-bold py-4 rounded-2xl transition-all hover:opacity-90 active:scale-[0.98] flex items-center justify-center gap-2"
                      style={{ backgroundColor: 'color-mix(in srgb, var(--event-replay-color) 15%, transparent)', color: 'var(--event-replay-ink)' }}
                    >
                      <PlayCircle className="h-5 w-5" />
                      Accéder au replay
                    </a>
                  ) : (
                    <button
                      disabled
                      className="w-full font-bold py-4 rounded-2xl disabled:cursor-not-allowed disabled:opacity-60 flex items-center justify-center gap-2"
                      style={{ backgroundColor: 'var(--card-bg-muted, #e5e7eb)', color: 'var(--card-text-muted, #6b7280)' }}
                    >
                      Événement terminé
                    </button>
                  )
                ) : (
                  <>
                    {registrationStatus === 'preparing' ? (
                      <button
                        disabled
                        className="w-full font-bold py-4 rounded-2xl disabled:cursor-wait disabled:opacity-70 flex items-center justify-center gap-2"
                        style={{ backgroundColor: 'var(--card-bg-muted, #e5e7eb)', color: 'var(--card-text-muted, #6b7280)' }}
                      >
                        Préparation de l’inscription…
                      </button>
                    ) : registrationStatus === 'closed' ? (
                      <button
                        disabled
                        className="w-full font-bold py-4 rounded-2xl disabled:cursor-not-allowed disabled:opacity-70 flex items-center justify-center gap-2"
                        style={{ backgroundColor: 'var(--card-bg-muted, #e5e7eb)', color: 'var(--card-text-muted, #6b7280)' }}
                      >
                        Inscriptions indisponibles
                      </button>
                    ) : !isMasterclass && wallet !== null && !hasTicket && joinStatus === 'idle' ? (
                      <button
                        disabled={walletLoading}
                        onClick={() => setIsNoTicketModalOpen(true)}
                        className="w-full font-bold py-4 rounded-2xl transition-all hover:opacity-90 active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:opacity-70 flex items-center justify-center gap-2"
                        style={{ backgroundColor: 'color-mix(in srgb, var(--ds-primary) 15%, transparent)', color: 'var(--ds-primary-ink)' }}
                      >
                        🎟️ Obtenir un ticket pour participer
                      </button>
                    ) : (
                      <AuthRequiredAction
                        reason="event_join"
                        onUnauthenticated="redirect"
                        redirectTo={eventReturnTo}
                        unauthenticatedRedirectUrl={eventSignupUrl}
                        onAllowed={join}
                      >
                        {({ onClick, isPending }) => (
                          <button
                            onClick={event => void onClick(event)}
                            onMouseEnter={() => { if (joinStatus === 'idle') dispatchCatMessage(randomJoinHoverMessage(), 3000) }}
                            disabled={isPending || (!isMasterclass && walletLoading) || joinStatus === 'loading' || joinStatus === 'registered' || joinStatus === 'already_registered'}
                            className="w-full font-bold py-4 rounded-2xl transition-all hover:opacity-90 active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed disabled:opacity-70 flex items-center justify-center gap-2"
                            style={{
                              backgroundColor: joinStatus === 'registered' || joinStatus === 'already_registered' ? '#16a34a' : 'var(--event-join-btn-bg)',
                              color: joinStatus === 'registered' || joinStatus === 'already_registered' ? '#ffffff' : 'var(--event-join-btn-text)',
                              boxShadow: 'var(--event-join-btn-shadow)',
                            }}
                          >
                            {joinStatus === 'registered' || joinStatus === 'already_registered'
                              ? <><Check className="h-5 w-5" /> Inscrit(e) !</>
                              : joinStatus === 'loading' || isPending
                                ? 'Inscription...'
                                : 'Participer en ligne'
                            }
                          </button>
                        )}
                      </AuthRequiredAction>
                    )}

                    {isRegistrationConfirmed && (
                      <>
                        {registrationConfirmation && (
                          <EventRegistrationConfirmation
                            outcome={registrationConfirmation}
                            ticketNotice={ticketNotice}
                            className="mt-3"
                          />
                        )}
                        {event.meetingUrl && !isEventPast && (
                          <a
                            href={event.meetingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full mt-3 font-bold py-4 rounded-2xl transition-all hover:opacity-90 active:scale-[0.98] flex items-center justify-center gap-2 text-white"
                            style={{ backgroundColor: '#1a73e8' }}
                          >
                            <span>📹</span> Rejoindre Google Meet
                          </a>
                        )}
                        <button
                          onClick={() => void askUnregister()}
                          disabled={isCheckingTicket || joinStatus === 'loading'}
                          className="w-full mt-3 font-bold py-4 rounded-2xl transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
                          style={{
                            backgroundColor: 'color-mix(in srgb, var(--color-error) 15%, transparent)',
                            color: 'var(--color-error)',
                          }}
                        >
                          Se désinscrire
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>

            </div>
          </div>

        </div>
      </main>

      {/* Related Events */}
      {relatedEvents.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24 mb-12">
          <div className="flex items-center justify-between mb-8">
             <h2 className="text-2xl font-bold font-display">Événements similaires à proximité</h2>
             <a href="/events" className="font-medium hover:opacity-80 hidden sm:block" style={{ color: 'var(--ds-primary-ink)' }}>Voir tous les événements</a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
             {relatedEvents.map((relEvent) => (
               <div key={relEvent.id} className="group cursor-pointer">
                  <div className="relative aspect-[3/2] overflow-hidden rounded-2xl mb-4">
                     <img
                       src={relEvent.image}
                       alt={relEvent.title}
                       className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                       referrerPolicy="no-referrer"
                     />
                     {relEvent.format && (
                       <div className="absolute top-3 right-3 backdrop-blur px-2 py-1 rounded-lg text-xs font-bold shadow-sm" style={{ backgroundColor: 'var(--event-card-bg)' }}>
                         {relEvent.format}
                       </div>
                     )}
                  </div>
                  <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: 'var(--ds-primary-ink)' }}>{relEvent.date}</p>
                  <h3 className="font-bold var(--ds-text) text-lg leading-tight mb-2 group-hover:opacity-80 transition-colors">
                    {relEvent.title}
                  </h3>
               </div>
             ))}
          </div>
        </section>
      )}

      {/* Modals */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        event={event}
      />
      <CalendarModal
        isOpen={isCalendarModalOpen}
        onClose={() => setIsCalendarModalOpen(false)}
        event={event}
      />
      <NoTicketModal
        isOpen={isNoTicketModalOpen}
        onClose={() => setIsNoTicketModalOpen(false)}
        onConfirm={() => { setIsNoTicketModalOpen(false); setIsTicketChoiceModalOpen(true) }}
      />
      <TicketChoiceModal
        isOpen={isTicketChoiceModalOpen}
        onClose={() => setIsTicketChoiceModalOpen(false)}
      />
      <UnregisterModal
        ticketInfo={unregisterTicket}
        onClose={() => setUnregisterTicket(null)}
        onConfirm={() => { setUnregisterTicket(null); void unregister() }}
      />
      {/* Floating Sticky Action Bar */}
      <AnimatePresence>
        {!(isShareModalOpen || isCalendarModalOpen || isNoTicketModalOpen || isTicketChoiceModalOpen || unregisterTicket) && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="fixed bottom-[calc(0.5rem+var(--site-tabs-space,0px))] left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-5xl lg:hidden"
          >
            <div className="backdrop-blur-xl rounded-[32px] p-4 shadow-2xl flex items-center justify-between gap-4 soft-shadow" style={{ backgroundColor: 'var(--event-card-bg)', borderColor: 'var(--card-border)' }}>
              <div className="flex flex-col min-w-0 ml-4">
                <p className="text-xs font-medium uppercase tracking-wider truncate" style={{ color: 'var(--card-text-muted)' }}>
                  {formatEventDate(event.eventDate)}{event.time ? ` • ${event.time}` : ''}
                </p>
                <h3 className="text-sm md:text-base font-bold var(--ds-text) truncate font-display">
                  {event.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 md:gap-4 flex-shrink-0 mr-2">
                <div className="hidden sm:flex items-center gap-2">
                  {participantsLabel && (
                    <span className="px-3 py-1 rounded-full bg-orange-50 text-xs font-bold text-orange-600 uppercase">{participantsLabel}</span>
                  )}
                </div>



                <button
                  onClick={() => setIsShareModalOpen(true)}
                  aria-label="Partager l'événement"
                  className="p-2.5 rounded-full border transition-all active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-primary)] focus-visible:ring-offset-2"
                  style={{ borderColor: 'var(--card-border)', backgroundColor: 'var(--event-card-bg)', color: 'var(--card-text-muted)' }}
                >
                  <Share2 className="h-5 w-5" />
                </button>

                {isEventPast ? (
                  <button
                    disabled
                    className="px-6 md:px-10 py-3 md:py-4 rounded-2xl font-bold text-sm md:text-base disabled:cursor-not-allowed disabled:opacity-60 flex items-center gap-2"
                    style={{ backgroundColor: 'var(--card-bg-muted, #e5e7eb)', color: 'var(--card-text-muted, #6b7280)' }}
                  >
                    Événement terminé
                  </button>
                ) : registrationStatus === 'preparing' ? (
                  <button
                    disabled
                    className="px-6 md:px-10 py-3 md:py-4 rounded-2xl font-bold text-sm md:text-base disabled:cursor-wait disabled:opacity-70 flex items-center gap-2"
                    style={{ backgroundColor: 'var(--card-bg-muted, #e5e7eb)', color: 'var(--card-text-muted, #6b7280)' }}
                  >
                    Préparation…
                  </button>
                ) : registrationStatus === 'closed' ? (
                  <button
                    disabled
                    className="px-6 md:px-10 py-3 md:py-4 rounded-2xl font-bold text-sm md:text-base disabled:cursor-not-allowed disabled:opacity-70 flex items-center gap-2"
                    style={{ backgroundColor: 'var(--card-bg-muted, #e5e7eb)', color: 'var(--card-text-muted, #6b7280)' }}
                  >
                    Indisponible
                  </button>
                ) : wallet !== null && !hasTicket && joinStatus === 'idle' ? (
                  <button
                    disabled={walletLoading}
                    onClick={() => setIsNoTicketModalOpen(true)}
                    className="px-6 md:px-10 py-3 md:py-4 rounded-2xl font-bold text-sm md:text-base transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 flex items-center gap-2"
                    style={{ backgroundColor: 'color-mix(in srgb, var(--ds-primary) 15%, transparent)', color: 'var(--ds-primary-ink)' }}
                  >
                    🎟️ Ticket
                  </button>
                ) : (
                  <AuthRequiredAction
                    reason="event_join"
                    onUnauthenticated="redirect"
                    redirectTo={eventReturnTo}
                    unauthenticatedRedirectUrl={eventSignupUrl}
                    onAllowed={join}
                  >
                    {({ onClick, isPending }) => (
                      <button
                        onClick={event => void onClick(event)}
                        onMouseEnter={() => { if (joinStatus === 'idle') dispatchCatMessage(randomJoinHoverMessage(), 3000) }}
                        disabled={isPending || walletLoading || joinStatus === 'loading' || joinStatus === 'registered' || joinStatus === 'already_registered'}
                        className="px-6 md:px-10 py-3 md:py-4 rounded-2xl font-bold text-sm md:text-base transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 flex items-center gap-2"
                        style={{
                          backgroundColor: joinStatus === 'registered' || joinStatus === 'already_registered' ? '#16a34a' : 'var(--event-join-btn-bg)',
                          color: joinStatus === 'registered' || joinStatus === 'already_registered' ? '#ffffff' : 'var(--event-join-btn-text)',
                          boxShadow: 'var(--event-join-btn-shadow)',
                        }}
                      >
                        {joinStatus === 'registered' || joinStatus === 'already_registered'
                          ? <><Check className="h-4 w-4" /> Inscrit(e)</>
                          : joinStatus === 'loading' || isPending
                            ? 'Inscription...'
                            : 'Participer'
                        }
                      </button>
                    )}
                  </AuthRequiredAction>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(' ');
}
