
import express from 'express';
import { register, login } from '../controllers/auth.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';
import { prisma } from '../config/prisma.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: req.user.id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        message: 'Пользователь не найден',
      });
    }

    return res.status(200).json({
      message: 'Вы авторизованы',
      user,
    });
  } catch (error) {
    next(error);
  }
});

router.get(
  '/admin',
  requireAuth,
  requireRole('admin'),
  (req, res) => {
    res.status(200).json({
      message: 'Доступ разрешён',
    });
  }
);

export default router;
