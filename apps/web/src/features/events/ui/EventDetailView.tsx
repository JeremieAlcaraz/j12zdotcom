import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Video, Share2, Check, PlayCircle } from 'lucide-react';
import type { EventDetail } from '../model/types';
import { DEFAULT_EVENT_HOST_AVATAR } from '../model/defaultHost';
import ShareModal from './ShareModal';
import CalendarModal from './CalendarModal';
import NoTicketModal from './NoTicketModal';
import TicketChoiceModal from './TicketChoiceModal';
import UnregisterModal from './UnregisterModal';
import { getRefundRuleNotice, type RegistrationTicketInfo } from '../lib/unregisterNotice'
import EventRegistrationConfirmation from './EventRegistrationConfirmation'
import EventActionNotice from './EventActionNotice'
import { formatEventDate } from '../lib/formatDate'
import {
  isEventRegistrationOutcome,
  notifyEventRegistrationOutcomeSafely,
  type EventRegistrationOutcome,
} from '../lib/registrationOutcome'
import EventMarkdownContent from './EventMarkdownContent'
import EventPrerequisitesSection from './EventPrerequisitesSection'
import EventQuestions from './EventQuestions'
import { NumberedSteps, WorkshopPath } from './EventSteps'
import EventTicket from './EventTicket'
import EventOverBanner from './EventOverBanner'
import EventWelcome from './EventWelcome'
import WorkshopDemo from './WorkshopDemo'
import { FREE_TICKET } from '@features/shop/content/freeTicket'
import { WORKSHOP_PAGES, illustrateSteps } from '../model/workshop-pages'
import { isEventOver, pickRelatedEvents } from '../lib/relatedEvents'
import { splitEventBody } from '../lib/eventSections'
import { useNow } from '../lib/useNow'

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
  /** Date du build, en millisecondes. */
  builtAt: number;
}

function EventHostAvatar({ name }: { name: string }) {
  return (
    <picture>
      <source srcSet={DEFAULT_EVENT_HOST_AVATAR.webp} type="image/webp" />
      <source srcSet={DEFAULT_EVENT_HOST_AVATAR.jpg} type="image/jpeg" />
      <img src={DEFAULT_EVENT_HOST_AVATAR.png} alt={name} loading="lazy" decoding="async" referrerPolicy="no-referrer" />
    </picture>
  )
}

export default function EventDetailView({ event, body, builtAt }: EventDetailViewProps) {
  return (
    <AuthGateProvider>
      <EventDetailViewContent event={event} body={body} builtAt={builtAt} />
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
  const [notice, setNotice] = useState<string | null>(null)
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
    setNotice(null)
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
        notifyEventRegistrationOutcomeSafely(onJoinSuccess, 'registered')
      } else if (res.status === 409) {
        setStatus('already_registered')
        notifyEventRegistrationOutcomeSafely(onJoinSuccess, 'already_registered')
      } else if (res.status === 404) {
        setStatus('idle')
        setNotice("Cet événement est en cours de préparation. Réessaie dans un instant 💜")
      } else {
        setStatus('idle')
        setNotice("Oups, une erreur s'est produite... 😬")
      }
    } catch {
      setStatus('idle')
      setNotice("Problème de connexion... réessaie ! 🐾")
    }
  }, [eventSlug, status, onJoinSuccess])

  const unregister = useCallback(async () => {
    setStatus('loading')
    setNotice(null)
    try {
      const res = await fetch(`/api/events/${eventSlug}/join`, {
        method: 'DELETE',
        credentials: 'include',
      })
      if (res.ok) {
        const json = await res.json().catch(() => null)
        setStatus('idle')
        setNotice(json?.data?.ticketRefunded
          ? "Tu t'es désinscrit(e), et ton Ticket Violet est de retour 💜"
          : "Tu t'es désinscrit(e)... dommage ! 😿")
        onUnregisterSuccess?.()
      } else {
        setStatus('already_registered')
        setNotice("Oups, erreur lors de la désinscription... 😬")
      }
    } catch {
      setStatus('already_registered')
      setNotice("Problème de connexion... réessaie ! 🐾")
    }
  }, [eventSlug, onUnregisterSuccess])

  return { status, ticketNotice, notice, setNotice, join, unregister }
}

