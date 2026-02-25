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
  const today = 19; // Based on metadata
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
    // Fallback for mock strings like "18 Feb"
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthStr = months[month];
    if (dateStr.includes(monthStr) && year === 2026) {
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

  // Add the mock event from before if not present and in Feb 2026
  if (currentMonth === 1 && currentYear === 2026 && !eventsByDay[18]) {
    eventsByDay[18] = {
      id: 'mock-boat-party',
      title: '39e Tous à bord !',
      image: 'https://picsum.photos/seed/aboard/100/50',
      time: '18:00',
      location: 'Paris',
      description: 'Rejoignez-nous pour une soirée inoubliable sur la Seine. Au programme : musique live, cocktails et bonne humeur.'
    };
  }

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
    setCurrentDate(new Date(2026, 1, 1));
  };

  const monthName = currentDate.toLocaleString('fr-FR', { month: 'long' });
  const capitalizedMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1);

  const handleEventClick = (eventId: string) => {
    window.location.href = `/events-new/${eventId}`;
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header Section */}
      <div className="flex flex-col gap-8 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-3xl font-bold font-display text-gray-900 tracking-tight">Calendrier</h2>
            <button
              onClick={() => setIsICalModalOpen(true)}
              className="p-2 rounded-full bg-white border border-gray-100 text-gray-400 hover:text-purple-600 hover:border-purple-100 transition-all soft-shadow"
              title="S'abonner à l'iCal"
            >
              <Rss className="h-5 w-5" />
            </button>
          </div>

          {/* View Toggle */}
          <div className="flex items-center bg-white rounded-xl p-1 shadow-sm border border-gray-100">
            <button
              onClick={() => setView('list')}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                view === 'list' ? "bg-gray-100 text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
              )}
            >
              <LayoutList className="h-4 w-4" />
              Liste
            </button>
            <button
              onClick={() => setView('month')}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                view === 'month' ? "bg-pink-50 text-pink-500 shadow-sm" : "text-gray-500 hover:text-gray-700"
              )}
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
                  ? "bg-gray-900 text-white border-gray-900 shadow-md"
                  : "bg-white text-gray-600 border-gray-200 hover:border-gray-300 hover:bg-gray-50"
              )}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Controls (Month Navigation) */}
      <div className="bg-white rounded-[40px] p-8 soft-shadow border border-gray-50">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-bold font-display text-gray-900">
            {capitalizedMonth} <span className="text-gray-400">{currentYear}</span>
          </h3>
          <div className="flex items-center gap-4">
            <button
              onClick={handleToday}
              className="text-sm font-semibold text-pink-500 bg-pink-50 hover:bg-pink-100 px-4 py-2 rounded-full transition-colors"
            >
              Aujourd'hui
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevMonth}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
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
                <div key={i} className="text-center text-sm font-medium text-gray-400 py-4">
                  {day}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-5 gap-4">
              {calendarDays.map((day) => {
                const event = eventsByDay[day];
                const isToday = day === today && currentMonth === 1 && currentYear === 2026;

                return (
                  <div
                    key={day}
                    className={cn(
                      "aspect-[3/4] relative flex flex-col p-2 rounded-[24px] border border-transparent transition-all duration-200 group",
                      "hover:border-gray-100 hover:shadow-lg hover:-translate-y-1 bg-white",
                      isToday && "bg-pink-50"
                    )}
                  >
                    <span className={cn(
                      "text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full mb-2 ml-auto",
                      isToday ? "bg-pink-500 text-white shadow-md" : "text-gray-400 group-hover:text-gray-900"
                    )}>
                      {day}
                    </span>

                    {event && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={() => handleEventClick(event.id)}
                        className="flex-1 flex flex-col w-full overflow-hidden rounded-xl shadow-sm bg-white border border-gray-100 cursor-pointer hover:border-purple-200 transition-colors"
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
                           <h4 className="text-[11px] font-bold text-gray-900 mb-1 leading-tight">
                             {event.title}
                           </h4>
                           <p className="text-[9px] text-gray-500 leading-relaxed">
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
                  className="flex items-center gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100 cursor-pointer"
                >
                  <div className="h-20 w-20 rounded-2xl overflow-hidden flex-shrink-0 shadow-sm">
                    <img src={event.image} alt={event.title} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-grow">
                    <div className="flex items-center gap-2 text-sm text-pink-500 font-bold mb-1">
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
                    <h4 className="text-lg font-bold text-gray-900 mb-1">{event.title}</h4>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <MapPin className="h-3 w-3" />
                      <span>{event.location}</span>
                    </div>
                  </div>
                  <button className="px-5 py-2.5 rounded-full bg-gray-100 text-gray-600 font-medium text-sm hover:bg-gray-200 transition-colors">
                    Détails
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-gray-500">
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
