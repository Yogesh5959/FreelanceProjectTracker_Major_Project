CREATE DATABASE IF NOT EXISTS freelance_db;
USE freelance_db;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    project_title VARCHAR(100) NOT NULL,
    client_name VARCHAR(100) NOT NULL,
    client_mobile VARCHAR(25) DEFAULT '',
    client_email VARCHAR(100) DEFAULT '',
    client_address TEXT,
    total_amount DECIMAL(12, 2) NOT NULL,
    amount_paid DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    starting_date DATE NOT NULL,
    deadline DATE NOT NULL,
    project_status VARCHAR(20) NOT NULL DEFAULT 'Not Started',
    description TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS deleted_projects (
    history_id INT AUTO_INCREMENT PRIMARY KEY,
    original_id INT NOT NULL,
    user_id INT NOT NULL,
    project_title VARCHAR(150) NOT NULL,
    client_name VARCHAR(100) NOT NULL,
    client_mobile VARCHAR(25) DEFAULT '',
    client_email VARCHAR(100) DEFAULT '',
    client_address TEXT,
    total_amount DECIMAL(12, 2) NOT NULL,
    amount_paid DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    starting_date DATE NOT NULL,
    deadline DATE NOT NULL,
    project_status VARCHAR(30) NOT NULL,
    description TEXT,
    deleted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS amount_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    user_id INT NOT NULL,
    project_title VARCHAR(150) NOT NULL,
    client_name VARCHAR(100) NOT NULL,
    previous_amount DECIMAL(12, 2) NOT NULL,
    new_amount DECIMAL(12, 2) NOT NULL,
    total_amount DECIMAL(12, 2) NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
