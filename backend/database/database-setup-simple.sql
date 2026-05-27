-- =====================================================
-- SIMPLE DATABASE SETUP - COPY AND PASTE THIS ENTIRE FILE
-- =====================================================

-- Step 1: Create and use database
CREATE DATABASE IF NOT EXISTS verification_system;
USE verification_system;

-- Step 2: Drop existing tables if they exist
DROP TABLE IF EXISTS verification_logs;
DROP TABLE IF EXISTS corrections;
DROP TABLE IF EXISTS certificates;
DROP TABLE IF EXISTS academic_submissions;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS institutions;

-- Step 3: Create tables
CREATE TABLE institutions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL UNIQUE,
    code VARCHAR(50) NOT NULL UNIQUE,
    type ENUM('UNIVERSITY', 'COLLEGE', 'TECHNICAL', 'SECONDARY') NOT NULL,
    address TEXT,
    contact_email VARCHAR(255),
    contact_phone VARCHAR(20),
    status ENUM('ACTIVE', 'SUSPENDED', 'INACTIVE') DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('STUDENT', 'SCHOOL', 'VERIFIER', 'ADMIN') NOT NULL,
    institution_id INT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    status ENUM('ACTIVE', 'SUSPENDED', 'INACTIVE') DEFAULT 'ACTIVE',
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE SET NULL,
    INDEX idx_role (role),
    INDEX idx_email (email),
    INDEX idx_username (username)
);

CREATE TABLE students (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL UNIQUE,
    institution_id INT NOT NULL,
    student_id VARCHAR(50) NOT NULL UNIQUE,
    national_id VARCHAR(50) UNIQUE,
    date_of_birth DATE NOT NULL,
    gender ENUM('MALE', 'FEMALE', 'OTHER') NOT NULL,
    address TEXT,
    enrollment_date DATE NOT NULL,
    program VARCHAR(255),
    level VARCHAR(100),
    status ENUM('ACTIVE', 'GRADUATED', 'SUSPENDED', 'WITHDRAWN') DEFAULT 'ACTIVE',
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    INDEX idx_student_id (student_id),
    INDEX idx_institution (institution_id)
);

CREATE TABLE academic_submissions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    institution_id INT NOT NULL,
    submitted_by INT NOT NULL,
    academic_year VARCHAR(20) NOT NULL,
    semester VARCHAR(20),
    program VARCHAR(255) NOT NULL,
    level VARCHAR(100) NOT NULL,
    gpa DECIMAL(3,2),
    total_credits INT,
    subjects_data JSON,
    documents_path VARCHAR(500),
    status ENUM('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'NEEDS_CORRECTION') DEFAULT 'PENDING',
    reviewed_by INT NULL,
    review_notes TEXT,
    reviewed_at TIMESTAMP NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE RESTRICT,
    FOREIGN KEY (submitted_by) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_status (status),
    INDEX idx_student (student_id),
    INDEX idx_institution (institution_id)
);

CREATE TABLE certificates (
    id INT PRIMARY KEY AUTO_INCREMENT,
    certificate_id VARCHAR(100) NOT NULL UNIQUE,
    student_id INT NOT NULL,
    institution_id INT NOT NULL,
    academic_submission_id INT NOT NULL,
    certificate_type ENUM('DIPLOMA', 'DEGREE', 'CERTIFICATE', 'TRANSCRIPT') NOT NULL,
    program VARCHAR(255) NOT NULL,
    level VARCHAR(100) NOT NULL,
    gpa DECIMAL(3,2),
    grade VARCHAR(20),
    issue_date DATE NOT NULL,
    expiry_date DATE NULL,
    qr_code_path VARCHAR(500),
    certificate_file_path VARCHAR(500),
    status ENUM('ACTIVE', 'REVOKED', 'EXPIRED') DEFAULT 'ACTIVE',
    issued_by INT NOT NULL,
    revoked_by INT NULL,
    revoke_reason TEXT NULL,
    revoked_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE RESTRICT,
    FOREIGN KEY (institution_id) REFERENCES institutions(id) ON DELETE RESTRICT,
    FOREIGN KEY (academic_submission_id) REFERENCES academic_submissions(id) ON DELETE RESTRICT,
    FOREIGN KEY (issued_by) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (revoked_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_certificate_id (certificate_id),
    INDEX idx_student (student_id),
    INDEX idx_status (status)
);

CREATE TABLE corrections (
    id INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    correction_type ENUM('ACADEMIC', 'CERTIFICATE') NOT NULL,
    reference_id INT NOT NULL COMMENT 'academic_submission_id or certificate_id',
    description TEXT NOT NULL,
    attachment_path VARCHAR(500),
    status ENUM('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED') DEFAULT 'PENDING',
    handled_by INT NULL,
    response_notes TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    handled_at TIMESTAMP NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (handled_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_correction_type (correction_type),
    INDEX idx_status (status),
    INDEX idx_student (student_id)
);

CREATE TABLE verification_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    certificate_id VARCHAR(100) NOT NULL,
    verifier_id INT NULL COMMENT 'NULL for public verification',
    verification_method ENUM('CERTIFICATE_ID', 'QR_CODE') NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    verification_result ENUM('SUCCESS', 'NOT_FOUND', 'REVOKED', 'EXPIRED') NOT NULL,
    verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (verifier_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_certificate (certificate_id),
    INDEX idx_verified_at (verified_at)
);

-- Step 4: Insert sample institutions
INSERT INTO institutions (name, code, type, address, contact_email, contact_phone) VALUES
('University of Technology', 'UTECH', 'UNIVERSITY', '123 University Ave, Capital City', 'info@utech.edu', '+1234567890'),
('National College of Education', 'NCE', 'COLLEGE', '456 College Road, Education City', 'contact@nce.edu', '+0987654321');

-- Step 5: Create performance indexes
CREATE INDEX idx_academic_submissions_status_date ON academic_submissions(status, submitted_at);
CREATE INDEX idx_certificates_issue_date ON certificates(issue_date);
CREATE INDEX idx_corrections_type_status ON corrections(correction_type, status);
CREATE INDEX idx_verification_logs_date ON verification_logs(verified_at);

-- Step 6: Verify setup
SELECT 'Database setup complete!' as Status;
SHOW TABLES;
SELECT * FROM institutions;

-- =====================================================
-- NEXT STEPS:
-- 1. Run: node backend/setup-admin.js (to create admin user)
-- 2. Run: npm run dev (in backend folder)
-- 3. Login with: admin / sura01@KEBE
-- =====================================================
