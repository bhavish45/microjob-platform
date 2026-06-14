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
        console.log('Updating gender column to only allow Male and Female...');
        
        // Update any existing non-Male/Female to Male to avoid alter errors
        await connection.query(`
            UPDATE Users SET gender = 'Male' WHERE gender NOT IN ('Male', 'Female') OR gender IS NULL;
        `);

        // Modify the column
        await connection.query(`
            ALTER TABLE Users 
            MODIFY COLUMN gender ENUM('Male', 'Female') NOT NULL DEFAULT 'Male';
        `);

        console.log('Gender column updated successfully.');
    } catch (err) {
        console.error('Error altering database:', err);
    } finally {
        await connection.end();
    }
}

alterDb();
