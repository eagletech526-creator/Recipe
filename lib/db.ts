const DATABASE_URL = process.env.EXPO_PUBLIC_DATABASE_URL || '';

/**
 * Custom sql tag for React Native that uses fetch to communicate with Neon's HTTP API.
 * This avoids Node.js specific native module dependencies from @neondatabase/serverless.
 */
const sql = async (strings: TemplateStringsArray, ...values: any[]) => {
  if (!DATABASE_URL) {
    console.warn('DATABASE_URL is not defined in environment variables.');
    return [];
  }

  // Interleave the strings and the values to create the query
  // Note: For Neon/Postgres via HTTP, we typically send the query with placeholders and the params array.
  const query = strings.reduce((acc, str, i) => acc + str + (i < values.length ? `$${i + 1}` : ''), '');

  try {
    const response = await fetch(DATABASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // The body format for Neon HTTP queries is just the query or a structured format depending on the endpoint.
      // Actually, if using the neon() wrapper URL from Neon, you can just POST the query.
      body: JSON.stringify({ query, params: values }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Neon SQL Error: ${response.status} ${errorText}`);
    }

    const result = await response.json();
    // Neon returns results in different formats; we assume an array of rows if it's a SELECT.
    return result.rows || result;
  } catch (err) {
    console.error('SQL Execution Error:', err);
    throw err;
  }
};

export const initDb = async () => {
  try {
    // Run initialization queries sequentially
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
