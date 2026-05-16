-- Example MySQL schema for the Banking System demo
-- Import this into MySQL or XAMPP phpMyAdmin to create the sample database.

CREATE DATABASE IF NOT EXISTS banking_system;
USE banking_system;

DROP TABLE IF EXISTS accounts;
CREATE TABLE accounts (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  type ENUM('Savings','Checking') NOT NULL,
  balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DROP TABLE IF EXISTS bills;
CREATE TABLE bills (
  id VARCHAR(16) NOT NULL PRIMARY KEY,
  company VARCHAR(128) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  due_date DATE DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO accounts (id, name, type, balance) VALUES
('AC1001', 'Alice Johnson', 'Savings', 8500.50),
('AC1002', 'Brian Lee', 'Checking', 2400.00),
('AC1003', 'Chloe Martinez', 'Savings', 12300.25);

INSERT INTO bills (id, company, amount, due_date) VALUES
('B001', 'Electric Company', 95.75, '2026-06-05'),
('B002', 'Internet Provider', 65.00, '2026-06-10'),
('B003', 'Phone Service', 49.99, '2026-06-15');
