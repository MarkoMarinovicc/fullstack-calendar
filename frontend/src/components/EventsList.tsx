import { format, parseISO, startOfWeek, endOfWeek } from 'date-fns';
import { Event } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface EventsListProps {
  events: Event[];
  dateRange: number;
}

export function EventsList({ events, dateRange }: EventsListProps) {
  if (events.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center text-muted-foreground">
            <svg className="mx-auto h-12 w-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-lg font-medium mb-1">No events found</p>
            <p className="text-sm">You don't have any events in the selected time range.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const groupedEvents = dateRange === 30 ? groupByWeek(events) : groupByDay(events);

  return (
    <div className="space-y-6">
      {Object.entries(groupedEvents).map(([groupKey, groupEvents]) => (
        <Card key={groupKey}>
          <CardHeader>
            <CardTitle className="text-lg">
              {groupKey}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {groupEvents.map((event) => (
                <EventItem key={event.id} event={event} />
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EventItem({ event }: { event: Event }) {
  const startDate = parseISO(event.startTime);
  const endDate = parseISO(event.endTime);

  return (
    <div className="flex items-start gap-4 p-4 rounded-lg border bg-white hover:bg-gray-50 transition-colors">
      <div className="flex-shrink-0 w-24 text-sm">
        <div className="font-medium text-gray-900">
          {format(startDate, 'HH:mm')}
        </div>
        <div className="text-muted-foreground">
          {format(endDate, 'HH:mm')}
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 mb-1">
          {event.summary}
        </h3>
        {event.description && (
          <p 
            className="text-sm text-muted-foreground h-10 overflow-hidden text-ellipsis line-clamp-2"
            title={event.description}
          >
            {event.description}
          </p>
        )}
      </div>

      <div className="flex-shrink-0 text-sm text-muted-foreground">
        {calculateDuration(startDate, endDate)}
      </div>
    </div>
  );
}

function groupByDay(events: Event[]): Record<string, Event[]> {
  const grouped: Record<string, Event[]> = {};

  events.forEach((event) => {
    const date = parseISO(event.startTime);
    const dayKey = format(date, 'EEEE, MMMM d, yyyy');

    if (!grouped[dayKey]) {
      grouped[dayKey] = [];
    }
    grouped[dayKey].push(event);
  });

  return grouped;
}

function groupByWeek(events: Event[]): Record<string, Event[]> {
  const grouped: Record<string, Event[]> = {};

  events.forEach((event) => {
    const date = parseISO(event.startTime);
    const weekStart = startOfWeek(date, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(date, { weekStartsOn: 1 });
    const weekKey = `Week of ${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`;

    if (!grouped[weekKey]) {
      grouped[weekKey] = [];
    }
    grouped[weekKey].push(event);
  });

  return grouped;
}

function calculateDuration(start: Date, end: Date): string {
  const diffMs = end.getTime() - start.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 60) {
    return `${diffMins} min`;
  }
  
  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}
