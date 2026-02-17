import { NextResponse, NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    const token = request.cookies.get('auth_token')

    const isAdminPage = request.nextUrl.pathname.startsWith('/dishes') || 
                        request.nextUrl.pathname.startsWith('/categories')

    if (isAdminPage && !token) {
        return NextResponse.redirect(new URL('/login', request.url))
    }

    return NextResponse.next()
}

export const config = {
    matcher: ['/dishes/:path*', '/categories/:path*']
}