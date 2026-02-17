"use client";

import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deflate } from "zlib";

interface Category {
  id: number;
  name: string;
  description: string;
}

export default function CategoriesPage() { 
  const [ categories, setCategories] = useState<Category[]>([]);
  const [ name, setName ] = useState("");
  const [ loading, setLoading ] = useState(false);

  const loadCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      setCategories(data);
    } catch (error) {
      console.error("Ошибка при загрузке категорий:", error);
    }
  };

  const addCategory = async () => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description: "Новая категория" }),
      });

      if ( !res.ok ){
        setName("");
        await loadCategories();
      }
    } catch (e) {
      console.error( "Ошибка при добавлении:", e );
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id: number) => {
    if (!confirm("Вы уверины?")) return;

    const res = await fetch(`/api/categories?id=${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      loadCategories();
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  return (
    <div className="p-10 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">категории блюд</h1>
      
      <div className="flex gap-2 mb-10 bg-white p-4 rounded-lg shadow-sm border">
        <input 
        placeholder="Название категории..." 
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && addCategory()}
        />
        <Button onClick={addCategory} disabled={loading}>
          {loading ? "..." : "Добавить"}
        </Button>
      </div>

      <div className="rounded-md border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[100px]">ID</TableHead>
              <TableHead>Название</TableHead>
              <TableHead>Описание</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-6 text-gray-500">
                  База данных пуста. Добавьте что-нибудь!
                </TableCell>
              </TableRow>
            ) : (
              categories.map((cat) => (
                <TableRow key={cat.id}>
                  <TableCell>
                    <Button
                    size="sm"
                    onClick={() => deleteCategory(cat.id)}
                    >
                      Удалить
                    </Button>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{cat.id}</TableCell>
                  <TableCell className="font-medium">{cat.name}</TableCell>
                  <TableCell>{cat.description}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}