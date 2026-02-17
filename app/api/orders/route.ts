import { NextResponse } from "next/server";
import { OrderService } from "@/lib/services/OrderService";
import { stat } from "fs";

export async function GET() {
    const orders = await OrderService.getAll()
    return NextResponse.json(orders)
}

export async function POST(req: Request) {
    const body = await req.json()
    const newOrder = await OrderService.create(body)
    return NextResponse.json(newOrder)
}

export async function PATCH(req: Request) {
    const {id, status } = await req.json()
    const updated = await OrderService.updateStatus(Number(id), status)
    return NextResponse.json(updated)
}