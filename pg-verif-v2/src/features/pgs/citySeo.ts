import type { PG, PGGender } from './types';
import { getEffectiveMinPrice, hasAcOption } from './pgFilters';

export interface SEOCityConfig {
  slug: string;
  name: string;
  state: string;
  summary: string;
  popularAreas: string[];
}

export interface SEOCategoryConfig {
  slug: 'boys' | 'girls' | 'unisex' | 'ac';
  label: string;
  titlePrefix: string;
  gender?: PGGender;
  requireAc?: boolean;
  description: string;
}

export const SEO_CITIES: SEOCityConfig[] = [
  {
    slug: 'bangalore',
    name: 'Bangalore',
    state: 'Karnataka',
    summary:
      'Tech corridors, startups, and university hubs across Koramangala, HSR Layout, Indiranagar, and Whitefield.',
    popularAreas: ['Koramangala', 'HSR Layout', 'Indiranagar', 'Whitefield', 'BTM Layout'],
  },
  {
    slug: 'pune',
    name: 'Pune',
    state: 'Maharashtra',
    summary:
      'IT parks and student neighborhoods across Hinjewadi, Kothrud, Viman Nagar, and Baner.',
    popularAreas: ['Hinjewadi', 'Kothrud', 'Viman Nagar', 'Baner', 'Wakad'],
  },
  {
    slug: 'hyderabad',
    name: 'Hyderabad',
    state: 'Telangana',
    summary:
      'HITEC City, Gachibowli, and Madhapur PG accommodations close to major tech campuses.',
    popularAreas: ['Madhapur', 'Gachibowli', 'Kondapur', 'Kukatpally', 'Ameerpet'],
  },
  {
    slug: 'delhi',
    name: 'Delhi',
    state: 'Delhi NCR',
    summary:
      'Student and young-professional PGs near North Campus, South Campus, and metro-connected hubs.',
    popularAreas: ['North Campus', 'Mukherjee Nagar', 'Laxmi Nagar', 'Saket', 'Hauz Khas'],
  },
  {
    slug: 'mumbai',
    name: 'Mumbai',
    state: 'Maharashtra',
    summary:
      'Transit-friendly PG homes across Andheri, Powai, Bandra, and Lower Parel.',
    popularAreas: ['Andheri West', 'Powai', 'Bandra', 'Malad', 'Lower Parel'],
  },
  {
    slug: 'chennai',
    name: 'Chennai',
    state: 'Tamil Nadu',
    summary:
      'OMR IT corridor, Velachery, and Anna Nagar PG accommodations with transparent complaint records.',
    popularAreas: ['OMR', 'Velachery', 'Anna Nagar', 'Adyar', 'T. Nagar'],
  },
];

export const SEO_CATEGORIES: SEOCategoryConfig[] = [
  {
    slug: 'boys',
    label: 'Boys PG',
    titlePrefix: 'Boys PG',
    gender: 'male',
    description: 'Verified boys PG accommodations with transparent room rents and complaint history.',
  },
  {
    slug: 'girls',
    label: 'Girls PG',
    titlePrefix: 'Girls PG',
    gender: 'female',
    description: 'Verified girls PG accommodations with safety checks and open tenant complaint records.',
  },
  {
    slug: 'unisex',
    label: 'Unisex PG',
    titlePrefix: 'Unisex PG',
    gender: 'unisex',
    description: 'Verified co-living and unisex PG accommodations with transparent pricing.',
  },
  {
    slug: 'ac',
    label: 'AC PG',
    titlePrefix: 'AC PG',
    requireAc: true,
    description: 'Verified air-conditioned PG rooms with transparent monthly rent tiers.',
  },
];

export const slugifyCity = (city: string): string =>
  city
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export const resolveCityBySlug = (slug?: string): SEOCityConfig | null => {
  if (!slug) return null;
  const normalized = slugifyCity(slug);
  const known = SEO_CITIES.find((c) => c.slug === normalized);
  if (known) return known;

  const fallbackName = normalized
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

  if (!fallbackName) return null;

  return {
    slug: normalized,
    name: fallbackName,
    state: 'India',
    summary: `Verified PG accommodations and open tenant complaint records in ${fallbackName}.`,
    popularAreas: [],
  };
};

