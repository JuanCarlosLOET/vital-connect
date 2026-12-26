export function isPlainObject(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}

export function deepMergeObject(...objects) {
  const newObject = {};

  for (const object of objects) {
    if (!object) {
      continue;
    }
    for (const [key, value] of Object.entries(object)) {
      if (isPlainObject(value)) {
        newObject[key] = deepMergeObject(
          newObject[key] ?? {},
          value,
        );
      } else {
        newObject[key] = value;
      }
    }
  }

  return newObject;
}
