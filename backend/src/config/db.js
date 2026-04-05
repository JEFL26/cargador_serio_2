import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '123456789',
  database: 'excel_loader',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Verificar conexión
pool.getConnection()
  .then(connection => {
    console.log('Conexión a MySQL exitosa');
    connection.release();
  })
  .catch(err => {
    console.error('Error conectando a MySQL:', err.message);
  });

export default pool;