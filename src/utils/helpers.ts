import { translations } from '../data/translations';

// تنسيق السعر بالليرة السورية أو الدولار حسب الاختيار
export const formatCurrency = (price: number, currency: 'syp' | 'usd', exchangeRate: number) => {
  return currency === 'syp' 
    ? `${Math.round(price * exchangeRate).toLocaleString('ar-SY')} ل.س` 
    : `$${price.toFixed(2)}`;
};

// الترجمة: يعيد النص حسب اللغة، ويعيد المفتاح نفسه إذا لم توجد ترجمة
export const T = (key: string, lang: 'ar' | 'en') => {
  return translations[lang][key] || key;
};

// التمرير إلى أعلى الصفحة بشكل سلس
export const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// التمرير إلى عنصر محدد بمعرّفه إن وُجد
export const scrollToElement = (elementId: string) => {
  const element = document.getElementById(elementId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
};