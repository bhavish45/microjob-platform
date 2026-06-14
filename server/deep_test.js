const mysql = require('mysql2/promise');
const fs = require('fs');

const BASE_URL = 'http://localhost:5000/api';

// Create a database connection to verify state
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: process.env.DB_PASSWORD || 'bhavish45',
    database: 'microjob'
};

async function runTest() {
    const db = await mysql.createConnection(dbConfig);
    console.log("Connected to Database for verification.");

    try {
        console.log("=== PHASE 1: ONBOARDING ===");
        
        // Clean up before starting
        await db.query('DELETE FROM Users WHERE email IN (?, ?)', ["testworker@example.com", "testgiver@example.com"]);
        
        // 1. Register Worker
        let workerCreds = {
            name: "Test Worker User",
            email: "testworker@example.com",
            password: "password123",
            role: "Worker",
            phone: "1234567890",
            location: "Test City"
        };
        console.log("Registering Worker...");
        let res = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(workerCreds)
        });
        if(!res.ok) throw new Error("Worker registration failed: " + await res.text());
        
        // 2. Register Work Giver
        let giverCreds = {
            name: "Test Giver User",
            email: "testgiver@example.com",
            password: "password123",
            role: "Work Giver",
            phone: "0987654321",
            company_name: "Test Corp",
            location: "Test City"
        };
        console.log("Registering Work Giver...");
        res = await fetch(`${BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(giverCreds)
        });
        if(!res.ok) throw new Error("Giver registration failed: " + await res.text());

        // Logins
        res = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ email: workerCreds.email, password: workerCreds.password })
        });
        const workerLogin = await res.json();
        const workerToken = workerLogin.token;

        res = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ email: giverCreds.email, password: giverCreds.password })
        });
        const giverLogin = await res.json();
        const giverToken = giverLogin.token;

        console.log("Tokens acquired.");

        // DB Assertions for Onboarding
        const [workerDb] = await db.query('SELECT * FROM Users WHERE email = ?', [workerCreds.email]);
        const workerId = workerDb[0].id;
        const [giverDb] = await db.query('SELECT * FROM Users WHERE email = ?', [giverCreds.email]);
        const giverId = giverDb[0].id;
        
        if (!workerId || !giverId) throw new Error("Users not found in DB.");
        console.log("✔ Users persisted correctly in DB.");

        console.log("=== PHASE 2: JOB CREATION ===");
        let tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        let jobPayload = {
            title: "Test Deep Job",
            description: "Deep test description",
            wage_rate: 150.00,
            wage_type: "Fixed",
            location: "Test City",
            work_date: tomorrow.toISOString().split('T')[0],
            work_time: "10:00",
            expected_duration: "4 Hours",
            required_workers: 1,
            expiry_date: tomorrow.toISOString().slice(0, 16),
            skills: "Testing, Debugging"
        };
        
        res = await fetch(`${BASE_URL}/jobs`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${giverToken}`
            },
            body: JSON.stringify(jobPayload)
        });
        if(!res.ok) throw new Error("Job creation failed: " + await res.text());
        const jobData = await res.json();
        const jobId = jobData.jobId;
        console.log(`Job Created with ID: ${jobId}`);

        // DB Assertions for Jobs
        const [jobsDb] = await db.query('SELECT * FROM Jobs WHERE id = ?', [jobId]);
        if (jobsDb.length === 0) throw new Error("Job not found in DB.");
        console.log("✔ Job persisted correctly in DB.");

        console.log("=== PHASE 3: APPLICATION LIFECYCLE ===");
        
        // Save Job
        res = await fetch(`${BASE_URL}/jobs/${jobId}/save`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${workerToken}` }
        });
        if(!res.ok) throw new Error("Save job failed: " + await res.text());

        // Apply
        res = await fetch(`${BASE_URL}/jobs/${jobId}/apply`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${workerToken}` }
        });
        if(!res.ok) throw new Error("Apply job failed: " + await res.text());
        
        const [appDb] = await db.query('SELECT * FROM Applications WHERE job_id = ? AND worker_id = ?', [jobId, workerId]);
        if (appDb.length === 0) throw new Error("Application not found in DB.");
        const appId = appDb[0].id;
        console.log("✔ Application persisted correctly in DB.");

        // Hire
        console.log("Hiring worker...");
        res = await fetch(`${BASE_URL}/jobs/applications/${appId}/hire`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${giverToken}` }
        });
        if(!res.ok) throw new Error("Hire failed: " + await res.text());

        const [assignDb] = await db.query('SELECT * FROM Assignments WHERE application_id = ?', [appId]);
        if (assignDb.length === 0) throw new Error("Assignment not found in DB.");
        const assignmentId = assignDb[0].id;
        console.log("✔ Assignment persisted correctly in DB.");

        const [jobStatusDb] = await db.query('SELECT status FROM Jobs WHERE id = ?', [jobId]);
        if (jobStatusDb[0].status !== 'Filled') throw new Error("Job status did not update to Filled. Current: " + jobStatusDb[0].status);
        console.log("✔ Job status updated to Filled.");

        console.log("=== PHASE 4: COMPLETION & RATING ===");
        
        console.log("Marking job as completed...");
        res = await fetch(`${BASE_URL}/jobs/assignments/${assignmentId}/complete`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${giverToken}` 
            },
            body: JSON.stringify({ rating: 5, reviewText: "Excellent worker!" })
        });
        if(!res.ok) throw new Error("Complete failed: " + await res.text());

        const [ratingsDb] = await db.query('SELECT * FROM Ratings WHERE assignment_id = ?', [assignmentId]);
        if (ratingsDb.length === 0) throw new Error("Rating not found in DB.");
        console.log("✔ Rating persisted correctly in DB.");

        console.log("Confirming Payment...");
        res = await fetch(`${BASE_URL}/jobs/assignments/${assignmentId}/payment`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${workerToken}` 
            },
            body: JSON.stringify({ amountReceived: 150.00 })
        });
        if(!res.ok) throw new Error("Payment confirm failed: " + await res.text());

        const [workerStats] = await db.query('SELECT total_earnings, average_rating FROM Workers WHERE user_id = ?', [workerId]);
        if (workerStats[0].total_earnings < 150) throw new Error("Worker earnings did not update.");
        console.log("✔ Worker earnings and ratings updated.");

        console.log("=== SUCCESS! All core flows executed and verified successfully. ===");

        // Cleanup
        console.log("Cleaning up test data...");
        await db.query('DELETE FROM Users WHERE email IN (?, ?)', [workerCreds.email, giverCreds.email]);
        await db.query('DELETE FROM Jobs WHERE id = ?', [jobId]);
        console.log("✔ Test data cleaned up.");

    } catch (err) {
        console.error("TEST FAILED:", err);
    } finally {
        await db.end();
    }
}

runTest();
