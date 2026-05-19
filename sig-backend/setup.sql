-- ============================================
-- SETUP DATABASE SIG KULINER BALI
-- Jalankan script ini di MySQL / phpMyAdmin
-- ============================================

CREATE DATABASE IF NOT EXISTS `sig-bali`;
USE `sig-bali`;

-- 1. TABEL RUMPUN KULINER
CREATE TABLE IF NOT EXISTS category_groups (
  id   INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);

-- 2. TABEL KATEGORI
CREATE TABLE IF NOT EXISTS categories (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  name     VARCHAR(100) NOT NULL,
  icon_url VARCHAR(255) DEFAULT NULL,
  color    VARCHAR(20)  DEFAULT '#3b82f6',
  group_id INT,
  FOREIGN KEY (group_id) REFERENCES category_groups(id)
);

-- 3. TABEL TITIK LOKASI
CREATE TABLE IF NOT EXISTS points (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name        VARCHAR(150) NOT NULL,
  address     TEXT,
  latitude    DECIMAL(10, 7) NOT NULL,
  longitude   DECIMAL(10, 7) NOT NULL,
  metadata    JSON,
  image_url   VARCHAR(255) DEFAULT NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- 4. TABEL MENU ITEM PER RESTORAN
CREATE TABLE IF NOT EXISTS menu_items (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  point_id INT NOT NULL,
  nama     VARCHAR(150) NOT NULL,
  deskripsi TEXT,
  harga    VARCHAR(50),
  kategori VARCHAR(100),
  FOREIGN KEY (point_id) REFERENCES points(id) ON DELETE CASCADE
);

-- 5. TABEL USER ADMIN
CREATE TABLE IF NOT EXISTS users (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL
);

-- ============================================
-- ISI DATA MASTER (Rumpun & Kategori)
-- ============================================

INSERT INTO category_groups (name) VALUES
  ('Coffee Shop'),
  ('Restoran & Rumah Makan'),
  ('Jajanan & Dessert'),
  ('Bar & Healthy Drinks');

-- group_id mengacu ke urutan di atas (1=Coffee, 2=Restoran, 3=Jajanan, 4=Bar)
INSERT INTO categories (name, color, group_id) VALUES
  ('Specialty Coffee',  '#6F4E37', 1),
  ('Bakery & Kafe',     '#D97706', 1),
  ('Fine Dining',       '#7C3AED', 2),
  ('Warung Lokal',      '#16A34A', 2),
  ('Gelato & Dessert',  '#EC4899', 3),
  ('Healthy Drinks',    '#0891B2', 4);

-- ============================================
-- USER ADMIN DEFAULT
-- Ganti password setelah login pertama!
-- ============================================

INSERT INTO users (username, password) VALUES ('admin', 'admin123');

-- ============================================
-- DATA LOKASI KULINER (Points)
-- category_id: 1=Specialty Coffee, 2=Bakery&Kafe
--              3=Fine Dining, 4=Warung Lokal
--              5=Gelato&Dessert, 6=Healthy Drinks
-- ============================================

INSERT INTO points (category_id, name, address, latitude, longitude, metadata, image_url) VALUES

-- === SPECIALTY COFFEE (cat 1) ===
(1, 'Seniman Coffee Studio',
  'Jl. Sriwedari No.5, Ubud, Gianyar',
  -8.5051, 115.2638,
  '{"fasilitas":"Coworking, AC, Live Music","signature":"Seniman Blend Espresso","biji_utama":"Kintamani Arabica","jam_operasional":"07.00 - 23.00","kisaran_harga":"Rp35.000 - Rp75.000","wifi":"Ya"}',
  'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&q=80'),

(1, 'Revolver Espresso',
  'Jl. Kayu Aya Gang 51, Seminyak, Badung',
  -8.6836, 115.1598,
  '{"fasilitas":"Dine-in, Takeaway","signature":"Magic Coffee","biji_utama":"Australia Blend","jam_operasional":"07.00 - 17.00","kisaran_harga":"Rp40.000 - Rp80.000","wifi":"Ya"}',
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80'),

(1, 'Anomali Coffee Seminyak',
  'Jl. Laksmana No.52, Seminyak, Badung',
  -8.6905, 115.1621,
  '{"fasilitas":"AC, Sofa, Parkir Luas","signature":"Flores Pour Over","biji_utama":"Flores Bajawa","jam_operasional":"08.00 - 22.00","kisaran_harga":"Rp30.000 - Rp65.000","wifi":"Ya"}',
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80'),

-- === BAKERY & KAFE (cat 2) ===
(2, 'Monsieur Spoon Canggu',
  'Jl. Pantai Berawa No.46, Canggu, Badung',
  -8.6487, 115.1373,
  '{"fasilitas":"Outdoor, AC, Parkir","signature":"Kouign Amann","biji_utama":"French Roast Blend","jam_operasional":"06.30 - 21.00","kisaran_harga":"Rp45.000 - Rp120.000","wifi":"Ya"}',
  'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&q=80'),

(2, 'Bali Buda Ubud',
  'Jl. Jembawan No.1, Ubud, Gianyar',
  -8.5068, 115.2621,
  '{"fasilitas":"Toko, Kafe, Delivery","signature":"Granola Bowl","biji_utama":"Organic Local Blend","jam_operasional":"07.00 - 21.00","kisaran_harga":"Rp35.000 - Rp95.000","wifi":"Ya"}',
  'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&q=80'),

-- === FINE DINING (cat 3) ===
(3, 'Locavore Ubud',
  'Jl. Dewisita No.10, Ubud, Gianyar',
  -8.5096, 115.2635,
  '{"view":"Garden View","kapasitas":"40 Tamu","halal_status":"Pork Served","menu_andalan":"Seasonal Tasting Menu","kisaran_harga":"Rp600.000 - Rp1.200.000","reservasi":"Wajib"}',
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80'),

(3, 'Metis Restaurant',
  'Jl. Petitenget No.1000, Seminyak, Badung',
  -8.6817, 115.1600,
  '{"view":"Garden & Pool View","kapasitas":"150 Tamu","halal_status":"Pork Served","menu_andalan":"Bouillabaisse & Duck Confit","kisaran_harga":"Rp350.000 - Rp800.000","reservasi":"Disarankan"}',
  'https://images.unsplash.com/photo-1544148103-0773bf10d330?w=800&q=80'),

(3, 'Single Fin Uluwatu',
  'Jl. Labuansait, Pecatu, Badung',
  -8.8296, 115.0856,
  '{"view":"Cliff & Ocean View","kapasitas":"200 Tamu","halal_status":"Pork Served","menu_andalan":"Fish & Chips, Burger","kisaran_harga":"Rp100.000 - Rp350.000","reservasi":"Tidak Perlu"}',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80'),

-- === WARUNG LOKAL (cat 4) ===
(4, 'Warung Babi Guling Ibu Oka',
  'Jl. Tegal Sari No.2, Ubud, Gianyar',
  -8.5073, 115.2613,
  '{"view":"Indoor Sederhana","kapasitas":"60 Tamu","halal_status":"Non-Halal (Babi)","menu_andalan":"Babi Guling Campur","kisaran_harga":"Rp40.000 - Rp80.000","reservasi":"Tidak Perlu"}',
  'https://images.unsplash.com/photo-1544025162-d76538671a04?w=800&q=80'),

(4, 'Warung Mak Beng',
  'Jl. Hang Tuah No.45, Sanur, Denpasar',
  -8.6987, 115.2603,
  '{"view":"Pinggir Jalan","kapasitas":"50 Tamu","halal_status":"Halal","menu_andalan":"Ikan Goreng & Kuah Pindang","kisaran_harga":"Rp35.000 - Rp70.000","reservasi":"Tidak Perlu"}',
  'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80'),

(4, 'Nasi Ayam Bu Mangku',
  'Jl. Raya Kedewatan, Ubud, Gianyar',
  -8.4746, 115.2398,
  '{"view":"Sawah","kapasitas":"40 Tamu","halal_status":"Halal","menu_andalan":"Nasi Ayam Betutu","kisaran_harga":"Rp25.000 - Rp55.000","reservasi":"Tidak Perlu"}',
  'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=800&q=80'),

-- === GELATO & DESSERT (cat 5) ===
(5, 'Gaya Gelato Ubud',
  'Jl. Dewisita No.1, Ubud, Gianyar',
  -8.5064, 115.2634,
  '{"varian_rasa":"40 Rasa Italia & Lokal","best_flavor":"Pistachio & Salak","tipe_bahan":"Impor & Buah Lokal Bali","bebas_gluten":"Tersedia","kisaran_harga":"Rp30.000 - Rp60.000","take_away":"Tersedia"}',
  'https://images.unsplash.com/photo-1488900128323-21503983a07e?w=800&q=80'),

(5, 'Kembang Kopi Dessert Bar',
  'Jl. Oberoi No.18, Seminyak, Badung',
  -8.6872, 115.1588,
  '{"varian_rasa":"25 Varian","best_flavor":"Kopi Luwak Gelato","tipe_bahan":"Bahan Lokal Bali","bebas_gluten":"Sebagian","kisaran_harga":"Rp35.000 - Rp75.000","take_away":"Tersedia"}',
  'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800&q=80'),

-- === HEALTHY DRINKS (cat 6) ===
(6, 'The Shady Shack',
  'Jl. Tanah Barak No.6, Canggu, Badung',
  -8.6494, 115.1379,
  '{"tipe_minuman":"Cold Pressed Juice, Smoothie Bowl","vegan_friendly":"Ya","signature":"Green Goddess Juice","detox_package":"Tersedia 1 & 3 Hari","kisaran_harga":"Rp55.000 - Rp130.000","live_music":"Tidak"}',
  'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=800&q=80'),

(6, 'Peloton Supershop',
  'Jl. Raya Pantai Berawa, Canggu, Badung',
  -8.6498, 115.1368,
  '{"tipe_minuman":"Superfood Latte, Kombucha","vegan_friendly":"Ya","signature":"Matcha Latte & Acai Bowl","detox_package":"Tidak","kisaran_harga":"Rp60.000 - Rp120.000","live_music":"Tidak"}',
  'https://images.unsplash.com/photo-1490567674184-9dc7a1c0f1a9?w=800&q=80');
