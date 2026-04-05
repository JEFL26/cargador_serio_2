import DataUpload from '../models/dataUpload.model.js';
import DataRow from '../models/dataRow.model.js';
//import Template from '../models/template.model.js';
import TemplateColumn from '../models/templateColumn.model.js';
import ExcelExporter from '../services/excelExporter.service.js';
import pool from '../config/db.js';

// GET /api/data-uploads - Listar todos los uploads finales
export const getAllDataUploads = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    const dataUploads = await DataUpload.findAll(limit, offset);
    const total = await DataUpload.count();

    return res.status(200).json({
      success: true,
      data: {
        uploads: dataUploads,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total
        }
      }
    });

  } catch (error) {
    console.error('Error en getAllDataUploads:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener uploads',
      error: error.message
    });
  }
};

// GET /api/data-uploads/:dataUploadId - Ver detalle de un upload
export const getDataUploadById = async (req, res) => {
  try {
    const { dataUploadId } = req.params;

    const dataUpload = await DataUpload.findById(dataUploadId);

    if (!dataUpload) {
      return res.status(404).json({
        success: false,
        message: 'Upload no encontrado'
      });
    }

    // Obtener estadísticas
    const statistics = await DataUpload.getStatistics(dataUploadId);

    // Obtener información del template
    const templateColumns = await TemplateColumn.findByTemplateId(dataUpload.template_id);

    return res.status(200).json({
      success: true,
      data: {
        upload: dataUpload,
        statistics,
        template: {
          id: dataUpload.template_id,
          name: dataUpload.template_name,
          version: dataUpload.template_version,
          columns: templateColumns
        }
      }
    });

  } catch (error) {
    console.error('Error en getDataUploadById:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener upload',
      error: error.message
    });
  }
};

// GET /api/data-uploads/:dataUploadId/rows - Ver filas de un upload
export const getDataUploadRows = async (req, res) => {
  try {
    const { dataUploadId } = req.params;
    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;
    const searchColumn = req.query.column;
    const searchValue = req.query.search;

    // Verificar que el upload existe
    const dataUpload = await DataUpload.findById(dataUploadId);

    if (!dataUpload) {
      return res.status(404).json({
        success: false,
        message: 'Upload no encontrado'
      });
    }

    let rows;
    let total;

    // Si hay búsqueda por columna
    if (searchColumn && searchValue) {
      rows = await DataRow.searchByColumn(dataUploadId, searchColumn, searchValue, limit, offset);
      total = rows.length; // En búsquedas, el total es aproximado
    } else {
      rows = await DataRow.findByDataUploadId(dataUploadId, limit, offset);
      total = await DataRow.countByDataUploadId(dataUploadId);
    }

    return res.status(200).json({
      success: true,
      data: {
        rows,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total
        }
      }
    });

  } catch (error) {
    console.error('Error en getDataUploadRows:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener filas',
      error: error.message
    });
  }
};

// GET /api/data-uploads/:dataUploadId/export - Exportar a Excel
export const exportDataUpload = async (req, res) => {
  try {
    const { dataUploadId } = req.params;

    // Verificar que el upload existe
    const dataUpload = await DataUpload.findById(dataUploadId);

    if (!dataUpload) {
      return res.status(404).json({
        success: false,
        message: 'Upload no encontrado'
      });
    }

    // Obtener todas las filas
    const rows = await DataRow.findAllByDataUploadId(dataUploadId);

    if (rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No hay datos para exportar'
      });
    }

    // Obtener columnas del template
    const templateColumns = await TemplateColumn.findByTemplateId(dataUpload.template_id);

    // Exportar a Excel
    const exportResult = await ExcelExporter.exportToExcel(
      rows,
      templateColumns,
      dataUpload.template_name || 'export'
    );

    // Enviar archivo
    res.download(exportResult.filePath, exportResult.fileName, (err) => {
      if (err) {
        console.error('Error al enviar archivo:', err);
      }
      
      // Eliminar archivo temporal después de enviarlo
      setTimeout(() => {
        ExcelExporter.deleteExportFile(exportResult.fileName);
      }, 5000);
    });

  } catch (error) {
    console.error('Error en exportDataUpload:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al exportar datos',
      error: error.message
    });
  }
};

// DELETE /api/data-uploads/:dataUploadId - Eliminar upload
export const deleteDataUpload = async (req, res) => {
  try {
    const { dataUploadId } = req.params;

    // Verificar que el upload existe
    const dataUpload = await DataUpload.findById(dataUploadId);

    if (!dataUpload) {
      return res.status(404).json({
        success: false,
        message: 'Upload no encontrado'
      });
    }

    // Eliminar (soft delete)
    await DataUpload.delete(dataUploadId);

    return res.status(200).json({
      success: true,
      message: 'Upload eliminado correctamente'
    });

  } catch (error) {
    console.error('Error en deleteDataUpload:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al eliminar upload',
      error: error.message
    });
  }
};

// GET /api/data-uploads/stats - Estadísticas generales
export const getGeneralStatistics = async (req, res) => {
  try {
    const totalUploads = await DataUpload.count();
    
    // Obtener total de filas en todos los uploads
    const [rowStats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_rows,
        SUM(JSON_LENGTH(row_data)) as total_fields
      FROM data_rows 
      WHERE id_state = 1
    `);

    // Obtener uploads recientes
    const recentUploads = await DataUpload.findAll(5, 0);

    return res.status(200).json({
      success: true,
      data: {
        totalUploads,
        totalRows: rowStats[0].total_rows || 0,
        recentUploads
      }
    });

  } catch (error) {
    console.error('Error en getGeneralStatistics:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas',
      error: error.message
    });
  }
};