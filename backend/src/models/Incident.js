import mongoose from 'mongoose';

const evidenceSchema = new mongoose.Schema({
  title: String,
  date: Date,
  body: String,
  type: { type: String, enum: ['Maintenance', 'Inspection', 'Incident', 'Document'] },
  documentRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' },
});

const incidentSchema = new mongoose.Schema(
  {
    incidentId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String },
    asset: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset' },
    assetName: { type: String },
    severity: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], default: 'Medium' },
    status: { type: String, enum: ['Open', 'Investigating', 'Resolved', 'Closed'], default: 'Open' },
    detectedAt: { type: Date, default: Date.now },
    resolvedAt: Date,
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rootCause: String,
    evidence: [evidenceSchema],
    contributingFactors: [String],
    correctiveActions: [String],
    preventiveActions: [String],
    riskScore: { type: Number, default: 50 },
    aiConfidence: { type: Number, default: 85 },
    relatedDocuments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Document' }],
  },
  { timestamps: true }
);

export default mongoose.model('Incident', incidentSchema);
