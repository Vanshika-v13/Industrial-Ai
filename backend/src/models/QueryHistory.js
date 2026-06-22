import mongoose from 'mongoose';

const queryHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: String,
    query: { type: String, required: true },
    module: { type: String, enum: ['Copilot', 'RCA', 'Compliance', 'Assets'], default: 'Copilot' },
    answer: String,
    status: { type: String, enum: ['answered', 'pending', 'failed'], default: 'answered' },
    chat: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat' },
    citations: [{ documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' }, name: String }],
  },
  { timestamps: true }
);

queryHistorySchema.index({ createdAt: -1 });

export default mongoose.model('QueryHistory', queryHistorySchema);
