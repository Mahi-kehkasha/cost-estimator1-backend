import * as cacheService from '../services/cacheService.js';

/**
 * Handles POST request to create/process a cache entry.
 * Checks for existing input, calls ChatGPT if not found, and saves the result.
 */
export async function processInput(req, res, next) {
  try {
    const { inputJson } = req.body;

    if (!inputJson) {
      return res.status(400).json({ error: 'inputJson is required' });
    }
    if (typeof inputJson !== 'object' || inputJson === null || Array.isArray(inputJson)) {
      return res.status(400).json({ error: 'inputJson must be a valid object' });
    }

    const result = await cacheService.processWithCache(inputJson);
    res.status(result.cached ? 200 : 201).json(result);
  } catch (error) {
    next(error);
  }
}

/**
 * Handles PATCH request to update a cache entry by ID.
 */
export async function updateCacheEntry(req, res, next) {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updatedEntry = await cacheService.updateCacheEntry(id, updates);
    if (!updatedEntry) {
      return res.status(404).json({ error: 'Cache entry not found' });
    }
    res.status(200).json(updatedEntry);
  } catch (error) {
    next(error);
  }
}

/**
 * Handles GET request to fetch a cache entry by ID.
 */
export async function getCacheEntryById(req, res, next) {
  try {
    const { id } = req.params;
    const entry = await cacheService.getCacheEntryById(id);
    if (!entry) {
      return res.status(404).json({ error: 'Cache entry not found' });
    }
    res.status(200).json(entry);
  } catch (error) {
    next(error);
  }
}

/**
 * Handles GET request to fetch all cache entries.
 */
export async function getAllCacheEntries(req, res, next) {
  try {
    const entries = await cacheService.getAllCacheEntries();
    res.status(200).json(entries);
  } catch (error) {
    next(error);
  }
}

/**
 * Handles DELETE request to delete a cache entry by ID.
 */
export async function deleteCacheEntryById(req, res, next) {
  try {
    const { id } = req.params;
    const deletedEntry = await cacheService.deleteCacheEntryById(id);
    if (!deletedEntry) {
      return res.status(404).json({ error: 'Cache entry not found' });
    }
    res.status(200).json({ message: 'Cache entry deleted successfully', deletedEntry });
  } catch (error) {
    next(error);
  }
}

/**
 * Handles DELETE request to delete multiple cache entries based on a query.
 * This can be used to clear all or a subset of cache entries.
 */
export async function deleteCacheEntries(req, res, next) {
  try {
    const { condition } = req.body; // e.g., { status: 'expired' } or empty for all
    if (!condition) {
      return res.status(400).json({ error: 'Deletion condition is required' });
    }
    const result = await cacheService.deleteCacheEntriesByCondition(condition);
    res.status(200).json({ message: `${result.deletedCount} entries deleted.`, result });
  } catch (error) {
    next(error);
  }
}
