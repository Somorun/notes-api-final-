
import { errorHandler } from './middleware/error.middleware.js';
import notesRouter from './routes/notes.routes.js';
import express from 'express';
import { prisma } from './config/prisma.js';
import authRouter from './routes/auth.routes.js';
import categoriesRouter from './routes/categories.routes.js';

const app = express();
const PORT = 3000;

app.use(express.json());
app.use('/api/notes', notesRouter);
app.use('/api/auth', authRouter);
app.use('/api/categories', categoriesRouter);

app.get('/', async (req, res) => {
    try {
        await prisma.$connect();

        res.status(200).json({
            message: 'Notes API is running!',
            database: 'Connected',
        });
    } catch (error) {
        console.error('Database connection error:', error);

        res.status(500).json({
            message: 'Database connection failed',
        });
    }
});

app.use(errorHandler);
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
