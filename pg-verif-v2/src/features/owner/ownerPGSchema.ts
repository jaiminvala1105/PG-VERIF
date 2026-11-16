import { z } from 'zod';

export const COMMON_AMENITIES = [
  'WiFi',
  'AC',
  'Power Backup',
  'RO Water',
  'CCTV',
  'Housekeeping',
  'Laundry',
  'Geyser',
  'Parking',
  'Refrigerator',
  'TV',
  'Lift',
] as const;

export const roomPricingTierSchema = z.object({
  sharing1: z.number().nullable().optional(),
  sharing2: z.number().nullable().optional(),
  sharing3: z.number().nullable().optional(),
  sharing4: z.number().nullable().optional(),
});

export const pgPricingSchema = z.object({
  ac: roomPricingTierSchema,
  nonAc: roomPricingTierSchema,
});

export const ownerPGFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, 'Property name must be at least 3 characters.')
      .max(100, 'Property name cannot exceed 100 characters.'),
    city: z
      .string()
      .trim()
      .min(2, 'City is required.')
      .max(50, 'City cannot exceed 50 characters.'),
    address: z
      .string()
      .trim()
      .min(5, 'Full street address is required (at least 5 characters).')
      .max(300, 'Address cannot exceed 300 characters.'),
    gender: z.enum(['male', 'female', 'unisex'] as const, {
      message: 'Please select a gender preference.',
    }),
    contactPhone: z
      .string()
      .trim()
      .min(10, 'Contact phone must be at least 10 digits.')
      .max(15, 'Contact phone cannot exceed 15 digits.'),
    contactEmail: z
      .string()
      .trim()
      .email('Please enter a valid email address.'),
    deposit: z
      .number()
      .min(0, 'Deposit cannot be negative.'),
    noticePeriod: z
      .string()
      .trim()
      .min(1, 'Notice period is required (e.g. 1 Month).'),
    pricing: pgPricingSchema,
    amenities: z.array(z.string()).default([]),
    rules: z.array(z.string()).default([]),
    food: z
      .object({
        available: z.boolean().default(false),
        type: z.enum(['veg', 'non-veg', 'both']).optional(),
        mealPlans: z.array(z.string()).optional(),
      })
      .default({ available: false }),
    location: z
      .object({
        lat: z.number().default(23.0225),
        lng: z.number().default(72.5714),
      })
      .default({ lat: 23.0225, lng: 72.5714 }),
  })
  .refine(
    (data) => {
      const allPrices = [
        data.pricing.ac.sharing1,
        data.pricing.ac.sharing2,
        data.pricing.ac.sharing3,
        data.pricing.ac.sharing4,
        data.pricing.nonAc.sharing1,
        data.pricing.nonAc.sharing2,
        data.pricing.nonAc.sharing3,
        data.pricing.nonAc.sharing4,
      ].filter((p): p is number => typeof p === 'number' && p > 0);

      return allPrices.length > 0;
    },
    {
      message: 'Please specify at least one room sharing price greater than ₹0.',
      path: ['pricing'],
    }
  );

export type OwnerPGFormData = z.infer<typeof ownerPGFormSchema>;
