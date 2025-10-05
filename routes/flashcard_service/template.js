const express = require('express');
const router = express.Router();
const templateService = require('../../app/flashcard_service/template'); // path to your template module

// ---------------------------
// GET /templates/:id
// Get a single template by ID
// ---------------------------
router.get('/:id', async (req, res) => {
  try {
    const [template] = await templateService.getTemplate(req.params.id);
    if (!template) return res.status(404).json({ error: 'Template not found' });
    res.json(template);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------
// GET /templates
// List templates with optional pagination
// ---------------------------
router.get('/', async (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const offset = parseInt(req.query.offset) || 0;

  try {
    const templates = await templateService.getTemplates(limit, offset);
    res.json(templates);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------
// POST /templates
// Create a new template
// ---------------------------
router.post('/', async (req, res) => {
  const data = req.body; // JSON body
  try {
    const [newTemplate] = await templateService.addTemplate(data);
    res.status(201).json(newTemplate);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------
// PUT /templates/:id
// Update a template
// ---------------------------
router.put('/:id', async (req, res) => {
  const data = req.body;
  try {
    const [updatedTemplate] = await templateService.updateTemplate(req.params.id, data);
    res.json(updatedTemplate);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------
// DELETE /templates/:id
// Delete a template
// ---------------------------
router.delete('/:id', async (req, res) => {
  try {
    const [deletedTemplate] = await templateService.removeTemplate(req.params.id);
    res.json(deletedTemplate);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
