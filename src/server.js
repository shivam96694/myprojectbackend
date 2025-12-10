// server.js
import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import authRoutes from './routes/auth.routes.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use(cookieParser());

// CORS: allow frontend origin & credentials (cookies)
app.use(cors({
  origin: 'http://localhost:3000', // change to your React app origin
  credentials: true,
}));

app.use('/api/auth', authRoutes);

// test protected route
import { protect } from './middleware/auth.middleware.js';
app.get('/api/protected', protect, (req, res) => {
  res.json({ success: true, userId: req.user.id, message: 'Protected data' });
});

// 404
app.use((req, res) => res.status(404).json({ success: false, message: 'Not found' }));

// error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error', err);
  res.status(500).json({ success: false, message: 'Server error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Auth server running on port ${PORT}`));