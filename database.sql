CREATE DATABASE IF NOT EXISTS microjob;
USE microjob;

CREATE TABLE Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    active_role ENUM('Worker', 'Work Giver', 'Admin') DEFAULT 'Worker',
    gender ENUM('Male', 'Female') DEFAULT 'Male' NOT NULL,
    dob DATE,
    is_verified BOOLEAN DEFAULT FALSE,
    verification_status ENUM('Not Verified', 'Pending Review', 'Verified', 'Rejected') DEFAULT 'Not Verified',
    verified_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE UserRoles (
    user_id INT,
    role ENUM('Worker', 'Work Giver', 'Admin'),
    PRIMARY KEY (user_id, role),
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

CREATE TABLE Workers (
    user_id INT PRIMARY KEY,
    location VARCHAR(255),
    average_rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    bio TEXT,
    profile_picture_url VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

CREATE TABLE WorkGivers (
    user_id INT PRIMARY KEY,
    company_name VARCHAR(255),
    location VARCHAR(255),
    average_rating DECIMAL(3, 2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

CREATE TABLE Skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(100)
);

CREATE TABLE WorkerSkills (
    worker_id INT,
    skill_id INT,
    PRIMARY KEY (worker_id, skill_id),
    FOREIGN KEY (worker_id) REFERENCES Workers(user_id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES Skills(id) ON DELETE CASCADE
);

CREATE TABLE Jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    work_giver_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    wage_rate DECIMAL(10, 2) NOT NULL,
    wage_type ENUM('Hourly', 'Daily', 'Fixed') DEFAULT 'Fixed',
    location VARCHAR(255) NOT NULL,
    work_date DATE,
    work_time TIME,
    expected_duration VARCHAR(100),
    required_workers INT DEFAULT 1,
    status ENUM('Open', 'Filled', 'Expired', 'Closed', 'Cancelled') DEFAULT 'Open',
    expiry_date DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (work_giver_id) REFERENCES WorkGivers(user_id) ON DELETE CASCADE
);

CREATE TABLE JobSkills (
    job_id INT,
    skill_id INT,
    PRIMARY KEY (job_id, skill_id),
    FOREIGN KEY (job_id) REFERENCES Jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES Skills(id) ON DELETE CASCADE
);

CREATE TABLE Applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT NOT NULL,
    worker_id INT NOT NULL,
    status ENUM('Pending', 'Shortlisted', 'Accepted', 'Rejected', 'Withdrawn') DEFAULT 'Pending',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES Jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (worker_id) REFERENCES Workers(user_id) ON DELETE CASCADE,
    UNIQUE KEY (job_id, worker_id)
);

CREATE TABLE Assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    application_id INT NOT NULL UNIQUE,
    job_id INT NOT NULL,
    worker_id INT NOT NULL,
    status ENUM('Pending', 'In Progress', 'Completed', 'Cancelled') DEFAULT 'Pending',
    started_at DATETIME,
    completed_at DATETIME,
    FOREIGN KEY (application_id) REFERENCES Applications(id) ON DELETE CASCADE,
    FOREIGN KEY (job_id) REFERENCES Jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (worker_id) REFERENCES Workers(user_id) ON DELETE CASCADE
);

CREATE TABLE WorkHistory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    worker_id INT NOT NULL,
    assignment_id INT NOT NULL,
    work_giver_id INT NOT NULL,
    job_title VARCHAR(255),
    completed_at DATETIME,
    FOREIGN KEY (worker_id) REFERENCES Workers(user_id) ON DELETE CASCADE,
    FOREIGN KEY (assignment_id) REFERENCES Assignments(id) ON DELETE CASCADE,
    FOREIGN KEY (work_giver_id) REFERENCES WorkGivers(user_id) ON DELETE CASCADE
);

CREATE TABLE Ratings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    reviewer_id INT NOT NULL,
    reviewee_id INT NOT NULL,
    rating_score INT CHECK (rating_score BETWEEN 1 AND 5),
    review_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (assignment_id) REFERENCES Assignments(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewer_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewee_id) REFERENCES Users(id) ON DELETE CASCADE
);

CREATE TABLE Notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

CREATE TABLE SavedJobs (
    worker_id INT NOT NULL,
    job_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (worker_id, job_id),
    FOREIGN KEY (worker_id) REFERENCES Workers(user_id) ON DELETE CASCADE,
    FOREIGN KEY (job_id) REFERENCES Jobs(id) ON DELETE CASCADE
);

CREATE TABLE Favorites (
    worker_id INT NOT NULL,
    work_giver_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (worker_id, work_giver_id),
    FOREIGN KEY (worker_id) REFERENCES Workers(user_id) ON DELETE CASCADE,
    FOREIGN KEY (work_giver_id) REFERENCES WorkGivers(user_id) ON DELETE CASCADE
);

CREATE TABLE ActivityLogs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(255) NOT NULL,
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE SET NULL
);

CREATE TABLE VerificationRequests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    document_type VARCHAR(100) NOT NULL,
    document_url VARCHAR(500) NOT NULL,
    status ENUM('Pending Review', 'Verified', 'Rejected') DEFAULT 'Pending Review',
    rejection_reason TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at DATETIME,
    reviewed_by INT,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewed_by) REFERENCES Users(id) ON DELETE SET NULL
);

-- Indexing for performance
CREATE INDEX idx_jobs_status ON Jobs(status);
CREATE INDEX idx_jobs_location ON Jobs(location);
CREATE INDEX idx_workers_location ON Workers(location);
