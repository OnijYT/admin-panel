import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import React from "react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Food Admin",
  description: "Панель управление меню",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className={inter.className}>
        <div className="flex min-h-screen bg-slate-50">
          <aside className="w-64 bg-white border-r shadow-sm p-6 flex flex-col gap-8">
            <div className="text-xl font-bold text-orange-600">FoodAdmin 🍔</div>

            <nav className="flex flex-col gap-2">
              <Link
                href="/categories"
                className="p-3 rounded-lg hover:bg-orange-50 hover:text-orange-600 transition-colors font-medium"
              >
                📁 Категории
              </Link>
              <Link
                href="/dishes"
                className="p-3 rounded-lg hover:bg-orange-50 hover:text-orange-600 transition-colors font-medium"
              >
                🍽️ Блюда
              </Link>
            </nav>
          </aside>

          <main className="flex-1 overflow-y-auto">
            {children}
          </main>

        </div>
      </body>
    </html>
  );
}