function EventDetailViewContent({ event, body, builtAt }: EventDetailViewProps) {
  const now = useNow(builtAt)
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
  const { status: joinStatus, ticketNotice, notice, setNotice, join, unregister } = useJoinEvent(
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
    setNotice(null)
    try {
      const res = await fetch(`/api/events/${event.id}/join`, { credentials: 'include' })
      const json = res.ok ? await res.json() : null
      if (!json?.success) throw new Error('ticket unavailable')
      setUnregisterTicket(json.data)
    } catch {
      setNotice("Je n'arrive pas à vérifier ton ticket. Réessaie dans un instant 🐾")
    } finally {
      setIsCheckingTicket(false)
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const welcomeEventJoin = params.get('welcomeEventJoin')
    if (!welcomeEventJoin) return

    if (isEventRegistrationOutcome(welcomeEventJoin)) {
      optimisticJoin()
      setRegistrationConfirmation(welcomeEventJoin)
      if (welcomeEventJoin === 'registered') setIsCalendarModalOpen(true)
      setTimeout(() => { void refetchRegistrations({ silent: true }) }, 800)
    } else if (welcomeEventJoin === 'declined') {
      setNotice("Pas de pression, ton ticket reste au chaud 🎟️")
    } else if (welcomeEventJoin === 'ticket_unavailable') {
      setNotice("Ton ticket n’est plus disponible, mais tu peux revoir l’événement 💜")
    } else if (welcomeEventJoin === 'event_ended') {
      setNotice("Cet événement est déjà terminé, Todoux garde un œil sur les prochains 🐾")
    } else if (welcomeEventJoin === 'event_unavailable') {
      setNotice("Cet événement est en cours de préparation. Réessaie dans un instant 💜")
    } else if (welcomeEventJoin === 'error') {
      setNotice("Oups, la participation n’a pas pu être validée. Tu peux réessayer ici 💜")
    }

    params.delete('welcomeEventJoin')
    const nextSearch = params.toString()
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`
    window.history.replaceState({}, '', nextUrl)
  }, [optimisticJoin, refetchRegistrations]);

  const hasTicket = wallet !== null && (wallet.freeBalance + wallet.paidBalance) > 0
  const isMasterclass = event.format?.trim().toLowerCase() === 'masterclass'

  const isEventPast = event.eventDate
    ? isEventOver(event.eventDate, now)
    : (event.isPast ?? false)

  const related = pickRelatedEvents({ eventDate: event.eventDate, upcoming: event.upcomingEvents ?? [], replays: event.replays ?? [] }, now)
  const eventSignupUrl = buildEventSignupUrl(event);
  const eventReturnTo = `/events/${event.id}`;
  const isRegistrationConfirmed = isAlreadyRegistered || joinStatus === 'registered' || joinStatus === 'already_registered';
  const workshop = WORKSHOP_PAGES[event.id]
  const sections = useMemo(() => splitEventBody(body), [body])
  const drawnSteps = illustrateSteps(sections.steps, event.themes)
  const stepsTitle = 'Ce qu’on fait ensemble'
  const isLongText = sections.rest.length > 723

  const openCalendar = () => setIsCalendarModalOpen(true)
  const openShare = () => setIsShareModalOpen(true)

  /** Le même bouton dans le talon du billet et dans la barre du téléphone. */
  const renderMainAction = (compact: boolean) => {
    if (isEventPast) {
      return event.replayUrl ? (
        <a href={event.replayUrl} target="_blank" rel="noopener noreferrer" className="soft-button">
          <PlayCircle className="h-5 w-5" aria-hidden="true" />
          {compact ? 'Replay' : 'Voir le replay'}
        </a>
      ) : <p className="event-action__off">{compact ? 'Terminé' : 'Événement terminé'}</p>
    }
    if (registrationStatus === 'preparing') {
      return <p className="event-action__off" role="status">{compact ? 'Préparation…' : 'Préparation de l’inscription…'}</p>
    }
    if (registrationStatus === 'closed') {
      return <p className="event-action__off">{compact ? 'Indisponible' : 'Inscriptions indisponibles'}</p>
    }
    if (isRegistrationConfirmed && joinStatus !== 'loading') {
      return <p className="event-action__done"><Check aria-hidden="true" />{compact ? 'Inscrit(e)' : 'Ta place est réservée'}</p>
    }
    if (!isMasterclass && wallet !== null && !hasTicket && joinStatus === 'idle') {
      return (
        <button type="button" disabled={walletLoading} onClick={() => setIsNoTicketModalOpen(true)} className="soft-button">
          {compact ? 'Ticket' : 'Obtenir un ticket'}
        </button>
      )
    }
    return (
      <AuthRequiredAction
        reason="event_join"
        onUnauthenticated="redirect"
        redirectTo={eventReturnTo}
        unauthenticatedRedirectUrl={eventSignupUrl}
        onAllowed={join}
      >
        {({ onClick, isPending }) => (
          <button
            type="button"
            onClick={event => void onClick(event)}
            disabled={isPending || (!isMasterclass && walletLoading) || joinStatus === 'loading'}
            className="soft-button"
          >
            {joinStatus === 'loading' || isPending ? 'Inscription...' : compact ? 'Réserver' : 'Réserver ma place'}
          </button>
        )}
      </AuthRequiredAction>
    )
  }

  return (
    <>
      <div className="soft event-page">
        <header className="soft-wrap event-page__top">
          <a href="/events" className="soft-link">Retour aux événements</a>
          {isEventPast && <EventOverBanner replayUrl={event.replayUrl} />}
          <EventTicket event={event} now={now} isPast={isEventPast} isMasterclass={isMasterclass}>
            {participantsLabel && <p className="event-ticket__people">{participantsLabel}</p>}
            {urgencyLabel && !isEventPast && <p className="event-ticket__people"><strong>{urgencyLabel}</strong></p>}
            {!isEventPast && renderMainAction(false)}
            {notice && <EventActionNotice message={notice} className="hidden lg:block" />}
            {registrationConfirmation && isRegistrationConfirmed && !isEventPast && (
              <EventRegistrationConfirmation outcome={registrationConfirmation} ticketNotice={ticketNotice} />
            )}
            {isRegistrationConfirmed && !isEventPast && event.meetingUrl && (
              <a href={event.meetingUrl} target="_blank" rel="noopener noreferrer" className="soft-button">
                <Video className="h-5 w-5" aria-hidden="true" />
                Rejoindre la visio
              </a>
            )}
            {!isEventPast && <button type="button" onClick={openCalendar} className="soft-link">Ajouter à mon agenda</button>}
            {isRegistrationConfirmed && !isEventPast && (
              <button type="button" onClick={() => void askUnregister()} disabled={isCheckingTicket || joinStatus === 'loading'} className="soft-link">
                Me désinscrire
              </button>
            )}
          </EventTicket>
          <div className="event-page__note">
            {!isEventPast && !isMasterclass && (
              <>
                <img src={FREE_TICKET.image} alt="" width="300" height="170" />
                <p>
                  {isRegistrationConfirmed
                    ? 'Le lien de la visio t’attend dans ton mail de confirmation.'
                    : 'Le Ticket Rose est gratuit. Tu le reçois en créant ton compte, et il te donne ta place.'}
                </p>
              </>
            )}
            <button type="button" onClick={openShare} className="soft-link"><Share2 className="h-5 w-5" aria-hidden="true" />Partager</button>
          </div>
        </header>

        <EventWelcome takeaway={workshop?.takeaway ?? (sections.takeaway || undefined)} isMasterclass={isMasterclass} />

        {workshop ? (
          <>
            <WorkshopDemo page={workshop} title={workshop.demoTitle} />
            <WorkshopPath title="Une heure, trois étapes" steps={workshop.steps} />
          </>
        ) : (
          <>
            {drawnSteps
              ? <WorkshopPath title={stepsTitle} summary={sections.summary} steps={drawnSteps} />
              : sections.steps.length > 0 && <NumberedSteps title={stepsTitle} summary={sections.summary} steps={sections.steps} />}
            {sections.steps.length === 0 && sections.rest && (
              <section className="soft-wrap soft-section event-text">
                <h2>En détail</h2>
                <motion.div layout initial={false} transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }} className="overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={isExpanded ? 'expanded' : 'collapsed'}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <EventMarkdownContent markdown={isExpanded || !isLongText ? sections.rest : `${sections.rest.substring(0, 723)}...`} />
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
                {isLongText && (
                  <button
                    type="button"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="soft-link"
                    aria-expanded={isExpanded}
                  >
                    {isExpanded ? 'Lire moins' : 'Lire plus'}
                  </button>
                )}
              </section>
            )}
          </>
        )}

        <EventPrerequisitesSection level={event.level} prerequisites={event.prerequisites} toolNote={workshop?.toolNote} />

        {!registrationsLoading && count > 0 && (
          <section className="soft-wrap soft-section">
            <h2>Les participants</h2>
            <ul className="event-people">
              <li><EventHostAvatar name={event.host.name} /><span>{event.host.name}</span></li>
              {liveParticipants.map(participant => (
                <li key={participant.userId}>
                  {participant.userImage
                    ? <img src={participant.userImage} alt="" referrerPolicy="no-referrer" />
                    : <i aria-hidden="true">{(participant.userName ?? '?').charAt(0).toUpperCase()}</i>}
                  <span>{participant.userName ?? 'Anonyme'}</span>
                </li>
              ))}
              {count > liveParticipants.length && <li><i aria-hidden="true">+{count - liveParticipants.length}</i><span>et d’autres</span></li>}
            </ul>
          </section>
        )}

        <EventQuestions eventSlug={event.id} sections={sections} isPast={isEventPast} hasReplay={Boolean(event.replayUrl)} />

        {related.events.length > 0 && (
          <section className="soft-wrap soft-section">
            <div className="soft-head">
              <h2>{related.title}</h2>
              <a href="/events" className="soft-link">Voir tous les événements</a>
            </div>
            <ul className="event-next">
              {related.events.map(other => (
                <li key={other.id}>
                  <a href={`/events/${other.id}`}>
                    <div data-tone={other.tone} data-cover={other.tone ? undefined : ''}><img src={other.image} alt="" loading="lazy" /></div>
                    <div>
                      <small>{other.date}</small>
                      <h3>{other.title.replace(/ ([?!:])/g, '\u00A0$1')}</h3>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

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
            {notice && <EventActionNotice message={notice} className="mb-2 shadow-2xl" />}
            <div className="event-bar">
              <div>
                <p>{formatEventDate(event.eventDate)}</p>
                <p>{event.title}</p>
              </div>
              <button type="button" onClick={() => setIsShareModalOpen(true)} aria-label="Partager l'événement">
                <Share2 className="h-5 w-5" aria-hidden="true" />
              </button>
              {renderMainAction(true)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
