require('dotenv').config();
const mysql = require('mysql2/promise');

async function checkDatabase() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || ''
    });
    
    const dbName = process.env.DB_NAME || 'hungy_db';
    const [rows] = await connection.execute(
        `SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = ?`,
        [dbName]
    );
    
    if (rows.length === 0) {
        console.log(`✗ Database "${dbName}" not found. Creating...`);
        await connection.execute(`CREATE DATABASE \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
        console.log(`✓ Database "${dbName}" created`);
    } else {
        console.log(`✓ Database "${dbName}" exists`);
    }
    
    await connection.end();
}

checkDatabase().catch(err => {
    console.error('✗ Error:', err.message);
    process.exit(1);
});
