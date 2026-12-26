import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import { EngineeringAtlasView } from '@/components/EngineeringAtlasView';
import {
  getCachedBrandInfo,
  getCachedExpertiseAreas,
  getCachedPublishedProjects,
  getCachedSeoConfig,
  getCachedTechnologies,
} from '@/cms/cache/requestCache';
import { SITE_CONFIG, getBreadcrumbJsonLd } from '@/lib/seoData';
import { ensureIdentityInTitle } from '@/lib/identity';

export async function generateMetadata(): Promise<Metadata> {
  const seoConfig = await getCachedSeoConfig();

  const title = ensureIdentityInTitle('Engineering Atlas & Knowledge Architecture');
  const description =
    'Philopater Nabil (PHILOZZ) — a living map of the technologies, systems, capabilities, disciplines, and architectural topologies behind his backend-focused Full-Stack engineering work.';
  const ogImage = seoConfig.defaultOgImage || '/images/philozz-og-1200x630.jpg';

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: '/skills',
    },
    openGraph: {
      type: 'website',
      locale: seoConfig.locale || SITE_CONFIG.locale,
      url: `${SITE_CONFIG.url}/skills`,
      siteName: SITE_CONFIG.name,
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: seoConfig.twitterCard || 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}

function AtlasLoadingFallback() {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--color-obsidian)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--color-gold-light)',
        fontFamily: 'var(--font-mono)',
        fontSize: '0.875rem',
      }}
    >
      INITIALIZING ENGINEERING ATLAS...
    </div>
  );
}

export default async function SkillsAtlasPage() {
  // Fetch authoritative CMS data strictly in parallel
  const [technologies, disciplines, publishedProjects, brand] = await Promise.all([
    getCachedTechnologies(),
    getCachedExpertiseAreas(),
    getCachedPublishedProjects(),
    getCachedBrandInfo(),
  ]);

  // JSON-LD structured data for indexability
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: 'Home', url: SITE_CONFIG.url },
    { name: 'Engineering Atlas', url: `${SITE_CONFIG.url}/skills` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <Suspense fallback={<AtlasLoadingFallback />}>
        <EngineeringAtlasView
          technologies={technologies}
          disciplines={disciplines}
          projects={publishedProjects}
          brandName={brand?.name || 'PHILOZZ'}
          developerName={brand?.developerName || 'Philopater Nabil'}
        />
      </Suspense>
    </>
  );
}
