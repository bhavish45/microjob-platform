const mysql = require('mysql2/promise');
require('dotenv').config();

async function alterDb() {
    try {
        const db = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log("Connected to DB, running verification alters...");
        
        // 1. Add verification fields to Users
        try {
            await db.query("ALTER TABLE Users ADD COLUMN is_verified BOOLEAN DEFAULT FALSE;");
            console.log("Added is_verified to Users");
        } catch (e) {
            console.log("Skipped is_verified in Users, probably exists");
        }

        try {
            await db.query("ALTER TABLE Users ADD COLUMN verification_status ENUM('Not Verified', 'Pending Review', 'Verified', 'Rejected') DEFAULT 'Not Verified';");
            console.log("Added verification_status to Users");
        } catch (e) {
            console.log("Skipped verification_status in Users, probably exists");
        }

        try {
            await db.query("ALTER TABLE Users ADD COLUMN verified_at DATETIME;");
            console.log("Added verified_at to Users");
        } catch (e) {
            console.log("Skipped verified_at in Users, probably exists");
        }

        // 2. Create VerificationRequests table
        try {
            await db.query(`
                CREATE TABLE IF NOT EXISTS VerificationRequests (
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
            `);
            console.log("Created VerificationRequests table");
        } catch (e) {
            console.error("Error creating VerificationRequests table:", e);
        }

        console.log("Done!");
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
alterDb();
