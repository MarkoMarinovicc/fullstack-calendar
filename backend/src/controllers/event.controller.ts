import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import prisma from '../config/prisma.config';
import { createGoogleEvent, fetchAndStoreEvents } from '../services/calendar.service';

export const getEvents = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!;
    const { days = '7' } = req.query;

    // Get user tokens
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Sync with Google Calendar before returning events
    await fetchAndStoreEvents(userId, {
      access_token: user.accessToken,
      refresh_token: user.refreshToken
    });

    // Now fetch from database with date filter
    const daysNumber = parseInt(days as string, 10);
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(now.getDate() + daysNumber);

    const events = await prisma.event.findMany({
      where: {
        userId,
        startTime: {
          gte: now,
          lte: futureDate
        }
      },
      orderBy: {
        startTime: 'asc'
      }
    });

    res.json(events);
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
};

export const createEvent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.userId!;
    const { summary, date, startTime, endTime, description } = req.body;

    if (!summary || !date || !startTime || !endTime) {
      res.status(400).json({ 
        error: 'Missing required fields: summary, date, startTime, endTime' 
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const googleEvent = await createGoogleEvent(
      {
        access_token: user.accessToken,
        refresh_token: user.refreshToken
      },
      {
        summary,
        description,
        date,
        startTime,
        endTime
      }
    );

    const event = await prisma.event.create({
      data: {
        googleId: googleEvent.id!,
        summary: googleEvent.summary!,
        description: googleEvent.description || null,
        startTime: new Date(googleEvent.start?.dateTime || googleEvent.start?.date!),
        endTime: new Date(googleEvent.end?.dateTime || googleEvent.end?.date!),
        userId
      }
    });

    res.status(201).json(event);
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
};

