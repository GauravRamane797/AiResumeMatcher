import dotenv from 'dotenv';
dotenv.config();

export const config = {
  PORT: process.env.PORT ? Number(process.env.PORT) : 3001,
  GOOGLE_API_KEY: process.env.GOOGLE_API_KEY || '',
  GROQ_API_KEY: process.env.GROQ_API_KEY || ''
};
