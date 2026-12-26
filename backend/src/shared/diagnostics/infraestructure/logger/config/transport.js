import pino from 'pino';

import { getEnv } from '#shared/config/env.js';

export function getDefaultTransport() {
  const targets = [];
  const environment = getEnv('NODE_ENV', { defaultValue: 'development' });

  if (environment === 'production') {
    targets.push({
      target: 'pino/file',
      level: 'info',
      options: {
        destination: './logs/app.log',
        mkdir: true,
        append: true,
        sync: false
      }
    });
  } else {
    targets.push({
      target: './pretty-transform',
      level: 'debug',
      options: {
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname',
        levelFirst: true,
        singleLine: false,
        errorLikeObjectKeys: ['err', 'error'],
        errorProps: 'name,message,stack,code',
        customColors: 'trace:gray,debug:cyan,info:green,warn:yellow,error:red,fatal:magenta'
      }
    });
  }

  return pino.transport({ targets });
}