export const resolveCategoryBySlug = (slug?: string): SEOCategoryConfig | null => {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  return SEO_CATEGORIES.find((c) => c.slug === normalized) ?? null;
};

export const filterPGsForCityCategory = (
  pgs: PG[],
  citySlug: string,
  category?: SEOCategoryConfig | null
): PG[] => {
  const normalizedCity = slugifyCity(citySlug);
  return pgs.filter((pg) => {
    if (slugifyCity(pg.city || '') !== normalizedCity) {
      return false;
    }
    if (category?.gender && pg.gender !== category.gender) {
      return false;
    }
    if (category?.requireAc && !hasAcOption(pg.pricing)) {
      return false;
    }
    return true;
  });
};

export interface CityMarketStats {
  listingCount: number;
  minRent: number | null;
  medianRent: number | null;
  maxRent: number | null;
  acCount: number;
  zeroComplaintCount: number;
  totalOpenComplaints: number;
  topAmenities: { name: string; count: number }[];
}

export const computeCityMarketStats = (pgs: PG[]): CityMarketStats => {
  if (pgs.length === 0) {
    return {
      listingCount: 0,
      minRent: null,
      medianRent: null,
      maxRent: null,
      acCount: 0,
      zeroComplaintCount: 0,
      totalOpenComplaints: 0,
      topAmenities: [],
    };
  }

  const rents = pgs
    .map((pg) => getEffectiveMinPrice(pg))
    .filter((price) => price > 0)
    .sort((a, b) => a - b);

  let medianRent: number | null = null;
  if (rents.length > 0) {
    const mid = Math.floor(rents.length / 2);
    medianRent =
      rents.length % 2 === 1
        ? rents[mid]!
        : Math.round((rents[mid - 1]! + rents[mid]!) / 2);
  }

  const amenityCounts = new Map<string, number>();
  let acCount = 0;
  let zeroComplaintCount = 0;
  let totalOpenComplaints = 0;

  for (const pg of pgs) {
    if (hasAcOption(pg.pricing)) acCount++;
    const complaints =
      typeof pg.pendingComplaintsCount === 'number' && Number.isFinite(pg.pendingComplaintsCount)
        ? Math.max(0, pg.pendingComplaintsCount)
        : 0;
    if (complaints === 0) zeroComplaintCount++;
    totalOpenComplaints += complaints;

    for (const amenity of pg.amenities || []) {
      const clean = amenity.trim();
      if (clean) {
        amenityCounts.set(clean, (amenityCounts.get(clean) ?? 0) + 1);
      }
    }
  }

  const topAmenities = Array.from(amenityCounts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 6);

  return {
    listingCount: pgs.length,
    minRent: rents.length > 0 ? rents[0]! : null,
    medianRent,
    maxRent: rents.length > 0 ? rents[rents.length - 1]! : null,
    acCount,
    zeroComplaintCount,
    totalOpenComplaints,
    topAmenities,
  };
};

export interface PageSEOMetadata {
  title: string;
  description: string;
  canonicalPath: string;
  shouldIndex: boolean;
}

export const buildCitySEOMetadata = (
  city: SEOCityConfig,
  stats: CityMarketStats,
  category?: SEOCategoryConfig | null
): PageSEOMetadata => {
  const subject = category ? `${category.titlePrefix} in ${city.name}` : `Verified PGs in ${city.name}`;
  const canonicalPath = category ? `/pgs/${city.slug}/${category.slug}` : `/pgs/${city.slug}`;
  const rentNote =
    stats.minRent !== null ? ` Starting from ₹${stats.minRent.toLocaleString('en-IN')}/mo.` : '';
  const description =
    stats.listingCount > 0
      ? `Compare ${stats.listingCount} verified ${category ? category.label.toLowerCase() : 'PG'} ${
          stats.listingCount === 1 ? 'home' : 'homes'
        } in ${city.name}.${rentNote} Inspect open tenant complaints before booking.`
      : `${category ? category.description : city.summary}`;

  return {
    title: `${subject} | PG-VERIF`,
    description,
    canonicalPath,
    shouldIndex: stats.listingCount > 0,
  };
};
