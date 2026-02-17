"use client";

import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, ImageIcon } from "lucide-react"; // Иконки для красоты

interface Category {
  id: number;
  name: string;
}

interface Dish {
  id: number;
  name: string;
  price: number;
  image?: string;
  categoryId: number;
  category: { name: string };
}

export default function DishesPage() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  
  // Состояния для формы
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [selectedCat, setSelectedCat] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null); // Для показа картинки перед загрузкой
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // 1. Загрузка данных (Блюда + Категории)
  const loadData = async () => {
    const [dishesRes, catsRes] = await Promise.all([
      fetch("/api/dishes"),
      fetch("/api/categories")
    ]);
    setDishes(await dishesRes.json());
    setCategories(await catsRes.json());
  };

  useEffect(() => { loadData(); }, []);

  // 2. Обработка выбора файла (показ превью)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);

    if (selectedFile) {
      const objectUrl = URL.createObjectURL(selectedFile);
      setPreview(objectUrl);
    } else {
      setPreview(null);
    }
  };

  // 3. Главная функция добавления
  const addDish = async () => {
    if (!name || !price || !selectedCat) return alert("Заполни все поля!");
    setLoading(true);

    try {
      let imageUrl = "";

      // ЭТАП А: Загружаем файл, если он выбран
      if (file) {
        const formData = new FormData();
        formData.append("file", file);

        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          body: formData, // Файлы отправляем ТОЛЬКО через FormData
        });
        const uploadData = await uploadRes.json();
        imageUrl = uploadData.url;
      }

      // ЭТАП Б: Сохраняем данные блюда в БД
      await fetch("/api/dishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          price: parseFloat(price),
          categoryId: parseInt(selectedCat),
          image: imageUrl, // Путь к картинке из этапа А
        }),
      });

      // Сброс формы
      setName(""); setPrice(""); setSelectedCat(""); setFile(null); setPreview(null);
      await loadData();
    } catch (error) {
      console.error("Ошибка:", error);
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (dish: Dish) => {
    setEditingId(dish.id);
    setName(dish.name);
    setPrice(dish.price.toString());
    setSelectedCat(dish.categoryId.toString());
    setPreview(dish.image || null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveDish = async () => {
    if (!name || !price || !selectedCat) return alert("заполни поля!");
    setLoading(true);

    try {
      let imageUrl = preview

      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
        const uploadData = await uploadRes.json();
        imageUrl = uploadData.url;
      }

      const payload = {
        name,
        price: parseFloat(price),
        categoryId: parseInt(selectedCat),
        image: imageUrl,
      };
      if (editingId) {
        await fetch("/api/dishes", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingId, ...payload }),
        });
      } else {
        await fetch("/api/dishes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      setEditingId(null);
      setName(""); setPrice(""); setSelectedCat(""); setFile(null); setPreview(null);
      loadData();

    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-10 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Управление меню</h1>

      {/* ФОРМА ДОБАВЛЕНИЯ */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-10 bg-white p-6 rounded-xl border shadow-sm items-end">
        <div>
          <label className="text-sm font-medium mb-1 block">Название</label>
          <Input value={name} onChange={e => setName(e.target.value)} placeholder="Напр: Бургер" />
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Цена ($)</label>
          <Input type="number" value={price} onChange={e => setPrice(e.target.value)} placeholder="0.00" />
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Категория</label>
          <select 
            className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            value={selectedCat}
            onChange={e => setSelectedCat(e.target.value)}
          >
            <option value="">Выбрать...</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-medium mb-1 block">Фото</label>
          <div className="flex items-center gap-2">
            <Input type="file" onChange={handleFileChange} accept="image/*" className="cursor-pointer" />
            {preview && <img src={preview} className="w-10 h-10 rounded object-cover border" alt="Превью" />}
          </div>
        </div>

        <Button onClick={editingId ? saveDish : addDish} disabled={loading} className="w-full">
          {loading ? "Загрузка..." : editingId ? "Сохранить" : "Добавить блюдо"}
        </Button>
        {editingId && (
          <Button onClick={() => {
            setEditingId(null);
            setName("");
            setPrice("");
            setSelectedCat("");
            setFile(null);
            setPreview(null);
          }} variant="outline" className="w-full">
            Отмена
          </Button>
        )}
      </div>

      {/* ТАБЛИЦА БЛЮД */}
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-20 text-center">Фото</TableHead>
              <TableHead>Название</TableHead>
              <TableHead>Категория</TableHead>
              <TableHead>Цена</TableHead>
              <TableHead className="text-right w-32">Действие</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dishes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10 text-slate-400">Список блюд пуст</TableCell>
              </TableRow>
            ) : (
              dishes.map((dish) => (
                <TableRow key={dish.id}>
                  <TableCell className="flex justify-center">
                    {dish.image ? (
                      <img src={dish.image} alt={dish.name} className="w-12 h-12 rounded-lg object-cover border shadow-sm" />
                    ) : (
                      <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                        <ImageIcon size={20} />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-semibold text-slate-700">{dish.name}</TableCell>
                  <TableCell>
                    <span className="bg-orange-50 text-orange-700 px-2 py-1 rounded-md text-xs font-medium">
                      {dish.category?.name || "Без категории"}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono">{dish.price.toFixed(2)} $</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button variant="ghost" size="sm" onClick={() => startEdit(dish)} className="text-blue-500 hover:text-blue-700 hover:bg-blue-50">
                        Редакт.
                      </Button>
                      <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={async () => {
                        if(confirm('Удалить блюдо?')) {
                          await fetch(`/api/dishes?id=${dish.id}`, { method: 'DELETE' });
                          loadData();
                        }
                      }}>
                        <Trash2 size={18} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}