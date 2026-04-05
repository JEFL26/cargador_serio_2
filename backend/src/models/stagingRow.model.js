import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

class StagingRow {
  static async create(rowData) {
    const id = uuidv4();
    const { stagingSheetId, rowIndex, data } = rowData;

    const query = `
      INSERT INTO staging_rows 
      (id, staging_sheet_id, row_index, row_data, id_state) 
      VALUES (?, ?, ?, ?, 1)
    `;

    await pool.execute(query, [id, stagingSheetId, rowIndex, JSON.stringify(data)]);

    return { id, staging_sheet_id: stagingSheetId, row_index: rowIndex, row_data: data };
  }

  static async findBySheetId(sheetId, limit = 100, offset = 0) {
    const safeLimit = Math.max(1, Math.min(parseInt(limit, 10) || 100, 1000));
    const safeOffset = Math.max(0, parseInt(offset, 10) || 0);
    
    const query = `
      SELECT id, staging_sheet_id, row_index, row_data, created_at 
      FROM staging_rows 
      WHERE staging_sheet_id = ? AND id_state = 1
      ORDER BY row_index ASC
      LIMIT ${safeLimit} OFFSET ${safeOffset}
    `;

    const [rows] = await pool.query(query, [sheetId]);
    
    return rows.map(row => ({
      ...row,
      // ✅ Manejar tanto string como objeto
      row_data: typeof row.row_data === 'string' 
        ? JSON.parse(row.row_data) 
        : row.row_data
    }));
  }

  static async findById(id) {
    const query = `
      SELECT id, staging_sheet_id, row_index, row_data, created_at 
      FROM staging_rows 
      WHERE id = ? AND id_state = 1
    `;

    const [rows] = await pool.execute(query, [id]);
    
    if (rows[0]) {
      return {
        ...rows[0],
        // ✅ Manejar tanto string como objeto
        row_data: typeof rows[0].row_data === 'string' 
          ? JSON.parse(rows[0].row_data) 
          : rows[0].row_data
      };
    }
    
    return null;
  }

  static async update(id, newData) {
    const query = `
      UPDATE staging_rows 
      SET row_data = ? 
      WHERE id = ? AND id_state = 1
    `;

    await pool.execute(query, [JSON.stringify(newData), id]);
    return { id, row_data: newData };
  }

  static async delete(id) {
    const query = `
      UPDATE staging_rows 
      SET id_state = 2 
      WHERE id = ?
    `;

    await pool.execute(query, [id]);
    return { id, deleted: true };
  }

  static async countBySheetId(sheetId) {
    const query = `
      SELECT COUNT(*) as total 
      FROM staging_rows 
      WHERE staging_sheet_id = ? AND id_state = 1
    `;

    const [rows] = await pool.execute(query, [sheetId]);
    return rows[0].total;
  }
}

export default StagingRow;