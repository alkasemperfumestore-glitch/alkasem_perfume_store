import React from 'react';
import { useAppState } from '../hooks/useAppState';
import { T, scrollToElement } from '../utils/helpers';

// القسم الترحيبي في صفحة العطور مع زر ينتقل إلى قائمة المنتجات
const HeroSection: React.FC = () => {
  const { state } = useAppState();

  return (
    <section 
      className="hero-section text-center py-20 md:py-32 rounded-lg bg-gray-900 text-white my-12"
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url('src/Gemini_Generated_Image_7b0maj7b0maj7b0m.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      <h2 className="text-4xl md:text-6xl font-bold gold-gradient-text animate-slide-up">
        {T('heroTitle', state.lang)}
      </h2>
      <p 
        className="mt-4 text-lg md:text-xl text-gray-300 animate-slide-up" 
        style={{ animationDelay: '0.2s' }}
      >
        {T('heroSubtitle', state.lang)}
      </p>
      <button 
        onClick={() => scrollToElement('products-section')}
        className="mt-8 btn-gold text-lg font-bold py-3 px-8 rounded-full animate-slide-up"
        style={{ animationDelay: '0.4s' }}
      >
        {T('heroButton', state.lang)}
      </button>
    </section>
  );
};

export default HeroSection;