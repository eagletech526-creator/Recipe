import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.EXPO_PUBLIC_DATABASE_URL || '');

export const initDb = async () => {
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS favorites (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR NOT NULL,
        meal_id VARCHAR NOT NULL,
        meal_name VARCHAR NOT NULL,
        meal_image VARCHAR,
        meal_time VARCHAR,
        meal_rating VARCHAR,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (user_id, meal_id)
      );
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS user_recipes (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR NOT NULL,
        title VARCHAR NOT NULL,
        category VARCHAR,
        image_uri VARCHAR,
        steps TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR NOT NULL,
        title VARCHAR NOT NULL,
        body TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;
    console.log('Database initialized successfully: tables ready.');
  } catch (err) {
    console.error('Failed to initialize local Neon serverless driver.', err);
  }
};

export default sql;
