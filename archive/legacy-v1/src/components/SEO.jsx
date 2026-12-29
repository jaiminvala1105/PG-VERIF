import React from 'react';
import { Helmet } from 'react-helmet-async';

export default function SEO({ title, description, type = 'website', path = '' }) {
  const siteName = 'PG-VERIF';
  const fullTitle = title ? `${title} | ${siteName}` : `${siteName} | Verified PG Accommodation Platform`;
  const defaultDescription = 'Find the best verified paying guest (PG) accommodations, hostels, and flatmates with PG-VERIF. Start your search for your ideal home today.';
  const currentUrl = `https://pg-verif.web.app${path}`;

  return (
    <Helmet>
      {/* Standard metadata tags */}
      <title>{fullTitle}</title>
      <meta name='description' content={description || defaultDescription} />

      {/* Open Graph tags for social sharing */}
      <meta property='og:type' content={type} />
      <meta property='og:title' content={fullTitle} />
      <meta property='og:description' content={description || defaultDescription} />
      <meta property='og:url' content={currentUrl} />
      <meta property='og:site_name' content={siteName} />

      {/* Twitter Card tags */}
      <meta name='twitter:card' content='summary_large_image' />
      <meta name='twitter:title' content={fullTitle} />
      <meta name='twitter:description' content={description || defaultDescription} />
      
      {/* Canonical Link */}
      <link rel="canonical" href={currentUrl} />
    </Helmet>
  );
}
