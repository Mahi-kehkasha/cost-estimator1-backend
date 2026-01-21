import crypto from 'crypto';

/**
 * Normalizes a JSON object by sorting its keys and removing undefined values.
 * This ensures that semantically identical JSON objects produce the same string output,
 * which is crucial for consistent hashing in caching.
 * 
 * @param {Object} obj - The JSON object to normalize.
 * @returns {string} - The normalized JSON string.
 */
function normalizeJson(obj) {
  if (obj === null || typeof obj !== 'object') {
    return JSON.stringify(obj);
  }

  if (Array.isArray(obj)) {
    return '[' + obj.map(normalizeJson).join(',') + ']';
  }

  const sortedKeys = Object.keys(obj).sort();
  const normalizedParts = [];

  for (const key of sortedKeys) {
    const value = obj[key];
    // Exclude undefined values from normalization
    if (value !== undefined) {
      normalizedParts.push(`"${key}":${normalizeJson(value)}`);
    }
  }

  return `{\${normalizedParts.join(',')}}`;
}

/**
 * Generates an SHA-256 hash for a given JSON object after normalizing it.
 * The normalization step ensures that the hash is consistent for logically identical inputs.
 * 
 * @param {Object} inputJson - The JSON object to hash.
 * @returns {string} - The SHA-256 hash of the normalized JSON.
 */
export function generateHash(inputJson) {
  const normalizedString = normalizeJson(inputJson);
  return crypto.createHash('sha256').update(normalizedString).digest('hex');
}
