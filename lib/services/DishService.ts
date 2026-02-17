import { prisma } from "./CategoryService";

export class DishService {
    static async getAll() {
        return await prisma.dish.findMany({
            include: {
                category: true
            },
        });
    }

    static async create(data: { name: string; price: number, categoryId: number; description?: string }) {
        return await prisma.dish.create({
            data: {
                name: data.name,
                price: data.price,
                categoryId: data.categoryId,
                description: data.description || '',
            },
        });
    }

    static async delete(id: number) {
        return await prisma.dish.delete({
            where: { id },
        });
    }

    static async update(id: number, data: {name?: string; price?: number; categoryId?: number; image?: string;}) {
        try {
            const updateData: any = {};
            if (data.name) updateData.name = data.name;
            if (data.price) updateData.price = data.price;
            if (data.image !== undefined) updateData.image = data.image;
            if (data.categoryId) {
                updateData.category = {
                    connect: { id: data.categoryId }
                };
            }

            return await prisma.dish.update({
                where: { id: id },
                data: updateData,
                include: { category: true }
            });
        } catch (error) {
            console.error("Ошибка при обновлении блюда", error);
            throw error;
        }
    }
}