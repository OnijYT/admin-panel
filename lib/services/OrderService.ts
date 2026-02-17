import { prisma } from "./CategoryService";

export class OrderService {
    static async create(data: { customerName: string; phone: string; items: string; totalPrice: number }) {
        return await prisma.order.create({ 
            data: {
                customerName: data.customerName,
                phone: data.phone,
                items: data.items,
                totalPrice: data.totalPrice,
            }
        });            
    }

    static async getAll() {
        return await prisma.order.findMany({
            orderBy: { createdAt: 'desc' }
        });
    }

    static async updateStatus(id: number, status: string) { 
        return await prisma.order.update({
            where: { id },
            data: { status }
        });
    }
}