import { log } from 'console';

export function getEnv(name, { requited = false, defaultValue } = {}) {
  const value = process.env[name.toUpperCase()] ?? defaultValue;

  if (requited && value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}
