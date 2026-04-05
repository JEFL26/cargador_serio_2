import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

class StagingUpload {
  static async create(fileId) {
    const id = uuidv4();
    const status = 'UPLOADED';

    const query = `
      INSERT INTO staging_uploads 
      (id, file_id, status, id_state) 
      VALUES (?, ?, ?, 1)
    `;

    await pool.execute(query, [id, fileId, status]);

    return {
      id,
      file_id: fileId,
      status
    };
  }

  static async findById(id) {
    const query = `
      SELECT id, file_id, status, total_sheets, total_rows, created_at 
      FROM staging_uploads 
      WHERE id = ? AND id_state = 1
    `;

    const [rows] = await pool.execute(query, [id]);
    return rows[0] || null;
  }

  static async updateStatus(id, status) {
    const query = `
      UPDATE staging_uploads 
      SET status = ? 
      WHERE id = ?
    `;

    await pool.execute(query, [status, id]);
  }

  static async updateTotals(id, totalSheets, totalRows) {
  const query = `
    UPDATE staging_uploads 
    SET total_sheets = ?, total_rows = ? 
    WHERE id = ?
  `;

  await pool.execute(query, [totalSheets, totalRows, id]);
}

static async findWithDetails(id) {
  const query = `
    SELECT 
      su.id,
      su.file_id,
      su.status,
      su.total_sheets,
      su.total_rows,
      su.created_at,
      uf.original_name,
      uf.stored_name,
      uf.mime_type,
      uf.size
    FROM staging_uploads su
    INNER JOIN uploaded_files uf ON su.file_id = uf.id
    WHERE su.id = ? AND su.id_state = 1
  `;

  const [rows] = await pool.execute(query, [id]);
  return rows[0] || null;
}

static async findAll(limit = 10, offset = 0) {
  // Asegurar que sean números enteros
  const safeLimit = parseInt(limit, 10);
  const safeOffset = parseInt(offset, 10);

  const query = `
    SELECT 
      su.id, 
      su.file_id, 
      su.status, 
      su.total_sheets, 
      su.total_rows, 
      su.created_at,
      uf.original_name,
      uf.stored_name,
      uf.mime_type,
      uf.size
    FROM staging_uploads su
    INNER JOIN uploaded_files uf ON su.file_id = uf.id
    WHERE su.id_state = 1
    ORDER BY su.created_at DESC
    LIMIT ${safeLimit} OFFSET ${safeOffset}
  `;

  // Usa query en lugar de execute (sin placeholders)
  const [rows] = await pool.query(query);
  return rows;
}

static async count() {
  const query = `
    SELECT COUNT(*) as total 
    FROM staging_uploads 
    WHERE id_state = 1
  `;

  const [rows] = await pool.execute(query);
  return rows[0].total;
}


}

export default StagingUpload;