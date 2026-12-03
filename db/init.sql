CREATE DATABASE IF NOT EXISTS microservices_db;
USE microservices_db;

-- provider 'local'  = daftar pakai username dan password (password_hash terisi)
-- provider 'google' = masuk lewat Google/Firebase (firebase_uid dan email terisi)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(30) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NULL,
  email VARCHAR(255) NULL,
  firebase_uid VARCHAR(128) NULL UNIQUE,
  provider ENUM('local', 'google') NOT NULL DEFAULT 'local',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
