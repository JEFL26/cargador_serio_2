import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

class UploadedFile {
  static async create(fileData) {
    const id = uuidv4();
    const { originalName, storedName, mimeType, size } = fileData;

    const query = `
      INSERT INTO uploaded_files 
      (id, original_name, stored_name, mime_type, size, id_state) 
      VALUES (?, ?, ?, ?, ?, 1)
    `;

    await pool.execute(query, [id, originalName, storedName, mimeType, size]);

    return {
      id,
      original_name: originalName,
      stored_name: storedName,
      mime_type: mimeType,
      size
    };
  }

  static async findById(id) {
    const query = `
      SELECT id, original_name, stored_name, mime_type, size, created_at 
      FROM uploaded_files 
      WHERE id = ? AND id_state = 1
    `;

    const [rows] = await pool.execute(query, [id]);
    return rows[0] || null;
  }
}

export default UploadedFile;