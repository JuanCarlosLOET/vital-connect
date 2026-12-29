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
        newObject[key] = deepMergeObject(newObject[key] ?? {}, value);
      } else {
        newObject[key] = value;
      }
    }
  }

  return newObject;
}

export function deepFreeze(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }

  Object.freeze(value);

  for (const nestedValue of Object.values(value)) {
    deepFreeze(nestedValue);
  }

  return value;
}
