import { z } from 'zod'

export const serverFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
  hostname: z
    .string()
    .min(1, 'Hostname is required')
    .regex(
      /^[a-zA-Z0-9][a-zA-Z0-9.-]*[a-zA-Z0-9]$|^[a-zA-Z0-9]$/,
      'Invalid hostname format'
    ),
  port: z.number().min(1, 'Port must be at least 1').max(65535, 'Port must be at most 65535'),
  username: z.string().min(1, 'Username is required'),
  apiToken: z.string().min(1, 'API Token is required'),
  sslVerify: z.boolean()
})

export const createEmailSchema = z.object({
  username: z
    .string()
    .min(1, 'Username is required')
    .max(64, 'Username must be less than 64 characters')
    .regex(/^[a-zA-Z0-9._-]+$/, 'Only letters, numbers, dots, underscores, and hyphens allowed'),
  domain: z.string().min(1, 'Domain is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Must contain at least one number'),
  quota: z.number().min(0, 'Quota cannot be negative').max(1000000, 'Quota is too large')
})

export const updatePasswordSchema = z.object({
  email: z.string().email('Invalid email'),
  domain: z.string().min(1, 'Domain is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Must contain at least one number')
})

export const updateQuotaSchema = z.object({
  email: z.string().email('Invalid email'),
  domain: z.string().min(1, 'Domain is required'),
  quota: z.coerce.number().min(0, 'Quota cannot be negative').max(1000000, 'Quota is too large')
})

export type ServerFormData = z.infer<typeof serverFormSchema>
export type CreateEmailFormData = z.infer<typeof createEmailSchema>
export type UpdatePasswordFormData = z.infer<typeof updatePasswordSchema>
export type UpdateQuotaFormData = z.infer<typeof updateQuotaSchema>
