import express from 'express';
import upload from '../middlewares/multer.middleware.js';
import { uploadFile } from '../controllers/upload.controller.js';

const router = express.Router();

// POST /api/upload - Subir archivo Excel
router.post('/', upload.single('file'), uploadFile);

export default router;