require('dotenv').config();
const mysql = require('mysql2/promise');

async function testAll() {
    console.log("=== FULL QUERY TEST ===\n");

    const db = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT
    });

    const tests = [
        {
            name: "getJobs",
            query: `SELECT j.*, wg.is_verified as employer_is_verified, u.name as employer_name
                    FROM Jobs j
                    JOIN Users u ON j.work_giver_id = u.id
                    LEFT JOIN WorkGivers wg ON u.id = wg.user_id
                    WHERE j.status IN ("Open", "Filled") AND (j.expiry_date > NOW() OR j.expiry_date IS NULL) 
                    ORDER BY j.created_at DESC`,
            params: []
        },
        {
            name: "getMyJobs (giver1, id=3)",
            query: `SELECT * FROM Jobs WHERE work_giver_id = ? ORDER BY created_at DESC`,
            params: [3]
        },
        {
            name: "applyForJob check",
            query: `SELECT id, status, required_workers FROM Jobs WHERE id = ?`,
            params: [1]
        },
        {
            name: "getApplicationCount (worker id=4)",
            query: `SELECT COUNT(*) as count FROM Applications WHERE worker_id = ?`,
            params: [4]
        },
        {
            name: "getAppliedJobIds (worker id=4)",
            query: `SELECT job_id FROM Applications WHERE worker_id = ? AND status != 'Withdrawn'`,
            params: [4]
        },
        {
            name: "getWorkerAssignments (worker id=4)",
            query: `SELECT a.id as assignment_id, a.status as assignment_status, a.payment_status,
                       j.id as job_id, j.title, j.description, j.location, j.wage_rate, j.wage_type, j.work_date, j.work_time, j.expected_duration, j.required_workers, j.expiry_date,
                       u.name as employer_name, wg.is_verified as employer_is_verified,
                       r.rating_score as received_rating, r.review_text as received_review
                    FROM Assignments a
                    JOIN Jobs j ON a.job_id = j.id
                    JOIN Users u ON j.work_giver_id = u.id
                    LEFT JOIN WorkGivers wg ON u.id = wg.user_id
                    LEFT JOIN Ratings r ON a.id = r.assignment_id AND r.reviewee_id = a.worker_id
                    WHERE a.worker_id = ? AND a.status != 'Cancelled'
                    ORDER BY a.started_at DESC, j.id DESC`,
            params: [4]
        },
        {
            name: "getApplicants (giver id=3)",
            query: `SELECT a.id as application_id, a.status as application_status, a.applied_at,
                       j.id as job_id, j.title as job_title, j.required_workers, j.status as job_status,
                       u.id as worker_id, u.name as worker_name, u.phone as worker_phone,
                       w.location as worker_location, w.bio as worker_bio, w.average_rating,
                       w.is_verified as worker_is_verified,
                       assign.id as assignment_id, assign.status as assignment_status,
                       r.rating_score as given_rating
                    FROM Applications a
                    JOIN Jobs j ON a.job_id = j.id
                    JOIN Users u ON a.worker_id = u.id
                    LEFT JOIN Workers w ON u.id = w.user_id
                    LEFT JOIN Assignments assign ON a.id = assign.application_id
                    LEFT JOIN Ratings r ON assign.id = r.assignment_id
                    WHERE j.work_giver_id = ?
                    ORDER BY j.id, a.applied_at DESC`,
            params: [3]
        },
        {
            name: "getWorkGiverApplicantCount (giver id=3)",
            query: `SELECT COUNT(*) as count FROM Applications a JOIN Jobs j ON a.job_id = j.id WHERE j.work_giver_id = ? AND a.status = 'Pending'`,
            params: [3]
        },
        {
            name: "getHiredCount (giver id=3)",
            query: `SELECT COUNT(*) as count FROM Assignments a JOIN Jobs j ON a.job_id = j.id WHERE j.work_giver_id = ? AND a.status IN ('Pending', 'In Progress') AND j.status NOT IN ('Completed', 'Closed')`,
            params: [3]
        },
        {
            name: "getSavedJobIds (worker id=4)",
            query: `SELECT job_id FROM SavedJobs WHERE worker_id = ?`,
            params: [4]
        },
        {
            name: "getSavedJobs (worker id=4)",
            query: `SELECT j.* FROM Jobs j JOIN SavedJobs s ON j.id = s.job_id WHERE s.worker_id = ? ORDER BY s.created_at DESC`,
            params: [4]
        },
        {
            name: "getNotifications (user id=4)",
            query: `SELECT * FROM Notifications WHERE user_id = ? ORDER BY created_at DESC`,
            params: [4]
        },
        {
            name: "getUnreadCount (user id=4)",
            query: `SELECT COUNT(*) as count FROM Notifications WHERE user_id = ? AND is_read = FALSE`,
            params: [4]
        },
        {
            name: "getVerificationStatus (user id=5)",
            query: `SELECT is_verified, verification_status FROM Users WHERE id = ?`,
            params: [5]
        },
        {
            name: "getWorkerProfile (user id=4)",
            query: `SELECT u.id, u.name, u.email, u.phone, 
                       w.location, w.bio, w.profile_picture_url, 
                       w.average_rating, w.total_reviews, w.is_verified, w.total_earnings
                    FROM Users u
                    LEFT JOIN Workers w ON u.id = w.user_id
                    WHERE u.id = ?`,
            params: [4]
        },
        {
            name: "completeAssignment check (assignment id=4)",
            query: `SELECT a.id, a.worker_id, a.job_id, j.title, u.name as worker_name, j.work_giver_id
                    FROM Assignments a
                    JOIN Jobs j ON a.job_id = j.id
                    JOIN Users u ON a.worker_id = u.id
                    WHERE a.id = ? AND j.work_giver_id = ? AND a.status NOT IN ('Completed', 'Cancelled')`,
            params: [4, 3]
        },
        {
            name: "confirmPayment check (assignment id=6)",
            query: `SELECT a.id, j.wage_rate, j.title, j.work_giver_id
                    FROM Assignments a
                    JOIN Jobs j ON a.job_id = j.id
                    WHERE a.id = ? AND a.worker_id = ? AND a.status = 'Completed' AND a.payment_status = 'Pending'`,
            params: [6, 4]
        }
    ];

    let passed = 0;
    let failed = 0;

    for (const test of tests) {
        try {
            const [result] = await db.query(test.query, test.params);
            console.log(`  ✅ ${test.name} - ${result.length} rows`);
            passed++;
        } catch(e) {
            console.log(`  ❌ ${test.name} FAILED: ${e.message}`);
            failed++;
        }
    }

    console.log(`\n=== RESULTS: ${passed} passed, ${failed} failed out of ${tests.length} tests ===`);
    
    await db.end();
    process.exit(0);
}

testAll().catch(e => { console.error("Fatal:", e); process.exit(1); });
