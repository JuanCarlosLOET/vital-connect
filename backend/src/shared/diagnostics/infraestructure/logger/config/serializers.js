import pino from 'pino';

const serializers = {
  err: (err) => {
    if (!err) return err;

    return {
      ...pino.stdSerializers.err,
      code: err.code,
      context: err.context
    };
  }
};

export function getDefaultSerializers() {
  return serializers;
}
