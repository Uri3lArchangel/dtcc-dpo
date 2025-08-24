import mongoose, { Document, Schema } from 'mongoose';

export interface IIssuance extends Document {
  issuer: string;
  amount: number;
  assetType: string;
  listingStatus: 'issued' | 'listed';
  timestamp: Date;
  cid?: string;
  txHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const IssuanceSchema: Schema = new Schema({
  issuer: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  assetType: {
    type: String,
    required: true,
  },
  listingStatus: {
    type: String,
    enum: ['issued', 'listed'],
    default: 'issued',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  cid: {
    type: String,
  },
  txHash: {
    type: String,
  },
}, {
  timestamps: true,
});

export default mongoose.models.Issuance || mongoose.model<IIssuance>('Issuance', IssuanceSchema);