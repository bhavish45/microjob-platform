require('dotenv').config();
const mysql = require('mysql2/promise');

async function diagnose() {
    console.log("=== DATABASE DIAGNOSTICS ===\n");
    console.log("Connection config:", {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD ? '***SET***' : '***MISSING***',
        database: process.env.DB_NAME,
        port: process.env.DB_PORT
    });

    let db;
    try {
        db = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT
        });
        console.log("\n✅ Database connection SUCCESS\n");
    } catch(e) {
        console.error("\n❌ Database connection FAILED:", e.message);
        process.exit(1);
    }

    // Check all tables exist
    console.log("=== TABLE CHECK ===");
    const requiredTables = ['Users', 'UserRoles', 'Workers', 'WorkGivers', 'Jobs', 'Skills', 'WorkerSkills', 'JobSkills', 'Applications', 'Assignments', 'WorkHistory', 'Ratings', 'Notifications', 'SavedJobs', 'VerificationRequests'];
    
    const [tables] = await db.query("SHOW TABLES");
    const tableNames = tables.map(t => Object.values(t)[0]);
    console.log("Existing tables:", tableNames);
    
    for (const t of requiredTables) {
        if (tableNames.includes(t)) {
            console.log(`  ✅ ${t}`);
        } else {
            console.log(`  ❌ ${t} MISSING!`);
        }
    }

    // Check table schemas for critical columns
    console.log("\n=== COLUMN CHECK ===");
    
    try {
        const [cols] = await db.query("SHOW COLUMNS FROM Assignments");
        const colNames = cols.map(c => c.Field);
        console.log("Assignments columns:", colNames);
        if (!colNames.includes('payment_status')) console.log("  ❌ payment_status column MISSING!");
        else console.log("  ✅ payment_status exists");
    } catch(e) {
        console.log("  ❌ Cannot read Assignments table:", e.message);
    }

    try {
        const [cols] = await db.query("SHOW COLUMNS FROM Users");
        const colNames = cols.map(c => c.Field);
        console.log("Users columns:", colNames);
        if (!colNames.includes('is_verified')) console.log("  ❌ is_verified column MISSING!");
        else console.log("  ✅ is_verified exists");
        if (!colNames.includes('verification_status')) console.log("  ❌ verification_status column MISSING!");
        else console.log("  ✅ verification_status exists");
    } catch(e) {
        console.log("  ❌ Cannot read Users table:", e.message);
    }

    try {
        const [cols] = await db.query("SHOW COLUMNS FROM Workers");
        const colNames = cols.map(c => c.Field);
        console.log("Workers columns:", colNames);
        if (!colNames.includes('is_verified')) console.log("  ❌ is_verified column MISSING!");
        else console.log("  ✅ is_verified exists");
        if (!colNames.includes('total_earnings')) console.log("  ❌ total_earnings column MISSING!");
        else console.log("  ✅ total_earnings exists");
    } catch(e) {
        console.log("  ❌ Cannot read Workers table:", e.message);
    }

    try {
        const [cols] = await db.query("SHOW COLUMNS FROM WorkGivers");
        const colNames = cols.map(c => c.Field);
        console.log("WorkGivers columns:", colNames);
        if (!colNames.includes('is_verified')) console.log("  ❌ is_verified column MISSING!");
        else console.log("  ✅ is_verified exists");
    } catch(e) {
        console.log("  ❌ Cannot read WorkGivers table:", e.message);
    }

    try {
        const [cols] = await db.query("SHOW COLUMNS FROM Jobs");
        const colNames = cols.map(c => c.Field);
        console.log("Jobs columns:", colNames);
        if (!colNames.includes('expiry_date')) console.log("  ❌ expiry_date column MISSING!");
        else console.log("  ✅ expiry_date exists");
    } catch(e) {
        console.log("  ❌ Cannot read Jobs table:", e.message);
    }

    // Check data counts
    console.log("\n=== DATA COUNTS ===");
    const countTables = ['Users', 'Workers', 'WorkGivers', 'Jobs', 'Applications', 'Assignments', 'Ratings', 'Notifications', 'SavedJobs'];
    for (const t of countTables) {
        try {
            const [rows] = await db.query(`SELECT COUNT(*) as cnt FROM ${t}`);
            console.log(`  ${t}: ${rows[0].cnt} rows`);
        } catch(e) {
            console.log(`  ${t}: ERROR - ${e.message}`);
        }
    }

    // Check actual data
    console.log("\n=== USERS ===");
    const [users] = await db.query('SELECT id, name, email, active_role, is_verified, verification_status FROM Users');
    console.table(users);

    console.log("\n=== JOBS ===");
    const [jobs] = await db.query('SELECT id, title, status, work_giver_id, work_date, expiry_date, required_workers FROM Jobs');
    console.table(jobs);

    console.log("\n=== APPLICATIONS ===");
    const [apps] = await db.query('SELECT * FROM Applications');
    console.table(apps);

    console.log("\n=== ASSIGNMENTS ===");
    try {
        const [assigns] = await db.query('SELECT * FROM Assignments');
        console.table(assigns);
    } catch(e) {
        console.log("Error:", e.message);
    }

    console.log("\n=== WORKERS ===");
    const [workers] = await db.query('SELECT * FROM Workers');
    console.table(workers);

    console.log("\n=== WORKGIVERS ===");
    const [wg] = await db.query('SELECT * FROM WorkGivers');
    console.table(wg);

    // Test critical queries used in the controllers
    console.log("\n=== TESTING CRITICAL QUERIES ===");
    
    // Test getJobs query
    try {
        const [result] = await db.query(`
            SELECT j.*, wg.is_verified as employer_is_verified, u.name as employer_name
            FROM Jobs j
            JOIN Users u ON j.work_giver_id = u.id
            LEFT JOIN WorkGivers wg ON u.id = wg.user_id
            WHERE j.status IN ("Open", "Filled") AND (j.expiry_date > NOW() OR j.expiry_date IS NULL) 
            ORDER BY j.created_at DESC
        `);
        console.log(`  ✅ getJobs query works - ${result.length} results`);
    } catch(e) {
        console.log(`  ❌ getJobs query FAILED: ${e.message}`);
    }

    // Test getWorkerAssignments query (for user 4, worker2)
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
        console.log(`  ✅ getWorkerAssignments query works - ${result.length} results`);
    } catch(e) {
        console.log(`  ❌ getWorkerAssignments query FAILED: ${e.message}`);
    }

    // Test getApplicants query
    try {
        const [result] = await db.query(`
            SELECT a.id as application_id, a.status as application_status, a.applied_at,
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
            WHERE j.work_giver_id = 3
            ORDER BY j.id, a.applied_at DESC
        `);
        console.log(`  ✅ getApplicants query works - ${result.length} results`);
    } catch(e) {
        console.log(`  ❌ getApplicants query FAILED: ${e.message}`);
    }

    await db.end();
    console.log("\n=== DIAGNOSTICS COMPLETE ===");
    process.exit(0);
}

diagnose().catch(e => { console.error("Fatal:", e); process.exit(1); });
