import { NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";
import { error } from "console";

export async function POST(req: Request) {
    try {
        const fromData = await req.formData();
        const file = fromData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "Файл не найден"}, { status: 400 })
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const filename = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;

        const publicPath = path.join(process.cwd(), "public/uploads", filename);

        await writeFile(publicPath, buffer);

        return NextResponse.json({ url: `/uploads/${filename}` });
    } catch (error) {
        console.error("Ошибка загрузки: ", error);
        return NextResponse.json({ error: "Ошибка при сохранении файла" }, { status: 500 });
    }
}