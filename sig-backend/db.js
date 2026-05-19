const mysql = require('mysql2');

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',      
  password: '',      
  database: 'sig-bali-rev'
});

db.connect((err) => {
  if (err) {
    console.error('Gagal konek ke database:', err);
    return;
  }
  console.log('Terhubung ke database MySQL Local!');
});

module.exports = db;