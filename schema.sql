CREATE DATABASE IF NOT EXISTS careerpath
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE careerpath;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  user_type ENUM('student', 'job_seeker') NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  preferred_language ENUM('en', 'ta') NOT NULL DEFAULT 'en',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS profiles (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  phone VARCHAR(25),
  location VARCHAR(150),
  education_level VARCHAR(100),
  qualification VARCHAR(150),
  graduation_year SMALLINT UNSIGNED,
  experience_months SMALLINT UNSIGNED DEFAULT 0,
  career_goal VARCHAR(150),
  bio TEXT,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS skills (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name_en VARCHAR(100) NOT NULL,
  name_ta VARCHAR(100),
  category VARCHAR(80) NOT NULL
);

CREATE TABLE IF NOT EXISTS user_skills (
  user_id BIGINT UNSIGNED NOT NULL,
  skill_id BIGINT UNSIGNED NOT NULL,
  proficiency ENUM('beginner', 'intermediate', 'advanced') NOT NULL DEFAULT 'beginner',
  PRIMARY KEY (user_id, skill_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS jobs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  employer VARCHAR(180),
  sector ENUM('government', 'private', 'internship') NOT NULL,
  description TEXT,
  qualification_required TEXT,
  skills_required JSON,
  min_age TINYINT UNSIGNED,
  max_age TINYINT UNSIGNED,
  location VARCHAR(150),
  salary_min DECIMAL(12,2),
  salary_max DECIMAL(12,2),
  application_url VARCHAR(1000),
  source_name VARCHAR(150),
  application_deadline DATE,
  status ENUM('draft', 'published', 'closed') NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_jobs_sector_status_deadline (sector, status, application_deadline)
);

CREATE TABLE IF NOT EXISTS courses (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  provider VARCHAR(150),
  skill_category VARCHAR(100),
  level ENUM('beginner', 'intermediate', 'advanced') DEFAULT 'beginner',
  is_free BOOLEAN NOT NULL DEFAULT TRUE,
  course_url VARCHAR(1000),
  language ENUM('en', 'ta', 'both') DEFAULT 'both'
);

CREATE TABLE IF NOT EXISTS applications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  job_id BIGINT UNSIGNED NOT NULL,
  status ENUM('saved', 'preparing', 'submitted', 'in_review', 'rejected', 'selected')
    NOT NULL DEFAULT 'saved',
  applied_at DATETIME NULL,
  notes TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_job (user_id, job_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
);

-- Starter skill examples; expand and translate as the catalogue grows.
INSERT INTO skills (name_en, name_ta, category) VALUES
('Communication', 'தொடர்புத் திறன்', 'soft_skill'),
('English', 'ஆங்கிலம்', 'language'),
('Python', 'பைதான்', 'technical'),
('JavaScript', 'ஜாவாஸ்கிரிப்ட்', 'technical'),
('HTML and CSS', 'HTML மற்றும் CSS', 'technical'),
('SQL and Databases', 'SQL மற்றும் தரவுத்தளம்', 'technical'),
('Aptitude', 'திறனறிவு', 'exam')
ON DUPLICATE KEY UPDATE name_ta = VALUES(name_ta);
