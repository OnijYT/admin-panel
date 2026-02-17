import { NextResponse } from "next/server";
import { DishService } from "@/lib/services/DishService";

export async function GET() {
  const dishes = await DishService.getAll();
  return NextResponse.json(dishes);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    // Нам прилетают данные: { name, price, categoryId }
    const newDish = await DishService.create(body);
    return NextResponse.json(newDish);
  } catch (error) {
    return NextResponse.json({ error: "Ошибка при создании блюда" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "No ID" }, { status: 400 });
  
  await DishService.delete(Number(id));
  return NextResponse.json({ success: true });
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updateData } = body;

    if (!id) return NextResponse.json({ error: "ID не указан" }, { status: 400 });

    const updatedDish = await DishService.update(id, updateData);
    return NextResponse.json(updatedDish);
  } catch (error) {
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}