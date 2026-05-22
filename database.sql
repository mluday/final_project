CREATE DATABASE IF NOT EXISTS exampro_db;
USE exampro_db;

-- 1. Authentication Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('student', 'admin') DEFAULT 'student'
);

-- 2. Student Registry Table
CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    usn VARCHAR(50) NOT NULL UNIQUE,
    phone VARCHAR(15) NOT NULL,
    section VARCHAR(10) NOT NULL,
    dept VARCHAR(50) NOT NULL
);

-- 3. Question Bank Table
CREATE TABLE IF NOT EXISTS questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    text TEXT NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    correct_option INT NOT NULL
);

-- 4. Exam Results Table
CREATE TABLE IF NOT EXISTS results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    correct_answers INT DEFAULT 0,
    wrong_answers INT DEFAULT 0,
    unanswered INT DEFAULT 0,
    total_questions INT DEFAULT 0,
    score_percentage INT DEFAULT 0,
    exam_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional: Insert Default Admin/Student Seed accounts
INSERT INTO users (username, password, role) 
VALUES ('admin', 'admin123', 'admin'), ('student', 'student123', 'student')
ON DUPLICATE KEY UPDATE username=username;
