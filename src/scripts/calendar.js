import { parseMediaUrl } from '../media/resolve.js';
import { Calendar } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import listPlugin from '@fullcalendar/list';
import luxonPlugin from '@fullcalendar/luxon3';
import { sourceLabel } from '../source-label.js';
import '../styles/calendar.css';

const calendarElement = document.querySelector('#calendar');
const dataElement = document.querySelector('#calendar-data');

if (calendarElement && dataElement) {
  try {
    const { events, results } = JSON.parse(dataElement.textContent);
    const tournaments = new Map(events.map(event => [event.id, event]));
    const dialog = document.querySelector('#event-details');
    const details = document.querySelector('#event-details-content');
    const title = document.querySelector('#event-details-title');
    let opener;

    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    const statusOf = event => event.state === 'completed' ? 'completed' : 'upcoming';
    const nextDate = date => {
      const next = new Date(date + 'T00:00:00Z');
      next.setUTCDate(next.getUTCDate() + 1);
      return next.toISOString().slice(0, 10);
    };
    const formatDate = date => new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric'
    }).format(new Date(date + 'T00:00:00Z'));
    const formatTime = time => new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
    }).format(new Date(time));
    const hasValue = value => value != null && (typeof value !== 'string' || (value.trim() && !/^(unknown|unavailable|null)$/i.test(value.trim())));
    const line = (label, value, source) => {
      if (!hasValue(value)) return;
      const paragraph = document.createElement('p');
      const heading = document.createElement('strong');
      heading.textContent = label + ': ';
      paragraph.append(heading, document.createTextNode(value));
      if (source) {
        const anchor = document.createElement('a');
        anchor.href = source.url;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        anchor.className = 'text-link';
        anchor.textContent = sourceLabel(source.url, source.label) + ' ↗';
        paragraph.append(' ', anchor);
      }
      details.append(paragraph);
    };
    const link = (label, url) => {
      if (!url) return;
      try {
        if (new URL(url).protocol !== 'https:') return;
      } catch {
        return;
      }
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.textContent = sourceLabel(url, label) + ' ↗';
      anchor.className = 'text-link';
      // Video links open in the shared player.
      if (['youtube', 'twitch'].includes(parseMediaUrl(url)?.provider)) anchor.dataset.media = label;
      const paragraph = document.createElement('p');
      paragraph.append(anchor);
      details.append(paragraph);
    };
    const showSources = record => {
      const heading = document.createElement('p');
      heading.className = 'source-links-heading';
      heading.textContent = 'Sources & Links';
      details.append(heading);
      const sources = document.createElement('div');
      sources.className = 'event-sources';
      details.append(sources);
      for (const source of record.sources) {
        const anchor = document.createElement('a');
        anchor.href = source.url;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        anchor.textContent = sourceLabel(source.url, source.label) + ' ↗';
        sources.append(anchor);
      }
    };
    const showDetails = (record, kind, clickedElement) => {
      const tournament = kind === 'match' ? tournaments.get(record.eventId) : record;
      opener = clickedElement;
      title.textContent = tournament?.title || 'Match details';
      details.replaceChildren();
      if (kind === 'match') {
        line('Match', hasValue(record.opponent) ? 'Bush vs. ' + record.opponent : null);
        line('Date', record.playedOn ? formatDate(record.playedOn) : null);
        line('Status', 'Completed' + (record.status === 'incomplete' ? ' · details incomplete' : ''));
        const matchSource = record.sources.length === 1 && /^https:\/\/stats\.omit\.gg\/matches\//i.test(record.sources[0].url) ? record.sources[0] : null;
        line('Result', [record.outcome !== 'unknown' ? record.outcome : null, record.score ? `${record.score.bush}–${record.score.opponent}` : null].filter(Boolean).join(' · '), matchSource);
      } else {
        const date = record.startDate ? formatDate(record.startDate) : null;
        line('Date', date ? date + (record.endDate && record.endDate !== record.startDate ? ' – ' + formatDate(record.endDate) : '') : null);
        line('Time', record.startsAt ? formatTime(record.startsAt) + ' (Eastern Time)' : null);
        line('Event status', record.state + (record.status === 'incomplete' ? ' · details incomplete' : ''));
        line('Bush participation', record.bushParticipation === 'not-entered' ? 'Not entered' : record.bushParticipation);
      }
      line('Location / online', [record.location, record.onlineStatus].filter(hasValue).join(' · '));
      if (record.note) line('Notes', record.note);
      link('Bracket', record.bracketUrl);
      link('Broadcast', record.broadcastUrl);
      showSources(record);
      dialog.showModal();
    };
    document.querySelector('#close-event').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => opener?.focus());

    const items = events.filter(event => event.startDate && (event.state === 'completed' || (event.state === 'scheduled' && (event.endDate || event.startDate) >= today))).map(event => {
      const multiDay = event.endDate && event.endDate !== event.startDate;
      const allDay = !event.startsAt || multiDay;
      const state = statusOf(event);
      return {
        id: 'event-' + event.id,
        title: event.title,
        start: allDay ? event.startDate : event.startsAt,
        end: allDay && event.endDate ? nextDate(event.endDate) : undefined,
        allDay,
        classNames: ['calendar-' + state.replaceAll(' ', '-')],
        extendedProps: { record: event, kind: 'tournament', status: state }
      };
    });
    for (const result of results.filter(result => result.playedOn)) {
      const tournament = tournaments.get(result.eventId);
      items.push({
        id: 'match-' + result.id,
        title: (result.opponent ? 'Bush vs. ' + result.opponent : 'Bush match') + (tournament ? ' · ' + tournament.title : ''),
        start: result.playedOn,
        allDay: true,
        classNames: ['calendar-completed'],
        extendedProps: { record: result, kind: 'match', status: 'completed' }
      });
    }
    // Open on the month of the next event, which may not be this month.
    const next = items.filter(item => item.extendedProps.status === 'upcoming').map(item => item.extendedProps.record.startDate).sort()[0];
    const calendar = new Calendar(calendarElement, {
      plugins: [dayGridPlugin, listPlugin, luxonPlugin],
      initialView: matchMedia('(max-width: 760px)').matches ? 'listMonth' : 'dayGridMonth',
      initialDate: next > today ? next : today,
      timeZone: 'America/New_York',
      fixedWeekCount: false,
      headerToolbar: { left: 'title', right: 'dayGridMonth,listMonth today prev,next' },
      buttonText: { today: 'Today', month: 'Month', list: 'List' },
      height: 'auto',
      dayMaxEvents: true,
      displayEventTime: true,
      allDayText: 'Date only',
      eventTimeFormat: { hour: 'numeric', minute: '2-digit', meridiem: 'short' },
      noEventsText: 'No events recorded for this month.',
      events: items,
      eventContent(info) {
        const label = document.createElement('span');
        label.className = 'calendar-event-label';
        label.textContent = info.view.type === 'dayGridMonth'
          ? (info.timeText ? info.timeText + ' ET · ' : '') + info.event.title.replace(/^MW4 (NA )?/, '')
          : info.event.title + ' · ' + info.event.extendedProps.status;
        return { domNodes: [label] };
      },
      eventDidMount(info) {
        info.el.setAttribute('role', 'button');
        info.el.setAttribute('aria-label', info.event.title + ' · ' + info.event.extendedProps.status + '. Show details');
        info.el.addEventListener('keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            info.el.click();
          }
        });
      },
      eventClick(info) {
        info.jsEvent.preventDefault();
        showDetails(info.event.extendedProps.record, info.event.extendedProps.kind, info.el);
      }
    });
    calendar.render();
  } catch (error) {
    console.error('Unable to initialize calendar:', error);
    calendarElement.hidden = true;
    document.querySelector('#calendar-error').hidden = false;
  }
}
