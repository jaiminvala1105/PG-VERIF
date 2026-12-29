import React, { useState, useEffect } from 'react';

const PGImage = ({ 
  src, 
  alt = 'PG Room Image', 
  className = '', 
  fallbackSrc = 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
  aspectRatio = 'aspect-[4/3]',
  rounded = 'rounded-2xl',
  ...props 
}) => {
  const [loading, setLoading] = useState(true);
  const [imgSrc, setImgSrc] = useState(src || fallbackSrc);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const targetSrc = src || fallbackSrc;
    setLoading(true);
    setHasError(false);
    setImgSrc(targetSrc);
  }, [src, fallbackSrc]);

  const handleLoad = () => {
    setLoading(false);
  };

  const handleError = () => {
    setLoading(false);
    setHasError(true);
    setImgSrc(fallbackSrc);
  };

  return (
    <div className={`relative overflow-hidden w-full h-full ${aspectRatio} bg-gray-100 dark:bg-gray-800 ${rounded}`}>
      {loading && (
        <div className="absolute inset-0 bg-gray-200 dark:bg-gray-800 animate-pulse flex items-center justify-center z-10">
          <svg className="w-8 h-8 text-gray-300 dark:text-gray-600 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      )}
      <img
        src={imgSrc}
        alt={alt}
        className={`w-full h-full object-cover transition-opacity duration-300 ${loading ? 'opacity-0' : 'opacity-100'} ${className}`}
        onLoad={handleLoad}
        onError={handleError}
        loading="lazy"
        {...props}
      />
    </div>
  );
};

export default PGImage;
