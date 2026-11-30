
import express from 'express';
import {
    getAllCategories,
    getCategoryById,
    createCategory,
} from '../controllers/categories.controller.js';

import { requireAuth } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(requireAuth);

// Получить все категории
router.get('/', getAllCategories);

// Получить категорию по ID
router.get('/:id', getCategoryById);

// Создать категорию
router.post('/', createCategory);

export default router;
