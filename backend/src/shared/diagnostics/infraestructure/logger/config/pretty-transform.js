import pretty from 'pino-pretty';

export default function (options) {
  return pretty({
    ...options,

    messageFormat: (log, messageKey, levelLabel, { colors }) => {
      const message = log[messageKey];

      return colors.yellowBright(String(message ?? ''));
    },

    customPrettifiers: {
      time: (timestamp) => `**${timestamp}**`,
      name: (name, key, log, { colors }) => `${colors.red(name)}`
    }
  });
}
