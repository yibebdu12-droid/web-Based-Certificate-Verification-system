-- Run this once in MySQL Workbench to add profile photo support
USE verification_system;

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS profile_photo VARCHAR(500) NULL AFTER phone;
