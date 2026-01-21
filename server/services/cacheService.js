import CacheEntry from '../models/CacheEntry.js';
import { generateHash } from '../utils/jsonNormalizer.js';
import { callChatGPT } from './chatgptService.js';

/**
 * Processes input data with a cache-first strategy.
 * It checks if the input exists in the cache; if so, it returns the cached output.
 * Otherwise, it calls the ChatGPT API, stores the input/output, and then returns the output.
 * @param {Object} inputData - The input JSON object for ChatGPT.
 * @returns {Promise<Object>} - An object containing the output JSON and cache metadata.
 */
export async function processWithCache(inputData) {
  const inputJsonString = JSON.stringify(inputData);
  const inputHash = generateHash(inputData);

  let cacheEntry = await CacheEntry.findOne({ inputHash });

  if (cacheEntry) {
    // Cache hit: Update access details and return cached output
    cacheEntry.lastAccessedAt = new Date();
    cacheEntry.accessCount += 1;
    await cacheEntry.save();

    console.log('✅ Cache hit for input hash:', inputHash);
    return {
      cached: true,
      outputJson: JSON.parse(cacheEntry.outputJson),
      metadata: {
        createdAt: cacheEntry.createdAt,
        lastAccessedAt: cacheEntry.lastAccessedAt,
        accessCount: cacheEntry.accessCount,
      },
    };
  } else {
    // Cache miss: Call ChatGPT API
    console.log('⏳ Cache miss. Calling ChatGPT API for input hash:', inputHash);
    const chatGptOutput = await callChatGPT(inputData);
    const outputJsonString = JSON.stringify(chatGptOutput);

    // Store new entry in cache
    cacheEntry = new CacheEntry({
      inputHash,
      inputJson: inputJsonString,
      outputJson: outputJsonString,
      accessCount: 1, // First access
    });
    await cacheEntry.save();

    console.log('📦 New entry cached for input hash:', inputHash);
    return {
      cached: false,
      outputJson: chatGptOutput,
      metadata: {
        createdAt: cacheEntry.createdAt,
        lastAccessedAt: cacheEntry.lastAccessedAt,
        accessCount: cacheEntry.accessCount,
      },
    };
  }
}

/**
 * Retrieves a cache entry by its ID.
 * @param {string} id - The ID of the cache entry.
 * @returns {Promise<Object|null>} - The cache entry object, or null if not found.
 */
export async function getCacheEntryById(id) {
  const entry = await CacheEntry.findById(id);
  if (entry) {
    // Optionally parse JSON strings for consumption
    return {
      ...entry.toObject(),
      inputJson: JSON.parse(entry.inputJson),
      outputJson: JSON.parse(entry.outputJson),
    };
  }
  return null;
}

/**
 * Retrieves all cache entries.
 * @returns {Promise<Array>} - An array of all cache entry objects.
 */
export async function getAllCacheEntries() {
  const entries = await CacheEntry.find({});
  return entries.map(entry => ({
    ...entry.toObject(),
    inputJson: JSON.parse(entry.inputJson),
    outputJson: JSON.parse(entry.outputJson),
  }));
}

/**
 * Updates a cache entry by its ID.
 * @param {string} id - The ID of the cache entry to update.
 * @param {Object} updates - The fields to update (e.g., inputJson, outputJson).
 * @returns {Promise<Object|null>} - The updated cache entry, or null if not found.
 */
export async function updateCacheEntry(id, updates) {
  const entry = await CacheEntry.findById(id);
  if (entry) {
    // Re-hash if inputJson is updated
    if (updates.inputJson) {
      entry.inputJson = JSON.stringify(updates.inputJson);
      entry.inputHash = generateHash(updates.inputJson);
    }
    if (updates.outputJson) {
      entry.outputJson = JSON.stringify(updates.outputJson);
    }
    // Allow updating other fields directly if needed, e.g., accessCount
    Object.assign(entry, updates);
    await entry.save();
    return {
      ...entry.toObject(),
      inputJson: JSON.parse(entry.inputJson),
      outputJson: JSON.parse(entry.outputJson),
    };
  }
  return null;
}

/**
 * Deletes a cache entry by its ID.
 * @param {string} id - The ID of the cache entry to delete.
 * @returns {Promise<Object|null>} - The deleted cache entry, or null if not found.
 */
export async function deleteCacheEntryById(id) {
  return await CacheEntry.findByIdAndDelete(id);
}

/**
 * Deletes cache entries based on a condition (e.g., inputHash, status).
 * @param {Object} condition - The condition to match for deletion.
 * @returns {Promise<Object>} - The result of the delete operation.
 */
export async function deleteCacheEntriesByCondition(condition) {
  return await CacheEntry.deleteMany(condition);
}
