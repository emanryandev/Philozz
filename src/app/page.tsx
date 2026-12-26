import React from 'react';
import type { Metadata } from 'next';
import {
  getCachedBrandInfo,
  getCachedExpertiseAreas,
  getCachedHomepageConfig,
  getCachedOrbitSlots,
  getCachedPublishedProjects,
  getCachedSeoConfig,
  getCachedTechnologies,
} from '@/cms/cache/requestCache';
import { SITE_CONFIG, getProfilePageJsonLd } from '@/lib/seoData';
import {
  PERSON_IDENTITY,
  ensureIdentityInTitle,
  getIdentityDescription,
} from '@/lib/identity';
import { HomePageClient } from '@/components/HomePageClient';

export async function generateMetadata(): Promise<Metadata> {
  const seoConfig = await getCachedSeoConfig();
  const hp = seoConfig.homepage;

  const title = ensureIdentityInTitle(
    hp?.title || seoConfig.siteTitle,
    PERSON_IDENTITY.title
  );
  const description = getIdentityDescription(
    hp?.description || seoConfig.defaultDescription
  );
  const ogImage = hp?.ogImageUrl || seoConfig.defaultOgImage || '/images/philozz-og-1200x630.jpg';

  return {
    title,
    description,
    alternates: {
      canonical: '/',
    },
    openGraph: {
      type: 'website',
      url: SITE_CONFIG.url,
      title,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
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

export default async function HomePage() {
  const [
    homepageConfig,
    brandInfo,
    seoConfig,
    technologies,
    orbitSlots,
    expertiseAreas,
    publishedProjects,
  ] = await Promise.all([
    getCachedHomepageConfig(),
    getCachedBrandInfo(),
    getCachedSeoConfig(),
    getCachedTechnologies(),
    getCachedOrbitSlots(),
    getCachedExpertiseAreas(),
    getCachedPublishedProjects(),
  ]);

  const profilePageJsonLd = getProfilePageJsonLd(brandInfo, seoConfig);

  // Featured homepage projects: prefer explicitly marked featured projects sorted by featuredOrder,
  // falling back to first 3 published projects.
  const explicitFeatured = publishedProjects
    .filter((p) => p.featured)
    .sort((a, b) => (a.featuredOrder || 0) - (b.featuredOrder || 0));
  const featuredProjects = explicitFeatured.length === 3 ? explicitFeatured : publishedProjects.slice(0, 3);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePageJsonLd) }}
      />
      <HomePageClient
        homepageConfig={homepageConfig}
        brandInfo={brandInfo}
        technologies={technologies}
        orbitSlots={orbitSlots}
        expertiseAreas={expertiseAreas}
        featuredProjects={featuredProjects}
      />
    </>
  );
}

