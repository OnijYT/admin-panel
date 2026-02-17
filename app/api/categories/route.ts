import { NextResponse } from "next/server";
import { CategoryService } from "@/lib/services/CategoryService";
import { error } from "console";

// Получение списка (GET)
export async function GET() {
  const categories = await CategoryService.getAll();
  return NextResponse.json(categories);
}

// Создание новой (POST)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const newCategory = await CategoryService.create(body.name, body.description);
    return NextResponse.json(newCategory);
  } catch (error) {
    return NextResponse.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
    try {
      const { searchParams } = new URL(req.url);
      const id = searchParams.get("id");

      if(!id) return NextResponse.json({ error: "ID не указан"}, { status: 409 });
      
      await CategoryService.delete(Number(id));
      return NextResponse.json({ message: "Удалено" })
    } catch (error) {
      return NextResponse.json({ error: "ошибка при удалении"}, {status: 500});
    }
  }

