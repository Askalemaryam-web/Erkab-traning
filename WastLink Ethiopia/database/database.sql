CREATE DATABASE IF NOT EXISTS wastlink_ethiopia
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE wastlink_ethiopia;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(30) NULL,
  role ENUM('customer', 'collector', 'company', 'admin') NOT NULL DEFAULT 'customer',
  password_hash VARCHAR(255) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role_active (role, is_active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS waste_requests (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_id BIGINT UNSIGNED NOT NULL,
  collector_id BIGINT UNSIGNED NULL,
  waste_type VARCHAR(100) NOT NULL,
  description TEXT NULL,
  quantity_estimate DECIMAL(10,2) NULL,
  address VARCHAR(255) NOT NULL,
  requested_for DATETIME NULL,
  photo_path VARCHAR(255) NULL,
  status ENUM('pending', 'accepted', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_requests_customer_status (customer_id, status),
  KEY idx_requests_collector_status (collector_id, status),
  CONSTRAINT fk_requests_customer FOREIGN KEY (customer_id) REFERENCES users (id) ON DELETE RESTRICT,
  CONSTRAINT fk_requests_collector FOREIGN KEY (collector_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS recyclable_materials (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  company_id BIGINT UNSIGNED NOT NULL,
  material_name VARCHAR(120) NOT NULL,
  description TEXT NULL,
  buying_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  price_unit VARCHAR(30) NOT NULL DEFAULT 'kg',
  is_available TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_materials_company_available (company_id, is_available),
  CONSTRAINT fk_materials_company FOREIGN KEY (company_id) REFERENCES users (id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS marketplace_listings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  seller_id BIGINT UNSIGNED NOT NULL,
  material_id BIGINT UNSIGNED NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  price_per_unit DECIMAL(12,2) NOT NULL,
  status ENUM('available', 'reserved', 'sold', 'withdrawn') NOT NULL DEFAULT 'available',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_listings_status_created (status, created_at),
  KEY idx_listings_seller (seller_id),
  CONSTRAINT fk_listings_seller FOREIGN KEY (seller_id) REFERENCES users (id) ON DELETE RESTRICT,
  CONSTRAINT fk_listings_material FOREIGN KEY (material_id) REFERENCES recyclable_materials (id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS financial_transactions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  request_id BIGINT UNSIGNED NULL,
  listing_id BIGINT UNSIGNED NULL,
  transaction_type ENUM('income', 'expense', 'commission') NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'ETB',
  description VARCHAR(255) NOT NULL,
  occurred_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_transactions_user_date (user_id, occurred_at),
  KEY idx_transactions_type_date (transaction_type, occurred_at),
  CONSTRAINT fk_transactions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT,
  CONSTRAINT fk_transactions_request FOREIGN KEY (request_id) REFERENCES waste_requests (id) ON DELETE SET NULL,
  CONSTRAINT fk_transactions_listing FOREIGN KEY (listing_id) REFERENCES marketplace_listings (id) ON DELETE SET NULL
) ENGINE=InnoDB;
