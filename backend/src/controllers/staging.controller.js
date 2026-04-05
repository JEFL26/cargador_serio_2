import StagingUpload from '../models/stagingUpload.model.js';
import StagingSheet from '../models/stagingSheet.model.js';
import StagingRow from '../models/stagingRow.model.js';
import UploadedFile from '../models/uploadedFile.model.js';
import ExcelReader from '../utils/excelReader.js';

import DataUpload from '../models/dataUpload.model.js';
import DataRow from '../models/dataRow.model.js';
import Template from '../models/template.model.js';
import TemplateColumn from '../models/templateColumn.model.js';
import ValidationError from '../models/validationError.model.js';
import ValidationService from '../services/validation.service.js';
import pool from '../config/db.js';


// POST /api/staging/:stagingId/analyze
export const analyzeStaging = async (req, res) => {
  try {
    const { stagingId } = req.params;

    // Verificar que el staging existe
    const staging = await StagingUpload.findById(stagingId);
    if (!staging) {
      return res.status(404).json({
        success: false,
        message: 'Staging no encontrado'
      });
    }

    // Verificar que esté en estado UPLOADED
    if (staging.status !== 'UPLOADED') {
      return res.status(400).json({
        success: false,
        message: `No se puede analizar. Estado actual: ${staging.status}`
      });
    }

    // Cambiar estado a ANALYZING
    await StagingUpload.updateStatus(stagingId, 'ANALYZING');

    // Obtener información del archivo
    const file = await UploadedFile.findById(staging.file_id);
    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'Archivo no encontrado'
      });
    }

    // Leer el archivo Excel
    const sheets = ExcelReader.readFile(file.stored_name);

    let totalRows = 0;

    // Procesar cada hoja
    for (const sheet of sheets) {
      // Crear registro de hoja
      const stagingSheet = await StagingSheet.create({
        stagingUploadId: stagingId,
        sheetName: sheet.name,
        rowCount: sheet.rowCount
      });

      // Convertir datos a objetos
      const rowObjects = ExcelReader.convertToObjects(sheet.data);

      // Guardar cada fila
      for (let i = 0; i < rowObjects.length; i++) {
        await StagingRow.create({
          stagingSheetId: stagingSheet.id,
          rowIndex: i + 1,
          data: rowObjects[i]
        });
      }

      totalRows += rowObjects.length;
    }

    // Actualizar totales y cambiar estado a ANALYZED
    await StagingUpload.updateTotals(stagingId, sheets.length, totalRows);
    await StagingUpload.updateStatus(stagingId, 'ANALYZED');

    return res.status(200).json({
      success: true,
      message: 'Análisis completado',
      data: {
        stagingId,
        totalSheets: sheets.length,
        totalRows,
        status: 'ANALYZED'
      }
    });

  } catch (error) {
    console.error('Error en analyzeStaging:', error);
    
    // Marcar como ERROR en caso de fallo
    if (req.params.stagingId) {
      await StagingUpload.updateStatus(req.params.stagingId, 'ERROR');
    }

    return res.status(500).json({
      success: false,
      message: 'Error al analizar el archivo',
      error: error.message
    });
  }
};

// GET /api/staging/:stagingId
export const getStagingDetails = async (req, res) => {
  try {
    const { stagingId } = req.params;

    const staging = await StagingUpload.findWithDetails(stagingId);
    
    if (!staging) {
      return res.status(404).json({
        success: false,
        message: 'Staging no encontrado'
      });
    }

    const sheets = await StagingSheet.findByStagingId(stagingId);

    return res.status(200).json({
      success: true,
      data: {
        staging,
        sheets
      }
    });

  } catch (error) {
    console.error('Error en getStagingDetails:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener detalles del staging',
      error: error.message
    });
  }
};

// GET /api/staging/:stagingId/sheets
export const getStagingSheets = async (req, res) => {
  try {
    const { stagingId } = req.params;

    const sheets = await StagingSheet.findByStagingId(stagingId);

    return res.status(200).json({
      success: true,
      data: sheets
    });

  } catch (error) {
    console.error('Error en getStagingSheets:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener hojas',
      error: error.message
    });
  }
};

