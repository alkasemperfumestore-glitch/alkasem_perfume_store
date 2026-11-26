import React, { createContext, useContext, useState, useEffect } from 'react';
import { products } from '../data/products';

// عنصر في سلة التسوق: معرف المنتج وكميته
export interface CartItem {
  id: number;
  quantity: number;
}

export interface Review {
  author: string;
  rating: number;
  comment: string;
}

// الحالة العامة للتطبيق: اللغة والعملة والسمة والصفحة والفلاتر والسلة والمفضلة والتقييمات
export interface AppState {
  lang: 'ar' | 'en';
  currency: 'syp' | 'usd';
  theme: 'light' | 'dark';
  currentPage: string;
  activeFilters: string[];
  sortBy: string;
  cart: CartItem[];
  favorites: number[];
  reviews: Record<number, Review[]>;
  exchangeRate: number;
  productDetailId: number | null;
  maxPriceFilter: number;
}

interface AppContextValue {
  state: AppState;
  updateState: (updates: Partial<AppState>) => void;
  saveCart: (cart: CartItem[]) => void;
  saveFavorites: (favorites: number[]) => void;
  saveReviews: (reviews: Record<number, Review[]>) => void;
  applyTheme: (theme: 'light' | 'dark') => void;
  changeLanguage: (lang: 'ar' | 'en') => void;
  maxProductPrice: number;
}

const AppContext = createContext<AppContextValue | null>(null);

// أعلى سعر بين المنتجات، ويُستخدم كحد أقصى لفلتر السعر
export const maxProductPrice = Math.ceil(Math.max(...products.map(p => p.price_usd)));

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>({
    lang: 'ar',
    currency: 'syp',
    theme: (localStorage.getItem('theme') as 'light' | 'dark') || 'light',
    currentPage: 'perfumes',
    activeFilters: [],
    sortBy: 'bestselling',
    cart: JSON.parse(localStorage.getItem('cart') || '[]'),
    favorites: JSON.parse(localStorage.getItem('favorites') || '[]'),
    reviews: JSON.parse(localStorage.getItem('reviews') || '{}'),
    exchangeRate: 13000,
    productDetailId: null,
    maxPriceFilter: maxProductPrice,
  });

  // تحديث جزئي للحالة دون استبدال باقي القيم
  const updateState = (updates: Partial<AppState>) => {
    setState(prev => ({ ...prev, ...updates }));
  };

  // حفظ السلة في التخزين المحلي للمتصفح ثم تحديث الحالة
  const saveCart = (cart: CartItem[]) => {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateState({ cart });
  };

  // حفظ المفضلة في التخزين المحلي ثم تحديث الحالة
  const saveFavorites = (favorites: number[]) => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateState({ favorites });
  };

  // حفظ التقييمات في التخزين المحلي ثم تحديث الحالة
  const saveReviews = (reviews: Record<number, Review[]>) => {
    localStorage.setItem('reviews', JSON.stringify(reviews));
    updateState({ reviews });
  };

  // تطبيق السمة الفاتحة أو الداكنة على الصفحة وحفظها
  const applyTheme = (theme: 'light' | 'dark') => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
    updateState({ theme });
  };

  // تغيير اللغة مع ضبط اتجاه الصفحة (من اليمين لليسار للعربية)
  const changeLanguage = (lang: 'ar' | 'en') => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    updateState({ lang });
  };

  // تطبيق السمة المحفوظة عند فتح التطبيق لأول مرة
  useEffect(() => {
    applyTheme(state.theme);
  }, []);

  return (
    <AppContext.Provider value={{ state, updateState, saveCart, saveFavorites, saveReviews, applyTheme, changeLanguage, maxProductPrice }}>
      {children}
    </AppContext.Provider>
  );
};

// للوصول إلى حالة التطبيق من أي مكون، ويُرمى خطأ إذا استُخدم خارج المزوّد
export const useAppState = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppState must be used within AppProvider');
  return ctx;
};
