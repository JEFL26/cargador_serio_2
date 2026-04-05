import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

class StagingSheet {
  static async create(sheetData) {
    const id = uuidv4();
    const { stagingUploadId, sheetName, rowCount } = sheetData;

    const query = `
      INSERT INTO staging_sheets 
      (id, staging_upload_id, sheet_name, row_count, id_state) 
      VALUES (?, ?, ?, ?, 1)
    `;

    await pool.execute(query, [id, stagingUploadId, sheetName, rowCount]);

    return { id, staging_upload_id: stagingUploadId, sheet_name: sheetName, row_count: rowCount };
  }

  static async findByStagingId(stagingUploadId) {
    const query = `
      SELECT id, staging_upload_id, sheet_name, row_count, created_at 
      FROM staging_sheets 
      WHERE staging_upload_id = ? AND id_state = 1
      ORDER BY created_at ASC
    `;

    const [rows] = await pool.execute(query, [stagingUploadId]);
    return rows;
  }

  static async findById(id) {
    const query = `
      SELECT id, staging_upload_id, sheet_name, row_count, created_at 
      FROM staging_sheets 
      WHERE id = ? AND id_state = 1
    `;

    const [rows] = await pool.execute(query, [id]);
    return rows[0] || null;
  }

}

export default StagingSheet;