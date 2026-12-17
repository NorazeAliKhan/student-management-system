import { neon } from '@neondatabase/serverless';

let tableInitialized = false;

/**
 * Returns a Neon SQL query client using DATABASE_URL.
 */
export function getSql() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is not set.');
  }
  return neon(databaseUrl);
}

/**
 * Safely creates the students table if it does not already exist.
 */
export async function ensureStudentsTable() {
  if (tableInitialized) {
    return;
  }

  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS students (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(150) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      phone VARCHAR(30) NOT NULL,
      date_of_birth DATE NOT NULL,
      gender VARCHAR(20) NOT NULL CHECK (gender IN ('Male', 'Female', 'Other')),
      department VARCHAR(100) NOT NULL CHECK (
        department IN (
          'Computer Science',
          'Software Engineering',
          'Information Technology',
          'Business Administration'
        )
      ),
      semester INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 8),
      gpa NUMERIC(3, 2) NOT NULL CHECK (gpa >= 0.00 AND gpa <= 4.00),
      enrollment_status VARCHAR(20) NOT NULL CHECK (
        enrollment_status IN ('Active', 'Inactive', 'Graduated')
      ),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    )
  `;

  tableInitialized = true;
}
