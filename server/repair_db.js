require('dotenv').config();
const mysql = require('mysql2/promise');

async function repair() {
    console.log("=== DATABASE REPAIR SCRIPT ===\n");

    const db = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT
    });

    // 1. Add payment_status to Assignments
    try {
        await db.query("ALTER TABLE Assignments ADD COLUMN payment_status ENUM('Pending', 'Received') DEFAULT 'Pending'");
        console.log("✅ Added payment_status to Assignments");
    } catch(e) {
        if (e.message.includes('Duplicate column')) {
            console.log("⏭️  payment_status already exists in Assignments");
        } else {
            console.error("❌ Failed to add payment_status:", e.message);
        }
    }

    // 2. Add total_earnings to Workers
    try {
        await db.query("ALTER TABLE Workers ADD COLUMN total_earnings DECIMAL(10,2) DEFAULT 0.00");
        console.log("✅ Added total_earnings to Workers");
    } catch(e) {
        if (e.message.includes('Duplicate column')) {
            console.log("⏭️  total_earnings already exists in Workers");
        } else {
            console.error("❌ Failed to add total_earnings:", e.message);
        }
    }

    // 3. Add expiry_date to Jobs (if missing)
    try {
        await db.query("ALTER TABLE Jobs ADD COLUMN expiry_date DATETIME NULL");
        console.log("✅ Added expiry_date to Jobs");
    } catch(e) {
        if (e.message.includes('Duplicate column')) {
            console.log("⏭️  expiry_date already exists in Jobs");
        } else {
            console.error("❌ Failed to add expiry_date:", e.message);
        }
    }

    // 4. Add is_verified to Users (if missing)
    try {
        await db.query("ALTER TABLE Users ADD COLUMN is_verified TINYINT(1) DEFAULT 0");
        console.log("✅ Added is_verified to Users");
    } catch(e) {
        if (e.message.includes('Duplicate column')) {
            console.log("⏭️  is_verified already exists in Users");
        } else {
            console.error("❌ Failed to add is_verified:", e.message);
        }
    }

    // 5. Add verification_status to Users (if missing)
    try {
        await db.query("ALTER TABLE Users ADD COLUMN verification_status VARCHAR(50) DEFAULT 'Not Verified'");
        console.log("✅ Added verification_status to Users");
    } catch(e) {
        if (e.message.includes('Duplicate column')) {
            console.log("⏭️  verification_status already exists in Users");
        } else {
            console.error("❌ Failed to add verification_status:", e.message);
        }
    }

    // 6. Add verified_at to Users (if missing)
    try {
        await db.query("ALTER TABLE Users ADD COLUMN verified_at DATETIME NULL");
        console.log("✅ Added verified_at to Users");
    } catch(e) {
        if (e.message.includes('Duplicate column')) {
            console.log("⏭️  verified_at already exists in Users");
        } else {
            console.error("❌ Failed to add verified_at:", e.message);
        }
    }

    // 7. Add is_verified to Workers (if missing)
    try {
        await db.query("ALTER TABLE Workers ADD COLUMN is_verified TINYINT(1) DEFAULT 0");
        console.log("✅ Added is_verified to Workers");
    } catch(e) {
        if (e.message.includes('Duplicate column')) {
            console.log("⏭️  is_verified already exists in Workers");
        } else {
            console.error("❌ Failed to add is_verified:", e.message);
        }
    }

    // 8. Add is_verified to WorkGivers (if missing)
    try {
        await db.query("ALTER TABLE WorkGivers ADD COLUMN is_verified TINYINT(1) DEFAULT 0");
        console.log("✅ Added is_verified to WorkGivers");
    } catch(e) {
        if (e.message.includes('Duplicate column')) {
            console.log("⏭️  is_verified already exists in WorkGivers");
        } else {
            console.error("❌ Failed to add is_verified:", e.message);
        }
    }

    // 9. Create SavedJobs table if missing
    try {
        await db.query(`
            CREATE TABLE IF NOT EXISTS SavedJobs (
                worker_id INT NOT NULL,
                job_id INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (worker_id, job_id),
                FOREIGN KEY (worker_id) REFERENCES Workers(user_id) ON DELETE CASCADE,
                FOREIGN KEY (job_id) REFERENCES Jobs(id) ON DELETE CASCADE
            )
        `);
        console.log("✅ SavedJobs table ensured");
    } catch(e) {
        console.error("❌ SavedJobs:", e.message);
    }

    // 10. Create VerificationRequests table if missing
    try {
        await db.query(`
            CREATE TABLE IF NOT EXISTS VerificationRequests (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                document_type VARCHAR(100),
                document_url VARCHAR(500),
                status VARCHAR(50) DEFAULT 'Pending Review',
                rejection_reason TEXT,
                submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                reviewed_at DATETIME,
                reviewed_by INT,
                FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
            )
        `);
        console.log("✅ VerificationRequests table ensured");
    } catch(e) {
        console.error("❌ VerificationRequests:", e.message);
    }

    // Verify the fix
    console.log("\n=== VERIFICATION ===");
    const [assignCols] = await db.query("SHOW COLUMNS FROM Assignments");
    console.log("Assignments columns:", assignCols.map(c => c.Field).join(', '));
    
    const [workerCols] = await db.query("SHOW COLUMNS FROM Workers");
    console.log("Workers columns:", workerCols.map(c => c.Field).join(', '));

    // Now test the critical query that was failing
    try {
        const [result] = await db.query(`
            SELECT a.id as assignment_id, a.status as assignment_status, a.payment_status,
                   j.id as job_id, j.title, j.description, j.location, j.wage_rate, j.wage_type, j.work_date, j.work_time, j.expected_duration, j.required_workers, j.expiry_date,
                   u.name as employer_name, wg.is_verified as employer_is_verified,
                   r.rating_score as received_rating, r.review_text as received_review
            FROM Assignments a
            JOIN Jobs j ON a.job_id = j.id
            JOIN Users u ON j.work_giver_id = u.id
            LEFT JOIN WorkGivers wg ON u.id = wg.user_id
            LEFT JOIN Ratings r ON a.id = r.assignment_id AND r.reviewee_id = a.worker_id
            WHERE a.worker_id = 4 AND a.status != 'Cancelled'
            ORDER BY a.started_at DESC, j.id DESC
        `);
        console.log(`\n✅ getWorkerAssignments query NOW WORKS - ${result.length} results`);
    } catch(e) {
        console.log(`\n❌ getWorkerAssignments STILL FAILING: ${e.message}`);
    }

    await db.end();
    console.log("\n=== REPAIR COMPLETE ===");
    process.exit(0);
}

repair().catch(e => { console.error("Fatal:", e); process.exit(1); });
