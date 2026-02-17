import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { error } from "console";

export async function POST(req: Request) {
    const { login, password } = await req.json()

    const ADMIN_LOGIN = "admin" 
    const ADMIN_PASSWORD = "123123"

    if (login === ADMIN_LOGIN && password === ADMIN_PASSWORD) {
        (await cookies()).set("auth_token", "admin_session", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            maxAge: 60 * 60 * 24,
            path: "/"
        });

        return NextResponse.json({ success: true})
    }

    return NextResponse.json({ error: "invalid credentials" }, { status: 401 })
}