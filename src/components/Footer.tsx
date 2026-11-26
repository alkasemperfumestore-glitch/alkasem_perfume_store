import React from 'react';
import { useAppState } from '../hooks/useAppState';
import { T } from '../utils/helpers';

interface FooterProps {
  onPageChange: (page: string) => void;
}

// تذييل الصفحة: معلومات المتجر والروابط السريعة ووسائل التواصل
const Footer: React.FC<FooterProps> = ({ onPageChange }) => {
  const { state } = useAppState();

  // الصفحات المعروضة في الروابط السريعة
  const pages = ['perfumes', 'oils', 'accessories', 'about', 'stats'];

  return (
    <footer className="bg-gray-800 dark:bg-black text-white pt-16 pb-8">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 border-b border-gray-700 pb-8 mb-8">
          <div className="md:col-span-2">
            <h3 className="text-2xl font-bold mb-4 gold-gradient-text">
              {T('footerAbout', state.lang)}
            </h3>
            <p className="text-gray-300 max-w-md">
              {T('footerDesc', state.lang)}
            </p>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-4">
              {T('quickLinks', state.lang)}
            </h3>
            <ul className="space-y-2">
              {pages.map(page => (
                <li key={page}>
                  <button
                    onClick={() => onPageChange(page)}
                    className="text-gray-300 hover:text-yellow-400"
                  >
                    {T('nav' + page.charAt(0).toUpperCase() + page.slice(1), state.lang)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-4">
              {T('contactUs', state.lang)}
            </h3>
            <ul className="space-y-3 text-gray-300">
              <li className="flex items-center gap-3">
                <i className="fas fa-map-marker-alt w-5 text-center text-yellow-400"></i>
                Damascus, Syria
              </li>
              <li className="flex items-center gap-3">
                <i className="fas fa-phone w-5 text-center text-yellow-400"></i>
                +963 967 306 779
              </li>
              <li className="flex items-center gap-3">
                <i className="fas fa-envelope w-5 text-center text-yellow-400"></i>
                alkasemperfumestore@gmail.com
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center text-center">
          <p className="text-gray-400">
            {T('copyright', state.lang)} {new Date().getFullYear()} | {T('siteTitle', state.lang)}
          </p>
          <div className="mt-4 md:mt-0 flex gap-4">
            <a href="#" className="text-gray-400 hover:text-yellow-400 text-xl">
              <i className="fab fa-facebook-f"></i>
            </a>
            <a href="#" className="text-gray-400 hover:text-yellow-400 text-xl">
              <i className="fab fa-instagram"></i>
            </a>
            <a href="#" className="text-gray-400 hover:text-yellow-400 text-xl">
              <i className="fab fa-tiktok"></i>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;