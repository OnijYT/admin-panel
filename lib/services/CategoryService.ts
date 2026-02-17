import "dotenv/config";
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

// 1. Создаем синглтон для клиента
const globalForPrisma = global as unknown as { prisma?: PrismaClient };

// 2. Логируем для отладки
const DATABASE_URL = process.env.DATABASE_URL;
console.log('DATABASE_URL in service:', DATABASE_URL ? 'loaded' : 'NOT LOADED');

// 3. Создаём Pool и Adapter
const pool = new Pool({ connectionString: DATABASE_URL });
const adapter = new PrismaPg(pool);

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export class CategoryService {
  static async getAll() {
    try {
      // Проверка на случай, если клиент создался, но URL пустой
      return await prisma.category.findMany({
        orderBy: { id: 'asc' },
      });
    } catch (error) {
      console.error("Ошибка в CategoryService.getAll:", error);
      return [];
    }
  }

  static async create(name: string, description?: string) {
    try {
      return await prisma.category.create({
        data: {
          name,
          description: description || '',
        },
      });
    } catch (error) {
      console.error("Ошибка в CategoryService.create:", error);
      throw error;
    }
  }

  static async delete(id: number) {
    try{
      return await prisma.category.delete({
        where: {id: id},
      });
    } catch (e) {
      console.error("Ошибка при удалении", e);
      throw e;
    }
  }
}

