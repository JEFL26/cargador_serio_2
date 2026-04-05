import express from 'express';
import {
  createTemplate,
  getAllTemplates,
  getTemplateById
} from '../controllers/template.controller.js';

const router = express.Router();

// Crear nueva plantilla
router.post('/', createTemplate);

// Listar todas las plantillas
router.get('/', getAllTemplates);

// Ver detalle de una plantilla
router.get('/:templateId', getTemplateById);

export default router;