import express from 'express';
import * as cacheController from '../controllers/cacheController.js';

const router = express.Router();

// POST: Create/Process a new cache entry (cache-first logic)
router.post('/', cacheController.processInput);

// PATCH: Update an existing cache entry by ID
router.patch('/:id', cacheController.updateCacheEntry);

// GET: Fetch a single cache entry by ID
router.get('/:id', cacheController.getCacheEntryById);

// GET: Fetch all cache entries
router.get('/', cacheController.getAllCacheEntries);

// DELETE: Delete a cache entry by ID
router.delete('/:id', cacheController.deleteCacheEntryById);

// DELETE: Delete multiple cache entries by condition (e.g., clear all)
// Example body: { "condition": {} } to clear all
router.delete('/', cacheController.deleteCacheEntries);

export { router as cacheRoutes };
