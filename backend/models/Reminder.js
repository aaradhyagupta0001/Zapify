import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  time: { type: String, required: true },
  category: { type: String, default: 'Other' },
  recurring: { type: String, default: 'none' },
  done: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Reminder', reminderSchema);
