import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, LayoutList, Calendar as CalendarIcon, MapPin, Clock, Rss } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { EventCard as EventCardType } from '../model/types';
import ICalModal from './ICalModal';

export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

interface CalendarViewProps {
  upcomingEvents: EventCardType[];
  pastEvents: EventCardType[];
}

export default function CalendarView({ upcomingEvents, pastEvents }: CalendarViewProps) {
  const [view, setView] = useState<'month' | 'list'>('month');
  const [activeFilter, setActiveFilter] = useState('Tous');
  const [isICalModalOpen, setIsICalModalOpen] = useState(false);

  // Current date state for navigation
  const [currentDate, setCurrentDate] = useState(new Date(2026, 1, 1)); // Feb 2026

  const days = ['L', 'M', 'M', 'J', 'V']; // Lun, Mar, Mer, Jeu, Ven
  const today = new Date().getDate();
  // const todayDate = new Date(2026, 1, 19);

  const filters = ['Tous', 'Bien-être', 'Art', 'Social', 'Musique', 'Atelier', 'Tech', 'Bénévolat'];

  // Combine all events
  const allEvents = [...upcomingEvents, ...pastEvents];

  // Helper to parse date string to day number for a given month/year
  const getEventDay = (dateStr: string, month: number, year: number) => {
    const eventDate = new Date(dateStr);
    if (!isNaN(eventDate.getTime())) {
      if (eventDate.getMonth() === month && eventDate.getFullYear() === year) {
        return eventDate.getDate();
      }
    }
    // Fallback for French/English month abbreviations in date strings
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthsFr = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Aoû", "Sep", "Oct", "Nov", "Déc"];
    const monthStr = months[month];
    const monthStrFr = monthsFr[month];
    if (dateStr.includes(monthStr) || dateStr.includes(monthStrFr)) {
      const match = dateStr.match(/\d+/);
      return match ? parseInt(match[0], 10) : null;
    }
    return null;
  };

  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  // Map events to days
  const eventsByDay: Record<number, any> = {};
  allEvents.forEach(event => {
    const day = getEventDay(event.date, currentMonth, currentYear);
    if (day) {
      eventsByDay[day] = event;
    }
  });

  // Generate days for the current month, filtering out weekends
  const getDaysInMonth = (month: number, year: number) => {
    const date = new Date(year, month, 1);
    const days = [];
    while (date.getMonth() === month) {
      const dayOfWeek = date.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        days.push(date.getDate());
      }
      date.setDate(date.getDate() + 1);
    }
    return days;
  };

  const calendarDays = getDaysInMonth(currentMonth, currentYear);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
  };

  const handleToday = () => {
    const now = new Date();
    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  const monthName = currentDate.toLocaleString('fr-FR', { month: 'long' });
  const capitalizedMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1);

  const handleEventClick = (eventId: string) => {
    window.location.href = `/events/${eventId}`;
  };

  return (
    <div className="w-full py-12" style={{ color: 'var(--ds-text)' }}>
      {/* Header Section */}
      <div className="flex flex-col gap-8 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-3xl font-bold font-display tracking-tight" style={{ color: 'var(--ds-text)' }}>Calendrier</h2>
            <button
              onClick={() => setIsICalModalOpen(true)}
              className="p-2 rounded-full border transition-all soft-shadow hover:opacity-80"
              style={{ backgroundColor: 'var(--event-card-bg)', borderColor: 'var(--card-border)', color: 'var(--card-text-muted)' }}
              title="S'abonner à l'iCal"
            >
              <Rss className="h-5 w-5" />
            </button>
          </div>

          {/* View Toggle */}
          <div className="flex items-center rounded-xl p-1 shadow-sm border" style={{ backgroundColor: 'var(--event-card-bg)', borderColor: 'var(--card-border)' }}>
            <button
              onClick={() => setView('list')}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                view === 'list' ? "shadow-sm" : "hover:opacity-80"
              )}
              style={
                view === 'list'
                  ? { backgroundColor: 'color-mix(in srgb, var(--ds-text) 10%, transparent)', color: 'var(--ds-text)' }
                  : { color: 'var(--card-text-muted)' }
              }
            >
              <LayoutList className="h-4 w-4" />
              Liste
            </button>
            <button
              onClick={() => setView('month')}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                view === 'month' ? "shadow-sm" : "hover:opacity-80"
              )}
              style={
                view === 'month'
                  ? { backgroundColor: 'color-mix(in srgb, var(--event-replay-color) 14%, transparent)', color: 'var(--event-replay-color)' }
                  : { color: 'var(--card-text-muted)' }
              }
            >
              <CalendarIcon className="h-4 w-4" />
              Mois
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={cn(
                "px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all border",
                activeFilter === filter
                  ? "shadow-md"
                  : "hover:opacity-90"
              )}
              style={
                activeFilter === filter
                  ? { backgroundColor: 'var(--ds-text)', color: 'var(--ds-bg)', borderColor: 'var(--ds-text)' }
                  : { backgroundColor: 'var(--event-card-bg)', color: 'var(--card-text-muted)', borderColor: 'var(--card-border)' }
              }
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Controls (Month Navigation) */}
      <div
        className="rounded-[40px] p-8 soft-shadow border"
        style={{ backgroundColor: 'var(--event-card-bg)', borderColor: 'var(--card-border)', boxShadow: 'var(--event-card-glow)' }}
      >
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-bold font-display" style={{ color: 'var(--ds-text)' }}>
            {capitalizedMonth} <span style={{ color: 'var(--card-text-muted)' }}>{currentYear}</span>
          </h3>
          <div className="flex items-center gap-4">
            <button
              onClick={handleToday}
              className="text-sm font-semibold px-4 py-2 rounded-full transition-colors hover:opacity-80"
              style={{ color: 'var(--event-replay-color)', backgroundColor: 'color-mix(in srgb, var(--event-replay-color) 14%, transparent)' }}
            >
              Aujourd'hui
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevMonth}
                className="p-2 rounded-full transition-colors hover:opacity-80"
                style={{ color: 'var(--card-text-muted)' }}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-2 rounded-full transition-colors hover:opacity-80"
                style={{ color: 'var(--card-text-muted)' }}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* View Content */}
        {view === 'month' ? (
          <>
            {/* Days Header */}
            <div className="grid grid-cols-5 mb-4">
              {days.map((day, i) => (
                <div key={i} className="text-center text-sm font-medium py-4" style={{ color: 'var(--card-text-muted)' }}>
                  {day}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-5 gap-4">
              {calendarDays.map((day) => {
                const event = eventsByDay[day];
                const isToday = day === today && currentMonth === new Date().getMonth() && currentYear === new Date().getFullYear();

                return (
                  <div
                    key={day}
                    className={cn(
                      "aspect-[3/4] relative flex flex-col p-2 rounded-[24px] border transition-all duration-200 group hover:-translate-y-1"
                    )}
                    style={{
                      borderColor: event ? 'var(--calendar-event-day-border)' : 'var(--card-border)',
                      backgroundColor: isToday
                        ? `color-mix(in srgb, var(--event-replay-color) 16%, ${event ? 'white' : 'var(--event-card-bg)'})`
                        : event
                          ? 'var(--calendar-event-day-bg)'
                          : 'var(--event-card-bg)',
                      boxShadow: 'var(--event-card-glow)',
                    }}
                  >
                    <span className={cn(
                      "text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full mb-2 ml-auto"
                    )}
                    style={
                      isToday
                        ? { backgroundColor: 'var(--event-replay-color)', color: 'var(--ds-bg)' }
                        : { color: event ? 'var(--calendar-event-day-number)' : 'var(--card-text-muted)' }
                    }>
                      {day}
                    </span>

                    {event && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={() => handleEventClick(event.id)}
                        className="flex-1 flex flex-col w-full overflow-hidden rounded-xl shadow-sm border cursor-pointer transition-colors hover:opacity-95"
                        style={{
                          backgroundColor: isToday
                            ? 'color-mix(in srgb, var(--event-replay-color) 14%, white)'
                            : 'var(--calendar-event-card-bg)',
                          borderColor: isToday
                            ? 'color-mix(in srgb, var(--event-replay-color) 35%, var(--calendar-event-day-border))'
                            : 'var(--calendar-event-day-border)',
                        }}
                      >
                        {/* Image */}
                        <div className="relative h-1/2 w-full flex-shrink-0">
                          <img
                            src={event.image}
                            alt={event.title}
                            className="absolute inset-0 w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                        </div>

                        {/* Scrollable Content */}
                        <div className="h-1/2 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent p-2">
                           <h4 className="text-[11px] font-bold mb-1 leading-tight" style={{ color: 'var(--calendar-event-card-text)' }}>
                             {event.title}
                           </h4>
                           <p className="text-[9px] leading-relaxed" style={{ color: 'var(--calendar-event-card-muted)' }}>
                             {event.description || "Aucune description disponible pour cet événement."}
                           </p>
                        </div>
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          /* List View */
          <div className="flex flex-col gap-4">
            {Object.values(eventsByDay).length > 0 ? (
              Object.entries(eventsByDay).map(([day, event]: [string, any]) => (
                <div
                  key={day}
                  onClick={() => handleEventClick(event.id)}
                  className="flex items-center gap-4 p-4 rounded-2xl transition-colors border cursor-pointer hover:opacity-95"
                  style={{ backgroundColor: 'var(--event-card-bg)', borderColor: 'var(--card-border)', boxShadow: 'var(--event-card-glow)' }}
                >
                  <div className="h-20 w-20 rounded-2xl overflow-hidden flex-shrink-0 shadow-sm">
                    <img src={event.image} alt={event.title} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-grow">
                    <div className="flex items-center gap-2 text-sm font-bold mb-1" style={{ color: 'var(--event-replay-color)' }}>
                      <CalendarIcon className="h-3 w-3" />
                      <span>{day} {capitalizedMonth}</span>
                      {event.time && (
                        <>
                          <span>•</span>
                          <Clock className="h-3 w-3" />
                          <span>{event.time.replace(/.*(\d{1,2}:\d{2}).*/, '$1')}</span>
                        </>
                      )}
                    </div>
                    <h4 className="text-lg font-bold mb-1" style={{ color: 'var(--ds-text)' }}>{event.title}</h4>
                    <div className="flex items-center gap-1 text-sm" style={{ color: 'var(--card-text-muted)' }}>
                      <MapPin className="h-3 w-3" />
                      <span>{event.location}</span>
                    </div>
                  </div>
                  <button
                    className="px-5 py-2.5 rounded-full font-medium text-sm transition-colors hover:opacity-80"
                    style={{ backgroundColor: 'color-mix(in srgb, var(--event-replay-color) 14%, transparent)', color: 'var(--event-replay-color)' }}
                  >
                    Détails
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-12" style={{ color: 'var(--card-text-muted)' }}>
                Aucun événement ce mois-ci pour les filtres sélectionnés.
              </div>
            )}
          </div>
        )}
      </div>

      <ICalModal
        isOpen={isICalModalOpen}
        onClose={() => setIsICalModalOpen(false)}
      />
    </div>
  );
}
