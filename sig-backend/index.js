const express = require('express');
const cors = require('cors');
const db = require('./db');
const app = express();

app.use(cors());
app.use(express.json());

// Helper untuk eksekusi query agar tidak banyak callback berulang
const handleQuery = (res, query, params = []) => {
  db.query(query, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    
    // Otomatis parse metadata jika ada dalam hasil (khusus SELECT)
    if (Array.isArray(results)) {
      results = results.map(row => ({
        ...row,
        metadata: typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata
      }));
    }
    res.json(results);
  });
};

// --- READ OPERATIONS ---

app.get('/api/points', (req, res) => {
  const query = `
    SELECT p.*, c.name as category_name, c.icon_url, c.color, c.group_id, cg.name as group_name 
    FROM points p 
    JOIN categories c ON p.category_id = c.id
    LEFT JOIN category_groups cg ON c.group_id = cg.id`;
  handleQuery(res, query);
});

app.get('/api/categories', (req, res) => handleQuery(res, "SELECT * FROM categories"));
app.get('/api/groups', (req, res) => handleQuery(res, "SELECT * FROM category_groups"));

// --- WRITE OPERATIONS ---

app.post('/api/points', (req, res) => {
  const { category_id, name, address, latitude, longitude, metadata } = req.body;
  const query = `INSERT INTO points (category_id, name, address, latitude, longitude, metadata) VALUES (?, ?, ?, ?, ?, ?)`;
  const params = [category_id, name, address, latitude, longitude, JSON.stringify(metadata || {})];
  
  db.query(query, params, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Data berhasil disimpan!", id: result.insertId });
  });
});

app.put('/api/points/:id', (req, res) => {
  const { id } = req.params;
  const { category_id, name, address, latitude, longitude, metadata } = req.body;
  const query = `UPDATE points SET category_id=?, name=?, address=?, latitude=?, longitude=?, metadata=? WHERE id=?`;
  const params = [category_id, name, address, latitude, longitude, JSON.stringify(metadata || {}), id];
  
  db.query(query, params, (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Lokasi berhasil diperbarui!" });
  });
});

app.delete('/api/points/:id', (req, res) => {
  db.query('DELETE FROM points WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Data berhasil dihapus!" });
  });
});

// --- MENU ITEMS ---

// Buat tabel otomatis jika belum ada
db.query(`CREATE TABLE IF NOT EXISTS menu_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  point_id INT NOT NULL,
  nama VARCHAR(150) NOT NULL,
  deskripsi TEXT,
  harga VARCHAR(50),
  kategori VARCHAR(100),
  FOREIGN KEY (point_id) REFERENCES points(id) ON DELETE CASCADE
)`);

app.get('/api/menu/:point_id', (req, res) => {
  handleQuery(res, 'SELECT * FROM menu_items WHERE point_id = ? ORDER BY kategori, id', [req.params.point_id]);
});

app.post('/api/menu', (req, res) => {
  const { point_id, nama, deskripsi, harga, kategori } = req.body;
  db.query('INSERT INTO menu_items (point_id, nama, deskripsi, harga, kategori) VALUES (?, ?, ?, ?, ?)',
    [point_id, nama, deskripsi, harga, kategori],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json({ message: 'Menu berhasil ditambahkan!', id: result.insertId });
    }
  );
});

app.delete('/api/menu/:id', (req, res) => {
  db.query('DELETE FROM menu_items WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: 'Menu berhasil dihapus!' });
  });
});

// --- AUTH ---

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  db.query('SELECT * FROM users WHERE username = ? AND password = ?', [username, password], (err, results) => {
    if (err || results.length === 0) return res.status(401).json({ success: false, message: "Kredensial salah" });
    res.json({ success: true, user: results[0] });
  });
});

app.listen(5000, () => console.log('Backend jalan di http://localhost:5000'));