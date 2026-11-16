import { z } from 'zod';

export const roommateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters.')
      .max(60, 'Name cannot exceed 60 characters.'),
    age: z
      .number({ message: 'Age must be a number.' })
      .int('Age must be a whole number.')
      .min(18, 'Must be at least 18 years old.')
      .max(99, 'Please enter a valid age.'),
    gender: z.enum(['male', 'female', 'other'], {
      message: 'Please select your gender.',
    }),
    occupation: z
      .string()
      .trim()
      .min(2, 'Occupation must be at least 2 characters.')
      .max(80, 'Occupation cannot exceed 80 characters.'),
    bio: z
      .string()
      .trim()
      .min(10, 'Bio must be at least 10 characters to help roommates know you.')
      .max(800, 'Bio cannot exceed 800 characters.'),
    budgetMin: z
      .number({ message: 'Minimum budget must be a number.' })
      .min(1000, 'Minimum budget must be at least ₹1,000.'),
    budgetMax: z
      .number({ message: 'Maximum budget must be a number.' })
      .min(1000, 'Maximum budget must be at least ₹1,000.'),
    preferredLocationsInput: z
      .string()
      .trim()
      .min(2, 'Please specify at least one preferred location or area.'),
    interestsInput: z
      .string()
      .trim()
      .min(2, 'Please specify at least one interest or hobby.'),
    lifestyle: z.object({
      smoker: z.boolean(),
      vegetarian: z.boolean(),
      petOwner: z.boolean(),
      nightOwl: z.boolean(),
    }),
    profileImage: z
      .string()
      .trim()
      .url('Profile image must be a valid URL.')
      .or(z.literal(''))
      .optional(),
  })
  .refine((data) => data.budgetMax >= data.budgetMin, {
    message: 'Maximum budget must be greater than or equal to minimum budget.',
    path: ['budgetMax'],
  });

export type RoommateProfileFormData = z.infer<typeof roommateProfileSchema>;
