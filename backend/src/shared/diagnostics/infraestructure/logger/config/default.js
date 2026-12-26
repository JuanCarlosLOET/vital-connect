import pino from 'pino';
import { getEnv } from '#shared/config/env.js';
import { getDefaultRedaction } from './redaction.js';
import { getDefaultSerializers } from './serializers.js';

export function getDefaultPinoConfig() {
  return {
    base: {
      service: getEnv('APP_NAME', {
        defaultValue: 'VitalConnect',
      }),
      environment: getEnv('NODE_ENV', {
        defaultValue: 'development',
      }),
      version: getEnv('APP_VERSION', { requited: true }),
    },

    level: getEnv('LOG_LEVEL', { defaultValue: 'debug' }),

    formatters: {
      level: (label, number) => ({
        level: number,
        levelLabel: label,
      }),
    },

    timestamp: pino.stdTimeFunctions.isoTime,

    ...getDefaultSerializers(),
    ...getDefaultRedaction(),
  };
}
