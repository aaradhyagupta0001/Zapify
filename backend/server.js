import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/zapify';
mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));


import authRoutes from './routes/auth.js';
import reminderRoutes from './routes/reminders.js';

app.use('/api/auth', authRoutes);
app.use('/api/reminders', reminderRoutes);

// Simple test route
app.get('/', (req, res) => {
  res.send('Zapify backend running!');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
