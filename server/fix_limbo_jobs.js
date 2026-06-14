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
        
        // Find jobs where at least one assignment is Completed, and ZERO assignments are Pending/InProgress
        const [jobs] = await db.query('SELECT id, title, status FROM Jobs');
        for (let job of jobs) {
            const [activeAssigns] = await db.query('SELECT COUNT(*) as count FROM Assignments WHERE job_id = ? AND status NOT IN ("Completed", "Cancelled")', [job.id]);
            const [completedAssigns] = await db.query('SELECT COUNT(*) as count FROM Assignments WHERE job_id = ? AND status = "Completed"', [job.id]);
            
            if (activeAssigns[0].count === 0 && completedAssigns[0].count > 0 && job.status !== 'Completed') {
                await db.query('UPDATE Jobs SET status = "Completed" WHERE id = ?', [job.id]);
                console.log(`Force updated job ${job.id} to Completed (Title: ${job.title})`);
            }
        }
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
})();
