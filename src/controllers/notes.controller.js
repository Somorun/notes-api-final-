
import * as notesService from '../services/notes.service.js';
import { z } from 'zod';

const createNoteSchema = z.object({
    title: z.string().min(1, 'Введите название заметки'),
    content: z.string().min(1, 'Введите содержимое заметки'),
    categoryId: z.number().int().positive().optional().nullable(),
});

const updateNoteSchema = z.object({
    title: z.string().min(1).optional(),
    content: z.string().min(1).optional(),
    categoryId: z.number().int().positive().optional().nullable(),
}).refine(data => Object.keys(data).length > 0, {
    message: 'Укажите хотя бы одно поле для изменения',
});

// Получить все заметки
export async function getAllNotes(req, res, next) {
    try {
        const notes = await notesService.getAllNotes(req.user.id);

        res.status(200).json(notes);
    } catch (error) {
        next(error);
    }
}

// Получить одну заметку
export async function getNoteById(req, res, next) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Некорректный ID заметки',
            });
        }

        const note = await notesService.getNoteById(id, req.user.id);

        if (!note) {
            return res.status(404).json({
                message: 'Заметка не найдена',
            });
        }

        res.status(200).json(note);
    } catch (error) {
        next(error);
    }
}

// Создать заметку
export async function createNote(req, res, next) {
    try {
        const validation = createNoteSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: 'Ошибка проверки данных',
                errors: validation.error.issues,
            });
        }

        const note = await notesService.createNote(
            req.user.id,
            validation.data
        );

        res.status(201).json({
            message: 'Заметка успешно создана',
            note,
        });
    } catch (error) {
        next(error);
    }
}

// Обновить заметку
export async function updateNote(req, res, next) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Некорректный ID заметки',
            });
        }

        const validation = updateNoteSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                message: 'Ошибка проверки данных',
                errors: validation.error.issues,
            });
        }

        const note = await notesService.updateNote(
            id,
            req.user.id,
            validation.data
        );

        if (!note) {
            return res.status(404).json({
                message: 'Заметка не найдена',
            });
        }

        res.status(200).json({
            message: 'Заметка успешно обновлена',
            note,
        });
    } catch (error) {
        next(error);
    }
}

// Удалить заметку
export async function deleteNote(req, res, next) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                message: 'Некорректный ID заметки',
            });
        }

        const note = await notesService.deleteNote(id, req.user.id);

        if (!note) {
            return res.status(404).json({
                message: 'Заметка не найдена',
            });
        }

        res.status(200).json({
            message: 'Заметка успешно удалена',
        });
    } catch (error) {
        next(error);
    }
}
