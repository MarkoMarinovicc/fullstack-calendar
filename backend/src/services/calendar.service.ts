import { google } from 'googleapis';
import { oauth2Client } from '../config/google.config';
import prisma from '../config/prisma.config';

interface TokenSet {
  access_token?: string | null;
  refresh_token?: string | null;
}

interface EventData {
  summary: string;
  description?: string;
  date: string;
  startTime: string;
  endTime: string;
}

export const fetchAndStoreEvents = async (
  userId: string,
  tokens: TokenSet
): Promise<void> => {
  try {
    oauth2Client.setCredentials(tokens);
    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const now = new Date();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(now.getMonth() - 6);
    const sixMonthsForward = new Date();
    sixMonthsForward.setMonth(now.getMonth() + 6);

    const response = await calendar.events.list({
      calendarId: 'primary',
      timeMin: sixMonthsAgo.toISOString(),
      timeMax: sixMonthsForward.toISOString(),
      maxResults: 2500,
      singleEvents: true,
      orderBy: 'startTime'
    });

    const events = response.data.items || [];
    
    // Get Google event IDs
    const googleEventIds = events
      .filter(event => event.id)
      .map(event => event.id!);

    // Upsert events from Google Calendar
    for (const event of events) {
      if (!event.id || !event.summary) continue;

      const startTime = event.start?.dateTime || event.start?.date;
      const endTime = event.end?.dateTime || event.end?.date;

      if (!startTime || !endTime) continue;

      await prisma.event.upsert({
        where: { googleId: event.id },
        update: {
          summary: event.summary,
          description: event.description || null,
          startTime: new Date(startTime),
          endTime: new Date(endTime)
        },
        create: {
          googleId: event.id,
          summary: event.summary,
          description: event.description || null,
          startTime: new Date(startTime),
          endTime: new Date(endTime),
          userId
        }
      });
    }

    // Delete events that are in database but not in Google Calendar
    // (events that were deleted from Google Calendar)
    const deletedCount = await prisma.event.deleteMany({
      where: {
        userId,
        googleId: {
          notIn: googleEventIds.length > 0 ? googleEventIds : ['__never_match__']
        },
        // Only delete events in the synced time range
        startTime: {
          gte: sixMonthsAgo,
          lte: sixMonthsForward
        }
      }
    });

    console.log(`Synced ${events.length} events for user ${userId}`);
    if (deletedCount.count > 0) {
      console.log(`Deleted ${deletedCount.count} events that were removed from Google Calendar`);
    }
  } catch (error) {
    console.error('Error fetching events from Google Calendar:', error);
    throw error;
  }
};

export const createGoogleEvent = async (
  tokens: TokenSet,
  eventData: EventData
): Promise<any> => {
  try {
    oauth2Client.setCredentials(tokens);
    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const startDateTime = `${eventData.date}T${eventData.startTime}:00`;
    const endDateTime = `${eventData.date}T${eventData.endTime}:00`;

    const event = {
      summary: eventData.summary,
      description: eventData.description || '',
      start: {
        dateTime: startDateTime,
        timeZone: 'UTC'
      },
      end: {
        dateTime: endDateTime,
        timeZone: 'UTC'
      }
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: event
    });

    return response.data;
  } catch (error) {
    console.error('Error creating event in Google Calendar:', error);
    throw error;
  }
};
