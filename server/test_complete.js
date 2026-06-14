require('dotenv').config();
const mysql = require('mysql2/promise');

async function testComplete() {
    const db = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        await db.query('START TRANSACTION');

        // Step 1: Find the assignment
        const [info] = await db.query(`
            SELECT a.id, a.worker_id, a.job_id, j.title, u.name as worker_name, j.work_giver_id
            FROM Assignments a
            JOIN Jobs j ON a.job_id = j.id
            JOIN Users u ON a.worker_id = u.id
            WHERE a.id = 9 AND j.work_giver_id = 3 AND a.status NOT IN ('Completed', 'Cancelled')
        `);
        console.log("Step 1 - Assignment info:", info);

        if (info.length === 0) {
            console.log("No eligible assignment found. Already completed or cancelled?");
            await db.query('ROLLBACK');
            await db.end();
            process.exit(0);
        }

        // Step 2: Mark as completed
        await db.query("UPDATE Assignments SET status = 'Completed', completed_at = NOW() WHERE id = 9");
        console.log("Step 2 - Marked as completed: OK");

        // Step 3: Insert rating
        console.log("Step 3 - Inserting rating...");
        await db.query(
            "INSERT INTO Ratings (assignment_id, reviewer_id, reviewee_id, rating_score, review_text) VALUES (?, ?, ?, ?, ?)",
            [9, 3, 1, 4, 'Good work']
        );
        console.log("Step 3 - Rating inserted: OK");

        // Step 4: Update worker stats (this is the tricky one)
        console.log("Step 4 - Updating worker stats...");
        await db.query(`
            INSERT INTO Workers (user_id, total_reviews, average_rating)
            VALUES (?, 1, ?)
            ON DUPLICATE KEY UPDATE 
                total_reviews = (SELECT COUNT(*) FROM Ratings WHERE reviewee_id = ?),
                average_rating = (SELECT AVG(rating_score) FROM Ratings WHERE reviewee_id = ?)
        `, [1, 4, 1, 1]);
        console.log("Step 4 - Worker stats updated: OK");

        // Step 5: Check pending
        const [pending] = await db.query(
            "SELECT COUNT(*) as count FROM Assignments WHERE job_id = 2 AND status NOT IN ('Completed', 'Cancelled')"
        );
        console.log("Step 5 - Pending assignments for job:", pending[0].count);

        // Step 6: Insert notification
        await db.query(
            "INSERT INTO Notifications (user_id, title, message) VALUES (?, ?, ?)",
            [1, 'Job Completed', 'Test notification']
        );
        console.log("Step 6 - Notification inserted: OK");

        console.log("\n✅ ALL STEPS PASSED!");

    } catch(e) {
        console.error("\n❌ FAILED at:", e.message);
        console.error("SQL State:", e.sqlState);
        console.error("Code:", e.code);
        console.error("SQL:", e.sql);
    }

    await db.query('ROLLBACK');
    console.log("\n(All changes rolled back - this was a test)");
    await db.end();
    process.exit(0);
}

testComplete();
