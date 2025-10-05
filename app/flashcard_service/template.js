const db = require('./db.js');

/**
 * Get a single template by ID
 */
function getTemplate(templateId) {
  return db`
    SELECT *
    FROM templates
    WHERE id = ${templateId}
  `;
}

/**
 * Get all templates with optional limit/offset
 */
function getTemplates(limit = 50, offset = 0) {
  return db`
    SELECT *
    FROM templates
    ORDER BY created_at DESC
    LIMIT ${limit} OFFSET ${offset}
  `;
}

/**
 * Add a new template
 */
/**
 * Add a new template
 */
function addTemplate({ name, data }) {
  return db`
    INSERT INTO templates (name, data)
    VALUES (${name}, ${data})
    RETURNING *
  `;
}


/**
 * Update a template
 */
function updateTemplate(templateId, name, data) {
  return db`
    UPDATE templates
    SET name = ${name}, data = ${data}
    WHERE id = ${templateId}
    RETURNING *
  `;
}


/**
 * Remove a template
 */
function removeTemplate(templateId) {
  return db`
    DELETE FROM templates
    WHERE id = ${templateId}
    RETURNING *
  `;
}

module.exports = {
  getTemplate,
  getTemplates,
  addTemplate,
  updateTemplate,
  removeTemplate
};
