import { log } from 'node:console';
import { Transform } from 'node:stream';

export class HL7Parser extends Transform {
  constructor() {
    super({
      readableObjectMode: true,
      writableObjectMode: false
    });
  }

  _transform(chunk, encoding, callback) {}
}
