import pool from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

class TemplateColumn {
  static async create(columnData) {
    const id = uuidv4();
    const { templateId, columnName, dataType, required, position } = columnData;

    const query = `
      INSERT INTO template_columns 
      (id, template_id, column_name, data_type, required, position, id_state) 
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `;

    await pool.execute(query, [
      id, 
      templateId, 
      columnName, 
      dataType, 
      required || false, 
      position || 0
    ]);

    return {
      id,
      template_id: templateId,
      column_name: columnName,
      data_type: dataType,
      required,
      position
    };
  }

  static async findByTemplateId(templateId) {
    const query = `
      SELECT id, template_id, column_name, data_type, required, position, created_at 
      FROM template_columns 
      WHERE template_id = ? AND id_state = 1
      ORDER BY position ASC
    `;

    const [rows] = await pool.execute(query, [templateId]);
    return rows;
  }

  static async bulkCreate(templateId, columns) {
    const createdColumns = [];
    
    for (let i = 0; i < columns.length; i++) {
      const column = await this.create({
        templateId,
        columnName: columns[i].column_name,
        dataType: columns[i].data_type,
        required: columns[i].required,
        position: columns[i].position || i
      });
      createdColumns.push(column);
    }

    return createdColumns;
  }
}

export default TemplateColumn;