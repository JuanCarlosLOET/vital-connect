/* eslint-disable */
const msg =
  'MSH|^~\\&|Mindray|Gateway|||||ORU^R01|2|P|2.3.1|\rPID|||M1015_00010||John^||20091112|M|||^^^^|||\rPV1||I~A|^^ICU&Bed5&3232241659&0&0|||||||||||||||A||||||||||||||||||||||||||20091201111211\rOBR||||Mindray Monitor|||20091203121631|\r';

import { log } from 'console';
import pino from 'pino';

const defaults = {
  level: 'info',
  redact: {
    paths: ['*.patientName', '*.patientId']
  },
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: true
    }
  }
};

const custom = {
  redact: {
    paths: ['*.patientName2']
  },
  transport: {
    options: {
      colorize: false
    }
  }
};

function deepMergeObject(...objects) {
  const newObject = {};

  for (const object of objects) {
    if (object && Object.getPrototypeOf(object) === Object.prototype) {
for (const key in object) {
        if (object.hasOwnProperty(key)) {
        }
      }
    }
  }
}

const r = [];

log(Object.getPrototypeOf(defaults) === Object.prototype);

/* eslint-enable  */
