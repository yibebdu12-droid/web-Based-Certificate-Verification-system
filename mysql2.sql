CREATE DATABASE IF NOT EXISTS certificate_system;
USE certificate_system;

-- Certificates table
CREATE TABLE IF NOT EXISTS certificates (
 id INT AUTO_INCREMENT PRIMARY KEY,
 certificate_id VARCHAR(100) UNIQUE NOT NULL,
 student_id VARCHAR(100),
 student_name VARCHAR(100),
 course VARCHAR(100),
 institution_id VARCHAR(100),
 issue_date DATE,
 status VARCHAR(50) DEFAULT 'valid',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Students table
CREATE TABLE IF NOT EXISTS students (
 id INT AUTO_INCREMENT PRIMARY KEY,
 student_id VARCHAR(100) UNIQUE NOT NULL,
 student_name VARCHAR(100),
 email VARCHAR(100),
 institution_id VARCHAR(100),
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Correction requests table
CREATE TABLE IF NOT EXISTS correction_requests (
 id INT AUTO_INCREMENT PRIMARY KEY,
 correction_id VARCHAR(100) UNIQUE NOT NULL,
 certificate_id VARCHAR(100),
 student_id VARCHAR(100),
 description TEXT,
 status VARCHAR(50) DEFAULT 'pending',
 admin_response TEXT,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Institutions table
CREATE TABLE IF NOT EXISTS institutions (
 id INT AUTO_INCREMENT PRIMARY KEY,
 institution_id VARCHAR(100) UNIQUE NOT NULL,
 institution_name VARCHAR(200),
 email VARCHAR(100),
 status VARCHAR(50) DEFAULT 'pending',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 approved_at TIMESTAMP NULL
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
 id INT AUTO_INCREMENT PRIMARY KEY,
 user_id VARCHAR(100) UNIQUE NOT NULL,
 username VARCHAR(100),
 email VARCHAR(100),
 role VARCHAR(50),
 status VARCHAR(50) DEFAULT 'active',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 revoked_at TIMESTAMP NULL
);

-- Verification logs table
CREATE TABLE IF NOT EXISTS verification_logs (
 id INT AUTO_INCREMENT PRIMARY KEY,
 certificate_id VARCHAR(100),
 verified_by VARCHAR(100),
 verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 result VARCHAR(50)
);

-- Sample data
INSERT INTO certificates (student_id, student_name, course, certificate_id, issue_date, institution_id, status)
VALUES 
('STU001', 'John Doe', 'Web Development', 'CERT12345', '2026-03-06', 'INST001', 'valid'),
('STU001', 'John Doe', 'BSc in Information System', '1508257', '2025-01-15', 'INST001', 'valid'),
('STU001', 'John Doe', 'Cisco Networking', '1507816', '2025-02-20', 'INST001', 'pending');

INSERT INTO students (student_id, student_name, email, institution_id)
VALUES ('STU001', 'John Doe', 'john.doe@example.com', 'INST001');

INSERT INTO institutions (institution_id, institution_name, email, status)
VALUES 
('INST001', 'Tech University', 'admin@techuni.edu', 'approved'),
('INST002', 'Business College', 'admin@bizcollege.edu', 'pending'),
('INST003', 'Science Academy', 'admin@scienceacad.edu', 'pending');

INSERT INTO users (user_id, username, email, role, status)
VALUES 
('USER001', 'admin_john', 'admin@techuni.edu', 'admin', 'active'),
('USER002', 'ministry_jane', 'jane@ministry.gov', 'ministry', 'active'),
('USER003', 'org_verifier', 'verify@org.com', 'organization', 'active');

SELECT * FROM certificates;
 