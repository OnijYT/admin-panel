"use client";

import { useEffect, useState } from "react";

// 1. Описываем структуру данных (Интерфейсы)
interface Category {
  id: number;
  name: string;
}

interface Dish {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  categoryId: number;
  category: { name: string };
}

// Расширяем блюдо свойством "количество" для корзины
interface CartItem extends Dish {
  quantity: number;
}

export default function Home() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  // 2. ЗАГРУЗКА ДАННЫХ ПРИ СТАРТЕ
  useEffect(() => {
    const loadData = async () => {
      try {
        const [dishesRes, catsRes] = await Promise.all([
          fetch("/api/dishes"),
          fetch("/api/categories")
        ]);
        setDishes(await dishesRes.json());
        setCategories(await catsRes.json());
        
        // Достаем корзину из памяти браузера (LocalStorage)
        const savedCart = localStorage.getItem("my_cart");
        if (savedCart) {
          setCart(JSON.parse(savedCart));
        }
      } catch (e) {
        console.error("Ошибка загрузки данных", e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // 3. СОХРАНЕНИЕ КОРЗИНЫ ПРИ КАЖДОМ ИЗМЕНЕНИИ
  useEffect(() => {
    if (!loading) { // Чтобы не перезаписать пустой массив при первой загрузке
      localStorage.setItem("my_cart", JSON.stringify(cart));
    }
  }, [cart, loading]);

  // 4. ЛОГИКА ДОБАВЛЕНИЯ В КОРЗИНУ
  const addToCart = (dish: Dish) => {
    setCart((prev) => {
      const exists = prev.find((item) => item.id === dish.id);
      if (exists) {
        return prev.map((item) =>
          item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...dish, quantity: 1 }];
    });
  };

  // Удаление из корзины (или уменьшение кол-ва)
  const removeFromCart = (id: number) => {
    setCart((prev) => 
      prev.reduce((acc, item) => {
        if (item.id === id) {
          if (item.quantity > 1) acc.push({ ...item, quantity: item.quantity - 1 });
          // Если кол-во 1, просто не пушим в новый массив (удаляем)
        } else {
          acc.push(item);
        }
        return acc;
      }, [] as CartItem[])
    );
  };

  // 5. ФИЛЬТРАЦИЯ
  const filteredDishes = activeCategory === "all" 
    ? dishes 
    : dishes.filter(d => d.categoryId === parseInt(activeCategory));

  // Считаем общие показатели
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="bg-slate-50 min-h-screen pb-40"> {/* pb-40 чтобы корзина не закрывала контент */}
      
      {/* ШАПКА И ФИЛЬТРЫ */}
      <header className="bg-white border-b border-slate-200 pt-12 pb-8 px-6 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-4xl font-black text-slate-900 mb-6">
            FOOD<span className="text-orange-500">LAB</span>
          </h1>
          
          <div className="flex flex-wrap justify-center gap-2">
            <button
              onClick={() => setActiveCategory("all")}
              className={`px-5 py-2 rounded-2xl text-sm font-bold transition-all ${
                activeCategory === "all" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
              }`}
            >
              Все меню
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id.toString())}
                className={`px-5 py-2 rounded-2xl text-sm font-bold transition-all ${
                  activeCategory === cat.id.toString() ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* СПИСОК БЛЮД */}
      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-20 font-medium text-slate-400">Готовим меню...</div>
        ) : filteredDishes.map(dish => (
          <div key={dish.id} className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden hover:shadow-xl transition-all group">
            <div className="h-48 overflow-hidden relative">
              <img src={dish.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={dish.name} />
              <div className="absolute top-4 left-4 bg-white/80 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter">
                {dish.category.name}
              </div>
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-lg text-slate-800">{dish.name}</h3>
                <span className="font-black text-slate-900">${dish.price}</span>
              </div>
              <p className="text-slate-500 text-xs mb-6 line-clamp-2">{dish.description}</p>
              <button 
                onClick={() => addToCart(dish)}
                className="w-full bg-slate-100 text-slate-900 py-3 rounded-2xl font-bold hover:bg-orange-500 hover:text-white transition-all active:scale-95"
              >
                Добавить +
              </button>
            </div>
          </div>
        ))}
      </main>

      {/* ПЛАВАЮЩАЯ КОРЗИНА */}
      {cart.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-lg z-50">
          <div className="bg-slate-900/95 backdrop-blur-xl text-white p-6 rounded-[2.5rem] shadow-2xl border border-white/10">
            <div className="flex justify-between items-end mb-4">
              <div>
                <p className="text-slate-400 text-[10px] font-bold uppercase mb-1">Ваш заказ</p>
                <p className="text-3xl font-black text-orange-400 tracking-tighter">${totalPrice.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-slate-400 text-[10px] font-bold mb-1">{totalItems} поз.</p>
                <button 
                  onClick={() => {
                    alert("Заказ принят!");
                    setCart([]);
                  }}
                  className="bg-white text-slate-900 px-6 py-2 rounded-full font-bold text-sm hover:bg-orange-500 hover:text-white transition-colors"
                >
                  Оформить
                </button>
              </div>
            </div>
            
            {/* Краткий список товаров */}
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {cart.map(item => (
                <div key={item.id} className="flex-shrink-0 bg-white/5 border border-white/10 px-3 py-1 rounded-full flex items-center gap-2">
                  <span className="text-[10px] font-bold">{item.name} <span className="text-orange-400">x{item.quantity}</span></span>
                  <button onClick={() => removeFromCart(item.id)} className="text-white/40 hover:text-red-400 text-xs">×</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}