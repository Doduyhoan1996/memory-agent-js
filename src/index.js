import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Import local services
import { initDb } from './db/database.js';

// Import routes
import sessionRoutes from './routes/sessions.js';
import chatRoutes from './routes/chat.js';
import memoryRoutes from './routes/memories.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4500;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Initialize Database
initDb();

// Routes
app.use('/api/sessions', sessionRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/memories', memoryRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Start Server
app.listen(PORT, () => {
  console.log(`-------------------------------------------`);
  console.log(`Memory-Agent-JS is running!`);
  console.log(`API URL: http://localhost:${PORT}`);
  console.log(`Frontend URL: http://localhost:${PORT}/index.html`);
  console.log(`Platform: ${process.platform} ${process.arch}`);
  console.log(`-------------------------------------------`);
});
