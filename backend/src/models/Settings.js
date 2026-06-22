import mongoose from 'mongoose';

const graphEdgeSchema = new mongoose.Schema({
  source: { type: String, required: true },
  target: { type: String, required: true },
  label: { type: String, required: true },
  type: { type: String, default: 'related' },
});

const graphNodeSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  group: {
    type: String,
    enum: ['equipment', 'personnel', 'maintenance', 'inspection', 'incident', 'compliance', 'document'],
    required: true,
  },
  val: { type: Number, default: 10 },
  details: String,
  refId: { type: mongoose.Schema.Types.ObjectId },
  refModel: { type: String },
});

const settingsSchema = new mongoose.Schema(
  {
    organization: {
      name: { type: String, default: 'Global Manufacturing Inc.' },
      enterpriseId: { type: String, default: 'ORG-992-811' },
      plan: { type: String, default: 'Enterprise Plan' },
    },
    divisions: [
      {
        name: String,
        users: Number,
        plants: Number,
        active: { type: Boolean, default: false },
      },
    ],
    confidentialityTiers: [
      {
        tier: String,
        count: String,
        description: String,
        access: String,
      },
    ],
    integrations: [
      {
        name: String,
        description: String,
        enabled: { type: Boolean, default: false },
      },
    ],
    security: {
      mfaEnforcement: { type: String, default: '100%' },
      failedLogins24h: { type: Number, default: 0 },
      aiQueriesProcessed: { type: Number, default: 0 },
    },
    auditLogs: [
      {
        user: String,
        action: String,
        target: String,
        success: { type: Boolean, default: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    graphNodes: [graphNodeSchema],
    graphEdges: [graphEdgeSchema],
  },
  { timestamps: true }
);

export default mongoose.model('Settings', settingsSchema);
