import mongoose, { Schema, Document } from 'mongoose';

export interface IDataRecord extends Document {
  value: string;
  timestamp: Date;
  source: string;
}

const DataRecordSchema: Schema = new Schema({
  value: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  source: { type: String, default: 'INDUSTRY_DATA_LINK' },
});

export default mongoose.model<IDataRecord>('DataRecord', DataRecordSchema);
