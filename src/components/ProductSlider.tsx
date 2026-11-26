import React, { useEffect, useRef } from 'react';
import { Product } from '../data/products';
import { useAppState } from '../hooks/useAppState';
import { T } from '../utils/helpers';

interface ProductSliderProps {
  products: Product[];
  onProductDetail: (id: number) => void;
}

// شريط عروض لأكثر خمسة منتجات مبيعاً مع تبديل تلقائي كل 5 ثوانٍ
const ProductSlider: React.FC<ProductSliderProps> = ({ products, onProductDetail }) => {
  const { state } = useAppState();
  const sliderRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const currentSlideRef = useRef(0);

  // أكثر خمسة منتجات مبيعاً في التصنيف الحالي
  const bestSellers = [...products].sort((a, b) => b.reviews - a.reviews).slice(0, 5);

  const showSlide = (index: number) => {
    if (!sliderRef.current) return;
    const offset = index * 100;
    sliderRef.current.style.transform = document.documentElement.dir === 'rtl' 
      ? `translateX(${offset}%)` 
      : `translateX(-${offset}%)`;
    
    // تحديث حالة النقاط الدليلية
    const dots = document.querySelectorAll('.slider-dot');
    dots.forEach((dot, i) => {
      dot.classList.toggle('bg-white', i === index);
      dot.classList.toggle('bg-white/50', i !== index);
    });
    
    currentSlideRef.current = index;
  };

  // الانتقال للشريحة التالية، والعودة للأولى بعد الأخيرة
  const nextSlide = () => {
    const nextIndex = (currentSlideRef.current + 1) % bestSellers.length;
    showSlide(nextIndex);
  };

  // الانتقال للشريحة السابقة
  const prevSlide = () => {
    const prevIndex = (currentSlideRef.current - 1 + bestSellers.length) % bestSellers.length;
    showSlide(prevIndex);
  };

  // التبديل التلقائي، ويتوقف عند إزالة الشريط أو تغيّر عدد المنتجات
  useEffect(() => {
    if (bestSellers.length < 2) return;
    intervalRef.current = setInterval(nextSlide, 5000);
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [bestSellers.length]);

  // لا يُعرض الشريط إذا كان هناك أقل من منتجين
  if (bestSellers.length < 2) return null;

  return (
    <section className="slider-container relative w-full max-w-7xl mx-auto overflow-hidden rounded-lg shadow-2xl mb-12">
      <div 
        ref={sliderRef}
        className="slider-wrapper flex transition-transform duration-700 ease-in-out"
      >
        {bestSellers.map(product => (
          <div key={product.id} className="slide flex-shrink-0 w-full relative">
            <img 
              src={product.image} 
              alt={product[`name_${state.lang}`]} 
              className="w-full h-48 sm:h-64 md:h-96 object-cover"
              onError={(e) => {
                e.currentTarget.src = 'https://placehold.co/1200x500/111827/D4AF37?text=Image+Error';
              }}
            />
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white p-4 sm:p-8">
              <div className="text-center animate-slide-up">
                {product.badge && (
                  <span className={`py-1 px-3 rounded-full text-xs sm:text-sm font-bold mb-3 sm:mb-4 inline-block ${
                    product.badge === 'bestselling' || product.badge === 'trending' 
                      ? 'bg-red-500' 
                      : 'bg-blue-500'
                  }`}>
                    {T('badge' + product.badge.charAt(0).toUpperCase() + product.badge.slice(1), state.lang)}
                  </span>
                )}
                <h2 className="text-2xl sm:text-3xl md:text-5xl font-bold">
                  {product[`name_${state.lang}`]}
                </h2>
                <p className="text-base sm:text-xl mt-2">
                  {product[`designer_${state.lang}`]}
                </p>
                <button 
                  onClick={() => onProductDetail(product.id)}
                  className="mt-4 sm:mt-6 btn-gold text-sm sm:text-base py-2 px-5 sm:px-6 rounded-full"
                >
                  {T('viewProduct', state.lang)}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button 
        onClick={prevSlide}
        className={`slider-nav prev absolute top-1/2 ${
          state.lang === 'ar' ? 'right-4' : 'left-4'
        } transform -translate-y-1/2 z-10`}
      >
        <i className={`fas fa-chevron-${state.lang === 'ar' ? 'right' : 'left'}`}></i>
      </button>

      <button 
        onClick={nextSlide}
        className={`slider-nav next absolute top-1/2 ${
          state.lang === 'ar' ? 'left-4' : 'right-4'
        } transform -translate-y-1/2 z-10`}
      >
        <i className={`fas fa-chevron-${state.lang === 'ar' ? 'left' : 'right'}`}></i>
      </button>

      <div className="slider-dots absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-10">
        {bestSellers.map((_, index) => (
          <span
            key={index}
            className={`slider-dot w-3 h-3 rounded-full cursor-pointer ${
              index === 0 ? 'bg-white' : 'bg-white/50'
            }`}
            onClick={() => showSlide(index)}
          />
        ))}
      </div>
    </section>
  );
};

export default ProductSlider;