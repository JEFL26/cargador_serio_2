import express from 'express';
import {
  getAllDataUploads,
  getDataUploadById,
  getDataUploadRows,
  exportDataUpload,
  deleteDataUpload,
  getGeneralStatistics
} from '../controllers/dataUpload.controller.js';

const router = express.Router();

// Estadísticas generales
router.get('/stats', getGeneralStatistics);

// Listar todos los uploads finales
router.get('/', getAllDataUploads);

// Ver detalle de un upload
router.get('/:dataUploadId', getDataUploadById);

// Ver filas de un upload (con paginación y búsqueda)
router.get('/:dataUploadId/rows', getDataUploadRows);

// Exportar datos a Excel
router.get('/:dataUploadId/export', exportDataUpload);

// Eliminar upload (soft delete)
router.delete('/:dataUploadId', deleteDataUpload);

export default router;