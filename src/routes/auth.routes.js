
import express from 'express';
import { register, login } from '../controllers/auth.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

// Проверка авторизации
router.get('/me', requireAuth, (req, res) => {
    res.status(200).json({
        message: 'Вы авторизованы',
        user: req.user,
    });
});

// Проверка роли администратора
router.get('/admin', requireAuth, requireRole('admin'), (req, res) => {
    res.status(200).json({
        message: 'Доступ разрешён',
    });
});

export default router;
