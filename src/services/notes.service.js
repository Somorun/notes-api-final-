
import { prisma } from '../config/prisma.js';

// Получить все заметки пользователя
export async function getAllNotes(userId) {
    return prisma.note.findMany({
        where: { userId },
        include: {
            category: true,
        },
        orderBy: {
            createdAt: 'desc',
        },
    });
}

// Получить одну заметку
export async function getNoteById(noteId, userId) {
    return prisma.note.findFirst({
        where: {
            id: noteId,
            userId,
        },
        include: {
            category: true,
        },
    });
}

// Создать заметку
export async function createNote(userId, data) {
    return prisma.note.create({
        data: {
            title: data.title,
            content: data.content,
            userId,
            categoryId: data.categoryId ?? null,
        },
        include: {
            category: true,
        },
    });
}

// Обновить заметку
export async function updateNote(noteId, userId, data) {
    const note = await getNoteById(noteId, userId);

    if (!note) {
        return null;
    }

    return prisma.note.update({
        where: { id: noteId },
        data: {
            title: data.title,
            content: data.content,
            categoryId: data.categoryId,
        },
        include: {
            category: true,
        },
    });
}

// Удалить заметку
export async function deleteNote(noteId, userId) {
    const note = await getNoteById(noteId, userId);

    if (!note) {
        return null;
    }

    return prisma.note.delete({
        where: { id: noteId },
    });
}
