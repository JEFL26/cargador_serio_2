import express from 'express';
import {
  analyzeStaging,
  getStagingDetails,
  getStagingSheets,
  getSheetRows,
  updateRow,
  deleteRow,
  confirmStaging,
  getValidationErrors,
  getAllStagingUploads
} from '../controllers/staging.controller.js';

const router = express.Router();

// Listar todos los staging uploads
router.get('/', getAllStagingUploads);
// Analizar archivo Excel y poblar staging
router.post('/:stagingId/analyze', analyzeStaging);

// Ver detalles completos del staging
router.get('/:stagingId', getStagingDetails);

// Listar hojas del staging
router.get('/:stagingId/sheets', getStagingSheets);

// Ver filas de una hoja específica (con paginación)
router.get('/sheet/:sheetId/rows', getSheetRows);

// Editar una fila
router.put('/row/:rowId', updateRow);

// Eliminar una fila (soft delete)
router.delete('/row/:rowId', deleteRow);

// Confirmar y mover a tablas finales
router.post('/:stagingId/confirm', confirmStaging);

// Ver errores de validación
router.get('/:stagingId/validation-errors', getValidationErrors);

export default router;