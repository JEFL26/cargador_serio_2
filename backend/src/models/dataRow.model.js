import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

class DataRow {
  static async create(rowData) {
    const id = uuidv4();
    const { dataUploadId, data } = rowData;

    const query = `
      INSERT INTO data_rows 
      (id, data_upload_id, row_data, id_state) 
      VALUES (?, ?, ?, 1)
    `;

    await pool.execute(query, [id, dataUploadId, JSON.stringify(data)]);

    return { id, data_upload_id: dataUploadId, row_data: data };
  }

  static async bulkCreate(dataUploadId, rows) {
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();

      const createdRows = [];
      
      for (const rowData of rows) {
        const id = uuidv4();
        const query = `
          INSERT INTO data_rows 
          (id, data_upload_id, row_data, id_state) 
          VALUES (?, ?, ?, 1)
        `;

        await connection.execute(query, [id, dataUploadId, JSON.stringify(rowData)]);
        createdRows.push({ id, row_data: rowData });
      }

      await connection.commit();
      return createdRows;

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async findByDataUploadId(dataUploadId, limit = 100, offset = 0) {
    // Validar y sanitizar
    const safeLimit = Math.max(1, Math.min(parseInt(limit, 10) || 100, 1000));
    const safeOffset = Math.max(0, parseInt(offset, 10) || 0);
    
    const query = `
      SELECT id, data_upload_id, row_data, created_at 
      FROM data_rows 
      WHERE data_upload_id = ? AND id_state = 1
      ORDER BY created_at ASC
      LIMIT ${safeLimit} OFFSET ${safeOffset}
    `;

    // Usar query() solo con dataUploadId
    const [rows] = await pool.query(query, [dataUploadId]);
    
    return rows.map(row => ({
      ...row,
      row_data: typeof row.row_data === 'string' 
        ? JSON.parse(row.row_data) 
        : row.row_data
    }));
  }

  static async countByDataUploadId(dataUploadId) {
    const query = `
      SELECT COUNT(*) as total 
      FROM data_rows 
      WHERE data_upload_id = ? AND id_state = 1
    `;

    const [rows] = await pool.execute(query, [dataUploadId]);
    return rows[0].total;
  }

  static async findAllByDataUploadId(dataUploadId) {
    const query = `
      SELECT id, data_upload_id, row_data, created_at 
      FROM data_rows 
      WHERE data_upload_id = ? AND id_state = 1
      ORDER BY created_at ASC
    `;

    const [rows] = await pool.execute(query, [dataUploadId]);
    
    return rows.map(row => ({
      ...row,
      // FIX: Verificar si es string u objeto
      row_data: typeof row.row_data === 'string' 
        ? JSON.parse(row.row_data) 
        : row.row_data
    }));
  }

  static async searchByColumn(dataUploadId, columnName, searchValue, limit = 100, offset = 0) {
    // Validar y sanitizar
    const safeLimit = Math.max(1, Math.min(parseInt(limit, 10) || 100, 1000));
    const safeOffset = Math.max(0, parseInt(offset, 10) || 0);
    
    const jsonPath = `$.${columnName}`;
    const searchPattern = `%${searchValue}%`;

    const query = `
      SELECT id, data_upload_id, row_data, created_at 
      FROM data_rows 
      WHERE data_upload_id = ? 
      AND id_state = 1
      AND JSON_EXTRACT(row_data, ?) LIKE ?
      ORDER BY created_at ASC
      LIMIT ${safeLimit} OFFSET ${safeOffset}
    `;

    // Usar query() con los 3 parámetros sin limit/offset
    const [rows] = await pool.query(query, [
      dataUploadId, 
      jsonPath, 
      searchPattern
    ]);
    
    return rows.map(row => ({
      ...row,
      row_data: typeof row.row_data === 'string' 
        ? JSON.parse(row.row_data) 
        : row.row_data
    }));
  }


}

export default DataRow;