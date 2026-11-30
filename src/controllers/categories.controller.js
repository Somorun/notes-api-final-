
import * as categoriesService from '../services/categories.service.js';
import { z } from 'zod';

const createCategorySchema = z.object({
    name: z.string().min(2, 'Название категории должно содержать минимум 2 символа'),
});

// Получить все категории
export async function getAllCategories(req, res, next) {
    try {
        const categories = await categoriesService.getAllCategories(req.user.id);

        res.status(200).json(categories);
    } catch (error) {
        next(error);
    }
}

// Получить одну категорию
export async function getCategoryById(req, res, next) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Некорректный ID категории',
            });
        }

        const category = await categoriesService.getCategoryById(
            id,
            req.user.id
        );

        if (!category) {
            return res.status(404).json({
                message: 'Категория не найдена',
            });
        }

        res.status(200).json(category);
    } catch (error) {
        next(error);
    }
}

// Создать категорию
export async function createCategory(req, res, next) {
    try {
        const validation = createCategorySchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: 'Ошибка проверки данных',
                errors: validation.error.issues,
            });
        }

        const category = await categoriesService.createCategory(
            req.user.id,
            validation.data
        );

        res.status(201).json({
            message: 'Категория успешно создана',
            category,
        });
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(409).json({
                message: 'Такая категория уже существует',
            });
        }

        next(error);
    }
}
