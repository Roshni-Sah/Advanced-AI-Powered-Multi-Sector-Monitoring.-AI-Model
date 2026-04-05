import mongoose, { Schema, Document } from 'mongoose';

export interface IAlert extends Document {
  message: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  zone: string;
  source: string;
  timestamp: Date;
}

const AlertSchema: Schema = new Schema({
  message: { type: String, required: true },
  severity: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], required: true },
  zone: { type: String, required: true },
  source: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

export default mongoose.model<IAlert>('Alert', AlertSchema);
