const mysql = require('mysql2/promise');
require('dotenv').config();
(async () => {
    try {
        const db = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });
        
        // Find jobs where all assignments are completed
        const [jobs] = await db.query('SELECT id, status, required_workers FROM Jobs');
        for (let job of jobs) {
            const [assignments] = await db.query('SELECT COUNT(*) as count FROM Assignments WHERE job_id = ? AND status = "Completed"', [job.id]);
            if (assignments[0].count > 0 && assignments[0].count >= job.required_workers) {
                await db.query('UPDATE Jobs SET status = "Completed" WHERE id = ?', [job.id]);
                console.log(`Updated job ${job.id} to Completed`);
            }
        }
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
})();
