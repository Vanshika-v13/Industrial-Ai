import mongoose from 'mongoose';

const maintenanceRecordSchema = new mongoose.Schema({
  title: String,
  date: Date,
  description: String,
  technician: String,
});

const inspectionRecordSchema = new mongoose.Schema({
  title: String,
  date: Date,
  findings: String,
  inspector: String,
  status: { type: String, enum: ['Pass', 'Warning', 'Fail'], default: 'Pass' },
});

const assetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    type: { type: String, required: true },
    location: { type: String, default: 'Plant A' },
    healthScore: { type: Number, default: 85, min: 0, max: 100 },
    riskLevel: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], default: 'Low' },
    riskScore: { type: Number, default: 30, min: 0, max: 100 },
    status: { type: String, enum: ['Operational', 'Maintenance', 'Offline'], default: 'Operational' },
    lastInspection: Date,
    nextMaintenance: Date,
    documents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Document' }],
    incidents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Incident' }],
    maintenanceRecords: [maintenanceRecordSchema],
    inspectionRecords: [inspectionRecordSchema],
    assignedEngineer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    metadata: {
      manufacturer: String,
      model: String,
      installDate: Date,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Asset', assetSchema);
