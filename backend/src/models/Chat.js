import mongoose from 'mongoose';

const sourceSchema = new mongoose.Schema({
  name: String,
  type: String,
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' },
}, { _id: false });

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  confidence: Number,
  sources: [sourceSchema],
  followups: [String],
  createdAt: { type: Date, default: Date.now },
});

const chatSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, default: 'New Conversation' },
    messages: [messageSchema],
    module: { type: String, enum: ['Copilot', 'RCA', 'Compliance', 'Assets'], default: 'Copilot' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Chat', chatSchema);
