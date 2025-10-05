const express = require('express')
const { asyncHandler } = require('../../app/error_handler.js')
const card_backend = require('../../app/flashcard_service/card.js')
const { verifyToken } = require('../../app/auth/auth.js')

const router = express.Router()

// Get a single card
router.get('/:id', verifyToken, asyncHandler(async (req, res) => {
  const { id } = req.params
  const result = await card_backend.getCard(id, req.userId)
  res.json(result)
}))

// Add a card
router.post('/', verifyToken, asyncHandler(async (req, res) => {
  const { collection_id, ...data } = req.body
  console.log(req.body)
  const result = await card_backend.addCard(data, collection_id, req.userId)
  res.json(result)
}))

// Update a card
router.put('/:id', verifyToken, asyncHandler(async (req, res) => {
  const { id } = req.params
  const result = await card_backend.updateCard(id, req.body, req.userId)
  res.json(result)
}))

// Delete a card
router.delete('/:id', verifyToken, asyncHandler(async (req, res) => {
  const { id } = req.params
  const result = await card_backend.removeCard(id, req.userId)
  res.json(result)
}))

module.exports = router
