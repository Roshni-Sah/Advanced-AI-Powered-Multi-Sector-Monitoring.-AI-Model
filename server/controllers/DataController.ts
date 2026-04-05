import { Request, Response } from 'express';
import DataRecord from '../models/DataRecord';
import mongoose from 'mongoose';

export const getRecords = async (req: Request, res: Response) => {
  try {
    const records = await DataRecord.find().sort({ timestamp: -1 }).limit(20);
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch records' });
  }
};

export const createRecord = async (req: Request, res: Response) => {
  const { value } = req.body;
  
  if (!value) {
    return res.status(400).json({ error: 'Value is required' });
  }

  // Only save if connected to MongoDB
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database not connected' });
  }

  try {
    const record = new DataRecord({ value });
    await record.save();
    res.json(record);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save record' });
  }
};