// GET /api/staging/sheet/:sheetId/rows
export const getSheetRows = async (req, res) => {
  try {
    const { sheetId } = req.params;
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    console.log('📊 === GET SHEET ROWS ===');
    console.log('SheetId recibido:', sheetId);
    console.log('Limit:', limit, 'Offset:', offset);

    console.log('🔍 Buscando hoja...');
    const sheet = await StagingSheet.findById(sheetId);
    
    console.log('Resultado de búsqueda:', sheet);
    
    if (!sheet) {
      console.log('❌ Hoja NO encontrada con ID:', sheetId);
      return res.status(404).json({
        success: false,
        message: 'Hoja no encontrada'
      });
    }

    console.log('✅ Hoja encontrada:', sheet.sheet_name);
    console.log('📥 Obteniendo filas...');
    
    const rows = await StagingRow.findBySheetId(sheetId, limit, offset);
    const total = await StagingRow.countBySheetId(sheetId);

    console.log('✅ Filas obtenidas:', rows.length);
    console.log('📊 Total de filas:', total);

    const response = {
      success: true,
      data: {
        sheet,
        rows,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total
        }
      }
    };

    console.log('✅ === FIN GET SHEET ROWS EXITOSO ===');
    return res.status(200).json(response);

  } catch (error) {
    console.error('❌ === ERROR EN GET SHEET ROWS ===');
    console.error('Error completo:', error);
    console.error('Stack:', error.stack);
    
    return res.status(500).json({
      success: false,
      message: 'Error al obtener filas',
      error: error.message
    });
  }
};

// GET /api/staging
export const getAllStagingUploads = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;

    console.log('📋 === GET ALL STAGING UPLOADS ===');
    console.log('Limit:', limit, 'Offset:', offset);

    // Necesitarás agregar este método al modelo StagingUpload
    const stagings = await StagingUpload.findAll(limit, offset);
    const total = await StagingUpload.count();

    console.log('✅ Stagings encontrados:', stagings.length);
    console.log('📊 Total:', total);

    return res.status(200).json({
      success: true,
      data: stagings,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    });

  } catch (error) {
    console.error('❌ Error en getAllStagingUploads:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener stagings',
      error: error.message
    });
  }
};


// PUT /api/staging/row/:rowId
export const updateRow = async (req, res) => {
  try {
    const { rowId } = req.params;
    const { row_data } = req.body;

    if (!row_data || typeof row_data !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'row_data debe ser un objeto JSON válido'
      });
    }

    const existingRow = await StagingRow.findById(rowId);
    
    if (!existingRow) {
      return res.status(404).json({
        success: false,
        message: 'Fila no encontrada'
      });
    }

    const updatedRow = await StagingRow.update(rowId, row_data);

    return res.status(200).json({
      success: true,
      message: 'Fila actualizada correctamente',
      data: updatedRow
    });

  } catch (error) {
    console.error('Error en updateRow:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al actualizar fila',
      error: error.message
    });
  }
};

// DELETE /api/staging/row/:rowId
export const deleteRow = async (req, res) => {
  try {
    const { rowId } = req.params;

    const existingRow = await StagingRow.findById(rowId);
    
    if (!existingRow) {
      return res.status(404).json({
        success: false,
        message: 'Fila no encontrada'
      });
    }

    await StagingRow.delete(rowId);

    return res.status(200).json({
      success: true,
      message: 'Fila eliminada correctamente'
    });

  } catch (error) {
    console.error('Error en deleteRow:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al eliminar fila',
      error: error.message
    });
  }
};


/////////////////////////////////////////////////////////////

