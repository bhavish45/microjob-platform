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

        await db.query("ALTER TABLE Jobs MODIFY COLUMN status ENUM('Open', 'Filled', 'Expired', 'Closed', 'Cancelled', 'Completed') DEFAULT 'Open';");
        console.log("Added Completed to Jobs status");

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
alterDb();
