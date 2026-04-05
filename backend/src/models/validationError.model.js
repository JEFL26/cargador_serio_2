import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

class ValidationError {
  static async create(errorData) {
    const id = uuidv4();
    const { stagingRowId, stagingSheetId, columnName, errorType, message } = errorData;

    const query = `
      INSERT INTO validation_errors 
      (id, staging_row_id, staging_sheet_id, column_name, error_type, message, id_state) 
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `;

    await pool.execute(query, [
      id,
      stagingRowId || null,
      stagingSheetId || null,
      columnName || null,
      errorType,
      message
    ]);

    return { id, error_type: errorType, message };
  }

  static async bulkCreate(errors) {
    const createdErrors = [];
    
    for (const error of errors) {
      const created = await this.create(error);
      createdErrors.push(created);
    }

    return createdErrors;
  }

  static async findByStagingRowId(stagingRowId) {
    const query = `
      SELECT id, staging_row_id, column_name, error_type, message, created_at 
      FROM validation_errors 
      WHERE staging_row_id = ? AND id_state = 1
      ORDER BY created_at ASC
    `;

    const [rows] = await pool.execute(query, [stagingRowId]);
    return rows;
  }

  static async findBySheetId(stagingSheetId) {
    const query = `
      SELECT id, staging_row_id, staging_sheet_id, column_name, error_type, message, created_at 
      FROM validation_errors 
      WHERE staging_sheet_id = ? AND id_state = 1
      ORDER BY created_at ASC
    `;

    const [rows] = await pool.execute(query, [stagingSheetId]);
    return rows;
  }

  static async deleteByRowId(stagingRowId) {
    const query = `
      UPDATE validation_errors 
      SET id_state = 2 
      WHERE staging_row_id = ?
    `;

    await pool.execute(query, [stagingRowId]);
  }
}

export default ValidationError;