// POST /api/staging/:stagingId/confirm
export const confirmStaging = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    const { stagingId } = req.params;
    const { templateId } = req.body;

    if (!templateId) {
      return res.status(400).json({
        success: false,
        message: 'Se requiere templateId en el body'
      });
    }

    // 1. Verificar staging
    const staging = await StagingUpload.findById(stagingId);
    
    if (!staging) {
      return res.status(404).json({
        success: false,
        message: 'Staging no encontrado'
      });
    }

    if (staging.status !== 'ANALYZED') {
      return res.status(400).json({
        success: false,
        message: `No se puede confirmar. Estado actual: ${staging.status}. Debe estar en ANALYZED`
      });
    }

    // 2. Verificar que no esté ya confirmado
    const existingDataUpload = await DataUpload.findByStagingId(stagingId);
    
    if (existingDataUpload) {
      return res.status(400).json({
        success: false,
        message: 'Este staging ya ha sido confirmado previamente'
      });
    }

    // 3. Obtener template y columnas
    const template = await Template.findById(templateId);
    
    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Plantilla no encontrada'
      });
    }

    const templateColumns = await TemplateColumn.findByTemplateId(templateId);

    // 4. Obtener todas las hojas y filas del staging
    const sheets = await StagingSheet.findByStagingId(stagingId);
    
    let allValidationErrors = [];
    let validRowsData = [];

    for (const sheet of sheets) {
      const rows = await StagingRow.findBySheetId(sheet.id, 10000, 0);

      for (const row of rows) {
        // Validar cada fila contra el template
        const rowErrors = ValidationService.validateRowAgainstTemplate(
          row.row_data, 
          templateColumns
        );

        if (rowErrors.length > 0) {
          // Guardar errores de validación
          const errorsToSave = rowErrors.map(err => ({
            stagingRowId: row.id,
            stagingSheetId: sheet.id,
            columnName: err.columnName,
            errorType: err.errorType,
            message: err.message
          }));

          allValidationErrors.push(...errorsToSave);
        } else {
          // Normalizar valores según el tipo de dato del template
          const normalizedData = {};
          
          templateColumns.forEach(col => {
            const value = row.row_data[col.column_name];
            normalizedData[col.column_name] = ValidationService.normalizeValue(
              value, 
              col.data_type
            );
          });

          validRowsData.push(normalizedData);
        }
      }
    }

    // 5. Si hay errores de validación, guardarlos y retornar
    if (allValidationErrors.length > 0) {
      await ValidationError.bulkCreate(allValidationErrors);

      return res.status(400).json({
        success: false,
        message: 'Se encontraron errores de validación',
        data: {
          totalErrors: allValidationErrors.length,
          errors: allValidationErrors.slice(0, 50) // Mostrar primeros 50
        }
      });
    }

    // 6. Si todo es válido, iniciar transacción para mover datos
    await connection.beginTransaction();

    // Crear data_upload
    const dataUpload = await DataUpload.create({
      templateId,
      stagingUploadId: stagingId
    });

    // Crear data_rows en batch
    await DataRow.bulkCreate(dataUpload.id, validRowsData);

    // Actualizar estado del staging a CONFIRMED
    await StagingUpload.updateStatus(stagingId, 'CONFIRMED');

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: 'Datos confirmados y movidos a tablas finales',
      data: {
        dataUploadId: dataUpload.id,
        totalRowsProcessed: validRowsData.length,
        stagingId,
        status: 'CONFIRMED'
      }
    });

  } catch (error) {
    await connection.rollback();
    console.error('Error en confirmStaging:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Error al confirmar staging',
      error: error.message
    });
  } finally {
    connection.release();
  }
};

// GET /api/staging/:stagingId/validation-errors
export const getValidationErrors = async (req, res) => {
  try {
    const { stagingId } = req.params;

    const sheets = await StagingSheet.findByStagingId(stagingId);
    
    let allErrors = [];

    for (const sheet of sheets) {
      const errors = await ValidationError.findBySheetId(sheet.id);
      allErrors.push(...errors);
    }

    return res.status(200).json({
      success: true,
      data: {
        totalErrors: allErrors.length,
        errors: allErrors
      }
    });

  } catch (error) {
    console.error('Error en getValidationErrors:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener errores de validación',
      error: error.message
    });
  }
};