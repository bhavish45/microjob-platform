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

        console.log("Connected to DB, running alters...");
        
        // 1. Add total_earnings to Workers
        try {
            await db.query("ALTER TABLE Workers ADD COLUMN total_earnings DECIMAL(10,2) DEFAULT 0.00;");
            console.log("Added total_earnings to Workers");
        } catch (e) {
            console.log("Skipped total_earnings, probably exists");
        }

        // 2. Add payment_status to Assignments
        try {
            await db.query("ALTER TABLE Assignments ADD COLUMN payment_status ENUM('Pending', 'Received') DEFAULT 'Pending';");
            console.log("Added payment_status to Assignments");
        } catch (e) {
            console.log("Skipped payment_status, probably exists");
        }

        console.log("Done!");
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
alterDb();
