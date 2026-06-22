import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    originalName: { type: String, required: true },
    type: { type: String, required: true },
    mimeType: { type: String },
    size: { type: Number, default: 0 },
    filePath: { type: String, required: true },
    asset: { type: String, default: 'All Assets' },
    assetRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset' },
    department: { type: String, default: 'Operations' },
    status: {
      type: String,
      enum: ['Indexed', 'Processing', 'Non-Compliant', 'Failed', 'processing_failed'],
      default: 'Processing',
    },
    extractedText: { type: String },
    chunkCount: { type: Number, default: 0 },
    aiInsights: {
      summary: String,
      complianceNote: String,
      linkedAssets: Number,
      references: [String],
    },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    tags: [String],
  },
  { timestamps: true }
);

documentSchema.index({ name: 'text', asset: 'text', department: 'text' });

export default mongoose.model('Document', documentSchema);
