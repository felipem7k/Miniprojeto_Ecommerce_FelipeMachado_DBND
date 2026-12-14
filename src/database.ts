import { Pool } from 'pg';

export const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'virtual_store',
    password: process.env.DB_PASSWORD || '',
    port: parseInt(process.env.DB_PORT || '5432', 10),
});

export const initDatabase = async (): Promise<void> => {
    await pool.query('SELECT 1');
};

export const closeDatabase = async (): Promise<void> => {
    await pool.end();
};
