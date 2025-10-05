const express = require('express')
const { asyncHandler } = require('../../app/error_handler.js')
const collection_backend = require('../../app/flashcard_service/collection.js')
const { verifyToken } = require('../../app/auth/auth.js')

const router = express.Router()

router.get('/my', verifyToken, asyncHandler(async (req, res) => {
  if (!req.userId) return res.status(401).json({ error: 'Unauthorized' });
  
  const result = await collection_backend.getUserCollections(req.userId);
  res.json(result);
}));


// Search collections (public)
router.get('/search', asyncHandler(async (req, res) => {
  const { q } = req.query
  const result = await collection_backend.searchCollections(q || '')
  res.json(result)
}))

// Get a single collection
router.get('/:collectionId', verifyToken, asyncHandler(async (req, res) => {
  const { collectionId } = req.params;
  const collection = await collection_backend.getCollection(collectionId, req.userId);

  if (!collection || collection.length === 0) {
    return res.status(404).json({ error: 'Collection not found or access denied' });
  }

  const { checkCollectionPermission } = require('../../app/flashcard_service/permission.js');
  const canRead = await checkCollectionPermission(collectionId, req.userId, 'read');
  const canWrite = await checkCollectionPermission(collectionId, req.userId, 'write');

  res.json({ collection: collection[0], canRead, canWrite });
}));


// Aggregate collection with pagination
router.get('/:collectionId/aggregate', verifyToken, asyncHandler(async (req, res) => {
  const { collectionId } = req.params
  const limit = parseInt(req.query.limit) || 10
  const offset = parseInt(req.query.offset) || 0
  const result = await collection_backend.aggregateCollection(collectionId, req.userId, limit, offset)
  res.json(result)
}))

// Create a new collection
router.post('/', verifyToken, asyncHandler(async (req, res) => {
  const data = { ...req.body, owner_id: req.userId || null }
  const result = await collection_backend.createCollection(data)
  res.json(result)
}))

// Update a collection
router.put('/:collectionId', verifyToken, asyncHandler(async (req, res) => {
  const { collectionId } = req.params
  const { data } = req.body
  const result = await collection_backend.updateCollection(collectionId, data, req.userId || null)
  res.json(result)
}))

// Delete a collection
router.delete('/:collectionId', verifyToken, asyncHandler(async (req, res) => {
  const { collectionId } = req.params
  const result = await collection_backend.deleteCollection(collectionId, req.userId || null)
  res.json(result)
}))

module.exports = router
