const db = require('./db.js')

/**
 * Add a card to a collection
 * Only allowed if user is creator or has write_permission
 */
function addCard(data, collection_id, owner_id) {
  console.log(data, collection_id, owner_id)
  return db`
    INSERT INTO cards (data, is_public, collection_id, type)
    SELECT ${data.data}, ${data.is_public}, ${collection_id}, ${data.type}
    FROM collections c
    LEFT JOIN collection_access ca
      ON c.id = ca.collection_id AND ca.user_id = ${owner_id}
    WHERE c.id = ${collection_id}
      AND (
        c.creator_id = ${owner_id}
        OR ca.write_permission = true
      )
    RETURNING *
  `
}

/**
 * Remove a card
 * Only allowed if user is creator or has write_permission on the collection
 */
function removeCard(id, owner_id) {
  return db`
    DELETE FROM cards cd
    USING collections c
    LEFT JOIN collection_access ca
      ON c.id = ca.collection_id AND ca.user_id = ${owner_id}
    WHERE cd.id = ${id} AND cd.collection_id = c.id
      AND (
        c.creator_id = ${owner_id}
        OR ca.write_permission = true
      )
    RETURNING cd.*
  `
}

/**
 * Update a card
 * Only allowed if user is creator or has write_permission on the collection
 */
function updateCard(id, data, owner_id) {
  return db`
    UPDATE cards cd
    SET data = ${data.data}, is_public = ${data.is_public}, type = ${data.type}
    FROM collections c
    LEFT JOIN collection_access ca
      ON c.id = ca.collection_id AND ca.user_id = ${owner_id}
    WHERE cd.id = ${id} AND cd.collection_id = c.id
      AND (
        c.creator_id = ${owner_id}
        OR ca.write_permission = true
      )
    RETURNING cd.*
  `
}

/**
 * Get a single card
 * Only allowed if the collection is public OR user has read permission
 */
function getCard(id, owner_id) {
  if (!owner_id) {
    return db`
      SELECT cd.*
      FROM cards cd
      JOIN collections c ON cd.collection_id = c.id
      WHERE cd.id = ${id} AND c.public = true
    `
  }

  return db`
    SELECT cd.*
    FROM cards cd
    JOIN collections c ON cd.collection_id = c.id
    LEFT JOIN collection_access ca
      ON c.id = ca.collection_id AND ca.user_id = ${owner_id}
    WHERE cd.id = ${id}
      AND (
        c.public = true
        OR c.creator_id = ${owner_id}
        OR ca.read_permission = true
      )
  `
}

/**
 * Get all cards in a collection
 * Only allowed if collection is public OR user has read permission
 */
function getCardsByCollection(collection_id, owner_id, limit = 50, offset = 0) {
  if (!owner_id) {
    return db`
      SELECT cd.*
      FROM cards cd
      JOIN collections c ON cd.collection_id = c.id
      WHERE cd.collection_id = ${collection_id} AND c.public = true
      LIMIT ${limit} OFFSET ${offset}
    `
  }

  return db`
    SELECT cd.*
    FROM cards cd
    JOIN collections c ON cd.collection_id = c.id
    LEFT JOIN collection_access ca
      ON c.id = ca.collection_id AND ca.user_id = ${owner_id}
    WHERE cd.collection_id = ${collection_id}
      AND (
        c.public = true
        OR c.creator_id = ${owner_id}
        OR ca.read_permission = true
      )
    LIMIT ${limit} OFFSET ${offset}
  `
}

module.exports = {
  addCard,
  removeCard,
  updateCard,
  getCard,
  getCardsByCollection
}
