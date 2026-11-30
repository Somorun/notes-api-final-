
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { registerSchema, loginSchema } from '../validators/auth.validator.js';

function createToken(user) {
    return jwt.sign(
        {
            id: user.id,
            role: user.role,
        },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );
}

// Регистрация
export async function register(req, res, next) {
    try {
        const validation = registerSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: 'Ошибка проверки данных',
                errors: validation.error.issues,
            });
        }

        const { name, email, password } = validation.data;

        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Пользователь с таким email уже существует',
            });
        }

        const passwordHash = await argon2.hash(password);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                passwordHash,
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true,
            },
        });

        const token = createToken(user);

        return res.status(201).json({
            message: 'Регистрация прошла успешно',
            user,
            token,
        });
    } catch (error) {
        next(error);
    }
}

// Авторизация
export async function login(req, res, next) {
    try {
        const validation = loginSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: 'Ошибка проверки данных',
                errors: validation.error.issues,
            });
        }

        const { email, password } = validation.data;

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user || !(await argon2.verify(user.passwordHash, password))) {
            return res.status(401).json({
                message: 'Неверный email или пароль',
            });
        }

        const token = createToken(user);

        return res.status(200).json({
            message: 'Авторизация прошла успешно',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt,
            },
            token,
        });
    } catch (error) {
        next(error);
    }
}
