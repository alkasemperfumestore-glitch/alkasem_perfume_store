import React from 'react';
import { useAppState } from '../hooks/useAppState';
import { T } from '../utils/helpers';

// صفحة معلومات عن العطور: مقالات تعليمية قصيرة
const AboutPage: React.FC = () => {
  const { state } = useAppState();

  return (
    <section className="bg-white dark:bg-gray-800 p-6 md:p-10 rounded-lg shadow-lg animate-slide-up max-w-4xl mx-auto">
      <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center gold-gradient-text">
        {T('aboutTitle', state.lang)}
      </h2>

      <article className="mb-10 pb-6 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-2xl font-semibold mb-3">
          {T('aboutArticle1Title', state.lang)}
        </h3>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
          {T('aboutArticle1Content', state.lang)}
        </p>
      </article>

      <article>
        <h3 className="text-2xl font-semibold mb-3">
          {T('aboutArticle2Title', state.lang)}
        </h3>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
          {T('aboutArticle2Content', state.lang)}
        </p>
      </article>
    </section>
  );
};

export default AboutPage;