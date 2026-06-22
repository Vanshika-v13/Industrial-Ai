import mongoose from 'mongoose';

const scanResultSchema = new mongoose.Schema({
  document: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' },
  documentName: String,
  framework: String,
  findings: String,
  status: { type: String, enum: ['Pass', 'Warning', 'Fail'], default: 'Pass' },
  scannedAt: { type: Date, default: Date.now },
});

const complianceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    overallScore: { type: Number, default: 88, min: 0, max: 100 },
    auditReadiness: { type: String, enum: ['High', 'Medium', 'Low'], default: 'High' },
    activeRiskAreas: { type: Number, default: 0 },
    missingRequirementsCount: { type: Number, default: 0 },
    frameworks: [
      {
        name: String,
        score: Number,
        status: { type: String, enum: ['Pass', 'Warning', 'Fail'] },
      },
    ],
    missingRequirements: [
      {
        document: String,
        issue: String,
        framework: String,
      },
    ],
    riskAreas: [
      {
        area: String,
        description: String,
        severity: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], default: 'Medium' },
      },
    ],
    recentScans: [scanResultSchema],
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Compliance', complianceSchema);
