
import express from 'express';
import {
    getAllNotes,
    getNoteById,
    createNote,
    updateNote,
    deleteNote,
} from '../controllers/notes.controller.js';

import { requireAuth } from '../middleware/auth.middleware.js';

const router = express.Router();

// Все маршруты требуют авторизации
router.use(requireAuth);

// Получить все заметки
router.get('/', getAllNotes);

// Получить одну заметку
router.get('/:id', getNoteById);

// Создать заметку
router.post('/', createNote);

// Обновить заметку
router.patch('/:id', updateNote);

// Удалить заметку
router.delete('/:id', deleteNote);

export default router;
