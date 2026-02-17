"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
    const [login, setLogin] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const router = useRouter()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()

        const res = await fetch("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ login, password }),
        });

        if (res.ok) {
            router.push("/dishes")
            router.refresh()
        } else {
            setError("Неверный логин или пароль")
        }
    };

    return (
        <div className="h-screen w-full flex items-center justify-center bg-slate-100">
            <form onSubmit={handleLogin} className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-sm border border-slate-200">
        <h1 className="text-2xl font-black mb-6 text-center text-slate-900">ADMIN LOGIN</h1>
        
        {error && <p className="text-red-500 text-sm mb-4 text-center font-medium">{error}</p>}
        
        <div className="space-y-4">
          <Input 
            placeholder="Логин" 
            value={login} 
            onChange={(e) => setLogin(e.target.value)} 
          />
          <Input 
            type="password" 
            placeholder="Пароль" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
          />
          <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 h-12 rounded-xl font-bold">
            Войти в систему
          </Button>
        </div>
      </form>
    </div>
    )
}