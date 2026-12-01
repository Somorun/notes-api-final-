
import express from 'express';
import cors from 'cors';

import { prisma } from './config/prisma.js';

import authRoutes from './routes/auth.routes.js';
import notesRoutes from './routes/notes.routes.js';
import categoriesRoutes from './routes/categories.routes.js';

import { errorHandler } from './middleware/error.middleware.js';

const app = express();

app.use(cors({
  origin: 'http://localhost:5173',
}));

app.use(express.json());

app.get('/', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      message: 'Notes API работает!',
      database: 'Connected',
    });
  } catch (error) {
    res.status(500).json({
      message: 'Ошибка подключения к базе данных',
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/categories', categoriesRoutes);

app.use(errorHandler);

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
