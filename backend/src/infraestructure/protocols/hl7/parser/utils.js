export function  splitter(str, delimiter) {
    if (!str) return [''];

  const part = [];
  let current = '';
  let i = 0;

  while (i < componentValue.length) {
    const char = componentValue[i];
    const nextChar = componentValue[i + 1];

    if (char === this.encoding.escape && nextChar) {
      const escapeMap = {
        F: delimiter.field,
        R: delimiter.repetition,
        S: delimiter.component,
        E: delimiter.escape,
        T: delimiter.subComponent,
      };

      current += escapeMap[nextChar] || nextChar;
      i += 2;
    } else if (char === this.encoding.subComponent) {
      subComponents.push(current);
      current = '';
      i++;
    } else {
      current += char;
      i++;
    }
  }
  subComponents.push(current);

  return subComponents.map((val, idx) => ({ position: idx + 1, value: val }));
}
}
