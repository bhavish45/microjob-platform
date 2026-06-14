const mysql = require('mysql2/promise');
require('dotenv').config();

async function alterDb() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'microjob',
    });

    try {
        console.log('Altering Users table to add gender and dob...');
        
        try {
            await connection.query(`
                ALTER TABLE Users 
                ADD COLUMN gender ENUM('Male', 'Female', 'Other', 'Prefer not to say') DEFAULT 'Prefer not to say';
            `);
            console.log('Added gender column.');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') console.log('gender column already exists.');
            else throw e;
        }

        try {
            await connection.query(`
                ALTER TABLE Users 
                ADD COLUMN dob DATE;
            `);
            console.log('Added dob column.');
        } catch (e) {
            if (e.code === 'ER_DUP_FIELDNAME') console.log('dob column already exists.');
            else throw e;
        }

        console.log('Database alterations complete.');
    } catch (err) {
        console.error('Error altering database:', err);
    } finally {
        await connection.end();
    }
}

alterDb();
