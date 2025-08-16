import { config } from 'dotenv';
import { z } from 'zod';

config();

const envSchema = z.object({
  PAGARME_API_SECRET_KEY: z.string().min(1),
  PAGARME_ENVIRONMENT: z.enum(['test', 'production']).default('test'),

  PORT: z.string().transform(Number).pipe(z.number().min(1).max(65535)).default('3333'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),

  CORS_ORIGIN: z.string().default('*'),
});

const envParse = envSchema.safeParse(process.env);

if (!envParse.success) {
  console.error('❌ Invalid environment variables:', envParse.error.format());
  process.exit(1);
}

export const env = envParse.data;
