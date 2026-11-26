import React, { useState } from 'react';
import { useAppState, AppProvider } from './hooks/useAppState';
import { products } from './data/products';
import { scrollToTop } from './utils/helpers';
import Header from './components/Header';
import MobileMenu from './components/MobileMenu';
import ProductSlider from './components/ProductSlider';
import HeroSection from './components/HeroSection';
import ProductControls from './components/ProductControls';
import ProductGrid from './components/ProductGrid';
import Footer from './components/Footer';
import WhatsAppFloat from './components/WhatsAppFloat';
import ProductModal from './components/ProductModal';
import CartModal from './components/CartModal';
import FavoritesModal from './components/FavoritesModal';
import AboutPage from './pages/AboutPage';
import StatsPage from './pages/StatsPage';

// المكوّن الرئيسي: يدير الصفحة الحالية والنوافذ المنبثقة ويعرض المحتوى المناسب
function AppContent() {
  const { state, updateState, saveFavorites, maxProductPrice } = useAppState();
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);
  const [showFavoritesModal, setShowFavoritesModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);

  // الصفحات التي تعرض قائمة منتجات مع فلترة وترتيب
  const productPages = ['perfumes', 'oils', 'accessories', 'other'];

  // تغيير الصفحة وإعادة ضبط الفلاتر وحد السعر والتمرير لأعلى الصفحة
  const handlePageChange = (page: string) => {
    updateState({ 
      currentPage: page, 
      activeFilters: [], 
      maxPriceFilter: maxProductPrice 
    });
    scrollToTop();
    setShowMobileMenu(false);
  };

  // إضافة المنتج إلى المفضلة أو إزالته إذا كان موجوداً
  const handleToggleFavorite = (productId: number) => {
    const newFavorites = [...state.favorites];
    const index = newFavorites.indexOf(productId);
    
    if (index > -1) {
      newFavorites.splice(index, 1);
    } else {
      newFavorites.push(productId);
    }
    
    saveFavorites(newFavorites);
  };

  // فتح نافذة تفاصيل المنتج المختار
  const handleProductDetail = (productId: number) => {
    updateState({ productDetailId: productId });
    setShowProductModal(true);
    setShowFavoritesModal(false);
  };

  const handlePriceChange = (price: number) => {
    updateState({ maxPriceFilter: price });
  };

  const handleSortChange = (sort: string) => {
    updateState({ sortBy: sort });
  };

  // "all" يمسح كل الفلاتر، وغير ذلك يضيف الفلتر أو يزيله
  const handleFilterChange = (filter: string) => {
    if (filter === 'all') {
      updateState({ activeFilters: [] });
    } else {
      const newFilters = [...state.activeFilters];
      const index = newFilters.indexOf(filter);
      
      if (index > -1) {
        newFilters.splice(index, 1);
      } else {
        newFilters.push(filter);
      }
      
      updateState({ activeFilters: newFilters });
    }
  };

  // يعرض الصفحة الحالية: منتجات أو معلومات عن العطور أو إحصائيات
  const renderMainContent = () => {
    if (productPages.includes(state.currentPage)) {
      // المنتجات الخاصة بالتصنيف الحالي فقط
      const pageProducts = products.filter(p => p.category === state.currentPage);
      // الفلاتر تظهر للعطور والزيوت فقط
      const showFilters = state.currentPage === 'perfumes' || state.currentPage === 'oils';

      return (
        <div className="container mx-auto px-4 py-8">
          <ProductSlider products={pageProducts} onProductDetail={handleProductDetail} />
          
          {state.currentPage === 'perfumes' && <HeroSection />}
          
          <div id="products-section">
            <ProductControls
              showFilters={showFilters}
              maxPrice={maxProductPrice}
              onPriceChange={handlePriceChange}
              onSortChange={handleSortChange}
              onFilterChange={handleFilterChange}
            />
            
            <ProductGrid
              products={pageProducts}
              onProductDetail={handleProductDetail}
              onToggleFavorite={handleToggleFavorite}
            />
          </div>
        </div>
      );
    } else if (state.currentPage === 'about') {
      return (
        <div className="container mx-auto px-4 py-8">
          <AboutPage />
        </div>
      );
    } else if (state.currentPage === 'stats') {
      return (
        <div className="container mx-auto px-4 py-8">
          <StatsPage />
        </div>
      );
    }
  };

  return (
    <div className="bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 transition-colors duration-500">
      <div className="sticky top-0 z-40">
        <Header
          onPageChange={handlePageChange}
          onToggleCart={() => setShowCartModal(true)}
          onToggleFavorites={() => setShowFavoritesModal(true)}
          onToggleMobileMenu={() => setShowMobileMenu(!showMobileMenu)}
        />

        <MobileMenu
          isVisible={showMobileMenu}
          onPageChange={handlePageChange}
          onClose={() => setShowMobileMenu(false)}
        />
      </div>

      <main>
        {renderMainContent()}
      </main>

      <Footer onPageChange={handlePageChange} />
      
      <WhatsAppFloat />

      {/* طبقة داكنة خلف النوافذ، عند النقر عليها تُغلق كل النوافذ */}
      {(showCartModal || showFavoritesModal || showProductModal) && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-70 z-40"
          onClick={() => {
            setShowCartModal(false);
            setShowFavoritesModal(false);
            setShowProductModal(false);
            updateState({ productDetailId: null });
          }}
        />
      )}

      {/* النوافذ المنبثقة: السلة والمفضلة وتفاصيل المنتج */}
      <CartModal
        isVisible={showCartModal}
        onClose={() => setShowCartModal(false)}
      />
      
      <FavoritesModal
        isVisible={showFavoritesModal}
        onClose={() => setShowFavoritesModal(false)}
        onProductDetail={handleProductDetail}
        onToggleFavorite={handleToggleFavorite}
      />
      
      <ProductModal
        isVisible={showProductModal}
        onClose={() => {
          setShowProductModal(false);
          updateState({ productDetailId: null });
        }}
        onToggleFavorite={handleToggleFavorite}
      />
    </div>
  );
}

// يوفر حالة التطبيق لكل المكونات الداخلية
export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}