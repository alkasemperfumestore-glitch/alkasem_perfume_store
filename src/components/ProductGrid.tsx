import React from 'react';
import { Product } from '../data/products';
import ProductCard from './ProductCard';
import { useAppState } from '../hooks/useAppState';

interface ProductGridProps {
  products: Product[];
  onProductDetail: (id: number) => void;
  onToggleFavorite: (id: number) => void;
}

// شبكة المنتجات: تطبّق الفلاتر والسعر والترتيب ثم تعرض البطاقات
const ProductGrid: React.FC<ProductGridProps> = ({ products, onProductDetail, onToggleFavorite }) => {
  const { state } = useAppState();

  // فلتر الوسوم: المنتج يجب أن يحمل كل الوسوم المختارة، وفلتر السعر يستبعد الأغلى
  const filteredProducts = products
    .filter(p => state.activeFilters.length === 0 || state.activeFilters.every(filter => p.tags.includes(filter)))
    .filter(p => p.price_usd <= state.maxPriceFilter);

  // ترتيب المنتجات حسب الخيار المختار
  const sortedProducts = [...filteredProducts];
  switch(state.sortBy) {
    case 'bestselling':
      sortedProducts.sort((a, b) => b.reviews - a.reviews);
      break;
    case 'priceAsc':
      sortedProducts.sort((a, b) => a.price_usd - b.price_usd);
      break;
    case 'priceDesc':
      sortedProducts.sort((a, b) => b.price_usd - a.price_usd);
      break;
    case 'ratingDesc':
      sortedProducts.sort((a, b) => {
        const ratingA = (state.reviews[a.id] || []).reduce((sum, r) => sum + r.rating, 0) / (state.reviews[a.id]?.length || 1);
        const ratingB = (state.reviews[b.id] || []).reduce((sum, r) => sum + r.rating, 0) / (state.reviews[b.id]?.length || 1);
        return ratingB - ratingA;
      });
      break;
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-8 fade-in">
      {sortedProducts.map(product => (
        <ProductCard
          key={product.id}
          product={product}
          onProductDetail={onProductDetail}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
};

export default ProductGrid;