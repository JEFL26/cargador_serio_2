import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

class Template {
  static async create(templateData) {
    const id = uuidv4();
    const { name, version } = templateData;

    const query = `
      INSERT INTO templates 
      (id, name, version, id_state) 
      VALUES (?, ?, ?, 1)
    `;

    await pool.execute(query, [id, name, version]);

    return { id, name, version };
  }

  static async findById(id) {
    const query = `
      SELECT id, name, version, created_at 
      FROM templates 
      WHERE id = ? AND id_state = 1
    `;

    const [rows] = await pool.execute(query, [id]);
    return rows[0] || null;
  }

  static async findAll() {
    const query = `
      SELECT id, name, version, created_at 
      FROM templates 
      WHERE id_state = 1
      ORDER BY created_at DESC
    `;

    const [rows] = await pool.execute(query);
    return rows;
  }

  static async findByName(name) {
    const query = `
      SELECT id, name, version, created_at 
      FROM templates 
      WHERE name = ? AND id_state = 1
      ORDER BY version DESC
      LIMIT 1
    `;

    const [rows] = await pool.execute(query, [name]);
    return rows[0] || null;
  }
}

export default Template;