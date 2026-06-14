require('dotenv').config();
const mysql = require('mysql2/promise');

async function run() {
    const db = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'microjob'
    });

    try {
        const [users] = await db.query('SELECT id, name, is_verified, verification_status FROM Users');
        console.log("Users:", users);
        
        const [workers] = await db.query('SELECT user_id, is_verified FROM Workers');
        console.log("Workers:", workers);
    } catch(e) {
        console.error(e);
    } finally {
        await db.end();
        process.exit(0);
    }
}

run();
