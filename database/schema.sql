-- =============================================
-- HUNGY Database Schema (MySQL)
-- Generated: 2026-12-13
-- =============================================

CREATE DATABASE IF NOT EXISTS hungy_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hungy_db;

-- =============================================
-- Table: users
-- =============================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    reset_token VARCHAR(255) NULL,
    reset_token_expiry DATETIME NULL,
    berat_badan DECIMAL(5,2) NULL,
    tinggi_badan DECIMAL(5,2) NULL,
    usia INT NULL,
    jenis_kelamin ENUM('Laki-laki', 'Perempuan') NULL,
    tingkat_aktivitas DECIMAL(4,2) NULL,
    bmi DECIMAL(5,2) NULL,
    bmr DECIMAL(7,2) NULL,
    tdee DECIMAL(7,2) NULL,
    limit_budget_harian DECIMAL(12,2) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
) ENGINE=InnoDB;

-- =============================================
-- Table: ingredients
-- =============================================
CREATE TABLE ingredients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_bahan VARCHAR(100) NOT NULL,
    kategori VARCHAR(50) NULL,
    satuan VARCHAR(20) DEFAULT 'gram',
    kalori_per_gram DECIMAL(8,4) NOT NULL,
    protein_per_gram DECIMAL(8,4) DEFAULT 0,
    karbo_per_gram DECIMAL(8,4) DEFAULT 0,
    lemak_per_gram DECIMAL(8,4) DEFAULT 0,
    harga_per_gram DECIMAL(10,4) NOT NULL,
    INDEX idx_nama (nama_bahan)
) ENGINE=InnoDB;

-- =============================================
-- Table: recipes
-- =============================================
CREATE TABLE recipes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_resep VARCHAR(150) NOT NULL,
    deskripsi TEXT NULL,
    total_kalori DECIMAL(8,2) NOT NULL,
    protein DECIMAL(8,2) DEFAULT 0,
    karbohidrat DECIMAL(8,2) DEFAULT 0,
    lemak DECIMAL(8,2) DEFAULT 0,
    estimasi_biaya DECIMAL(12,2) NOT NULL,
    langkah_memasak TEXT NOT NULL,
    INDEX idx_kalori (total_kalori),
    INDEX idx_biaya (estimasi_biaya)
) ENGINE=InnoDB;

-- =============================================
-- Table: recipe_ingredients (Pivot Many-to-Many)
-- =============================================
CREATE TABLE recipe_ingredients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    recipe_id INT NOT NULL,
    ingredient_id INT NOT NULL,
    jumlah_gram DECIMAL(8,2) NOT NULL,
    FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
    FOREIGN KEY (ingredient_id) REFERENCES ingredients(id) ON DELETE RESTRICT,
    INDEX idx_recipe (recipe_id),
    INDEX idx_ingredient (ingredient_id)
) ENGINE=InnoDB;

-- =============================================
-- Table: food_logs
-- =============================================
CREATE TABLE food_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    recipe_id INT NULL,
    nama_makanan_custom VARCHAR(150) NULL,
    waktu_makan ENUM('Sarapan', 'Makan Siang', 'Makan Malam', 'Camilan') NOT NULL,
    porsi DECIMAL(5,2) DEFAULT 1,
    total_kalori DECIMAL(8,2) NOT NULL,
    tanggal DATE NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE SET NULL,
    INDEX idx_user_tanggal (user_id, tanggal)
) ENGINE=InnoDB;

-- =============================================
-- Table: expenses
-- =============================================
CREATE TABLE expenses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    tanggal DATE NOT NULL,
    keterangan VARCHAR(255) NOT NULL,
    kategori VARCHAR(50) NOT NULL,
    nominal DECIMAL(12,2) NOT NULL,
    is_overbudget BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_tanggal (user_id, tanggal)
) ENGINE=InnoDB;

-- =============================================
-- Table: meal_reminders
-- =============================================
CREATE TABLE meal_reminders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    label_jadwal VARCHAR(50) NOT NULL,
    jam VARCHAR(5) NOT NULL,
    aktif BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_jam (user_id, jam, aktif)
) ENGINE=InnoDB;

-- =============================================
-- Table: sessions (Express Session Store)
-- =============================================
CREATE TABLE sessions (
    sid VARCHAR(255) NOT NULL PRIMARY KEY,
    sess JSON NOT NULL,
    expire TIMESTAMP(6) NOT NULL,
    INDEX idx_expire (expire)
) ENGINE=InnoDB;
