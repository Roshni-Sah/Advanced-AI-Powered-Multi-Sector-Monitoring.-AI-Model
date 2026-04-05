import mongoose from 'mongoose';
import Alert, { IAlert } from '../models/Alert';
import { Server } from 'socket.io';
import { sendWhatsAppAlert } from './WhatsAppService';

export const processAIAlert = async (fileName: string, zone: string, io: Server): Promise<IAlert | null> => {
  let severity: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
  let message = `Normal activity detected in ${zone}`;

  if (fileName.toLowerCase().includes('intruder')) {
    severity = 'HIGH';
    message = `CRITICAL: Intruder detected in ${zone}!`;
  } else if (fileName.toLowerCase().includes('movement')) {
    severity = 'MEDIUM';
    message = `WARNING: Unusual movement detected in ${zone}`;
  } else {
    // No alert needed for LOW unless specified
    return null;
  }

  const alert = new Alert({
    message,
    severity,
    zone,
    source: 'AI_DETECTOR',
    timestamp: new Date(),
  });

  // Only save if connected to MongoDB
  if (mongoose.connection.readyState === 1) {
    try {
      await alert.save();
    } catch (error) {
      console.error('Failed to save alert to MongoDB:', error);
    }
  } else {
    console.warn('MongoDB not connected, skipping alert persistence');
  }

  // Broadcast via socket
  io.emit('defence_alert', {
    id: alert._id,
    message: alert.message,
    severity: alert.severity,
    zone: alert.zone,
    time: alert.timestamp.toLocaleTimeString(),
  });

  // Send WhatsApp alert for HIGH severity
  if (severity === 'HIGH') {
    sendWhatsAppAlert(message, severity, zone).catch(err => {
      console.error('Failed to send WhatsApp alert:', err);
    });
  }

  return alert;
};

export const triggerManualAlert = async (message: string, severity: 'LOW' | 'MEDIUM' | 'HIGH', zone: string, io: Server): Promise<IAlert> => {
  const alert = new Alert({
    message,
    severity,
    zone,
    source: 'MANUAL_TRIGGER',
    timestamp: new Date(),
  });

  // Only save if connected to MongoDB
  if (mongoose.connection.readyState === 1) {
    try {
      await alert.save();
    } catch (error) {
      console.error('Failed to save manual alert to MongoDB:', error);
    }
  } else {
    console.warn('MongoDB not connected, skipping manual alert persistence');
  }

  // Broadcast via socket
  io.emit('defence_alert', {
    id: alert._id,
    message: alert.message,
    severity: alert.severity,
    zone: alert.zone,
    time: alert.timestamp.toLocaleTimeString(),
  });

  // Send WhatsApp alert for HIGH severity
  if (severity === 'HIGH') {
    sendWhatsAppAlert(message, severity, zone).catch(err => {
      console.error('Failed to send WhatsApp alert:', err);
    });
  }

  return alert;
};

export const getAlertHistory = async (): Promise<IAlert[]> => {
  return await Alert.find().sort({ timestamp: -1 }).limit(50);
};
