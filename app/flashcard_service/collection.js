const db = require('./db.js');

// ✅ Get single collection with permission checks
async function getCollection(collectionId, userId) {
  const collections = await db`
    SELECT c.*, 
      CASE
        WHEN c.creator_id = ${userId} THEN true
        ELSE COALESCE(ca.read_permission, false)
      END AS "canRead",
      CASE
        WHEN c.creator_id = ${userId} THEN true
        ELSE COALESCE(ca.write_permission, false)
      END AS "canWrite"
    FROM collections c
    LEFT JOIN collection_access ca
      ON c.id = ca.collection_id AND ca.user_id = ${userId}
    WHERE c.id = ${collectionId}
      AND (
        c.public = true
        OR c.creator_id = ${userId}
        OR COALESCE(ca.read_permission, false) = true
      )
  `;

  if (collections.length === 0) return null;
  return collections[0];
}

// ✅ Get all collections accessible by user
async function getUserCollections(userId) {
  if (!userId) {
    return db`
      SELECT id, name, description, public, creator_id, created_at, updated_at
      FROM collections
      WHERE public = true
    `;
  }

  const collections = await db`
    SELECT DISTINCT c.id, c.name, c.description, c.public, c.creator_id, c.created_at, 
      CASE
        WHEN c.creator_id = ${userId} THEN true
        ELSE COALESCE(ca.read_permission, false)
      END AS "canRead",
      CASE
        WHEN c.creator_id = ${userId} THEN true
        ELSE COALESCE(ca.write_permission, false)
      END AS "canWrite"
    FROM collections c
    LEFT JOIN collection_access ca
      ON c.id = ca.collection_id AND ca.user_id = ${userId}
    WHERE c.creator_id = ${userId}
      OR COALESCE(ca.read_permission, false) = true
      OR c.public = true
  `;

  return collections.filter(c => c.canRead);
}

// ✅ Search public collections by name (no `type`)
function searchCollections(query) {
  return db`
    SELECT id, name, description, public, creator_id, created_at,
    FROM collections
    WHERE name ILIKE ${'%' + query + '%'} AND public = true
  `;
}

// ✅ Aggregate all cards under a collection with permission checks
function aggregateCollection(collectionId, owner_id, limit = 10, offset = 0) {
  if (!owner_id) {
    return db`
      SELECT cd.*
      FROM cards cd
      JOIN collections c ON cd.collection_id = c.id
      WHERE c.id = ${collectionId} AND c.public = true
      LIMIT ${limit} OFFSET ${offset}
    `;
  }

  return db`
    SELECT cd.*
    FROM cards cd
    JOIN collections c ON cd.collection_id = c.id
    LEFT JOIN collection_access ca
      ON c.id = ca.collection_id AND ca.user_id = ${owner_id}
    WHERE c.id = ${collectionId}
      AND (
        c.public = true
        OR c.creator_id = ${owner_id}
        OR COALESCE(ca.read_permission, false) = true
      )
    LIMIT ${limit} OFFSET ${offset}
  `;
}

// ✅ Create a new collection (no type)
function createCollection(data) {
  const { name, description, is_public, owner_id } = data;
  return db`
    INSERT INTO collections (name, description, public, creator_id)
    VALUES (${name}, ${description}, ${is_public}, ${owner_id})
    RETURNING *
  `;
}

// ✅ Update an existing collection (no type)
function updateCollection(collectionId, data, owner_id) {
  const { name, description, is_public } = data;
  return db`
    UPDATE collections c
    SET name = ${name}, description = ${description}, public = ${is_public}
    FROM collection_access ca
    WHERE c.id = ${collectionId}
      AND (
        c.creator_id = ${owner_id}
        OR (ca.collection_id = ${collectionId} AND ca.user_id = ${owner_id} AND ca.write_permission = true)
      )
    RETURNING c.*
  `;
}

// ✅ Delete collection with permission check
function deleteCollection(collectionId, owner_id) {
  console.log("Deleting collection:", collectionId, "by user:", owner_id);

  return db`
    DELETE FROM collections c
    WHERE c.id = ${collectionId}
      AND (
        c.creator_id = ${owner_id}
        OR EXISTS (
          SELECT 1 FROM collection_access ca
          WHERE ca.collection_id = c.id
            AND ca.user_id = ${owner_id}
            AND ca.write_permission = true
        )
      )
    RETURNING *;
  `;
}

module.exports = {
  searchCollections,
  getCollection,
  getUserCollections,
  aggregateCollection,
  createCollection,
  updateCollection,
  deleteCollection
};
