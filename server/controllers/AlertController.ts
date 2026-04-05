import { Request, Response } from 'express';
import { triggerManualAlert, getAlertHistory } from '../services/AlertService';
import { Server } from 'socket.io';

export const triggerAlert = (io: Server) => async (req: Request, res: Response) => {
  try {
    const { message, severity, zone } = req.body;
    const alert = await triggerManualAlert(message, severity, zone, io);
    res.status(201).json(alert);
  } catch (error) {
    res.status(500).json({ error: 'Failed to trigger alert' });
  }
};

export const getHistory = async (req: Request, res: Response) => {
  try {
    const history = await getAlertHistory();
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch alert history' });
  }
};
