
import { prisma } from '../config/prisma.js';

// Получить все категории пользователя
export async function getAllCategories(userId) {
    return prisma.category.findMany({
        where: { userId },
        include: {
            _count: {
                select: {
                    notes: true,
                },
            },
        },
        orderBy: {
            name: 'asc',
        },
    });
}

// Получить одну категорию
export async function getCategoryById(categoryId, userId) {
    return prisma.category.findFirst({
        where: {
            id: categoryId,
            userId,
        },
        include: {
            notes: true,
        },
    });
}

// Создать категорию
export async function createCategory(userId, data) {
    return prisma.category.create({
        data: {
            name: data.name,
            userId,
        },
    });
}
