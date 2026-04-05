import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

class DataUpload {
  static async create(uploadData) {
    const id = uuidv4();
    const { templateId, stagingUploadId } = uploadData;

    const query = `
      INSERT INTO data_uploads 
      (id, template_id, staging_upload_id, id_state) 
      VALUES (?, ?, ?, 1)
    `;

    await pool.execute(query, [id, templateId, stagingUploadId]);

    return {
      id,
      template_id: templateId,
      staging_upload_id: stagingUploadId
    };
  }

  static async findById(id) {
    const query = `
      SELECT du.*, t.name as template_name, t.version as template_version
      FROM data_uploads du
      LEFT JOIN templates t ON du.template_id = t.id
      WHERE du.id = ? AND du.id_state = 1
    `;

    const [rows] = await pool.execute(query, [id]);
    return rows[0] || null;
  }

  static async findByStagingId(stagingUploadId) {
    const query = `
      SELECT * FROM data_uploads 
      WHERE staging_upload_id = ? AND id_state = 1
    `;

    const [rows] = await pool.execute(query, [stagingUploadId]);
    return rows[0] || null;
  }

  static async findAll(limit = 50, offset = 0) {
    // Validar y sanitizar
    const safeLimit = Math.max(1, Math.min(parseInt(limit, 10) || 50, 1000));
    const safeOffset = Math.max(0, parseInt(offset, 10) || 0);
    
    // Interpolar LIMIT y OFFSET directamente
    const query = `
      SELECT 
        du.id,
        du.template_id,
        du.staging_upload_id,
        du.created_at,
        t.name as template_name,
        t.version as template_version,
        uf.original_name as file_name,
        (SELECT COUNT(*) FROM data_rows WHERE data_upload_id = du.id AND id_state = 1) as total_rows
      FROM data_uploads du
      LEFT JOIN templates t ON du.template_id = t.id
      LEFT JOIN staging_uploads su ON du.staging_upload_id = su.id
      LEFT JOIN uploaded_files uf ON su.file_id = uf.id
      WHERE du.id_state = 1
      ORDER BY du.created_at DESC
      LIMIT ${safeLimit} OFFSET ${safeOffset}
    `;

    // Usar query() sin parámetros para LIMIT/OFFSET
    const [rows] = await pool.query(query);
    return rows;
  }

static async count() {
  const query = `
    SELECT COUNT(*) as total 
    FROM data_uploads 
    WHERE id_state = 1
  `;

  const [rows] = await pool.execute(query);
  return rows[0].total;
}

static async delete(id) {
  const query = `
    UPDATE data_uploads 
    SET id_state = 2 
    WHERE id = ?
  `;

  await pool.execute(query, [id]);
  
  // También eliminar las filas asociadas
  const deleteRowsQuery = `
    UPDATE data_rows 
    SET id_state = 2 
    WHERE data_upload_id = ?
  `;
  
  await pool.execute(deleteRowsQuery, [id]);
  
  return { id, deleted: true };
}

static async getStatistics(id) {
  const query = `
    SELECT 
      COUNT(*) as total_rows,
      MIN(created_at) as first_row_date,
      MAX(created_at) as last_row_date
    FROM data_rows 
    WHERE data_upload_id = ? AND id_state = 1
  `;

  const [rows] = await pool.execute(query, [id]);
  return rows[0];
}


}

export default DataUpload;