import { ensureStudentsTable, getSql } from '../../db.js';
import { authenticateRequest, parseRequestBody } from '../../lib/session.js';
import { validateStudentPayload } from '../../lib/validation.js';

export default async function handler(req, res) {
  try {
    const session = authenticateRequest(req);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized. Please log in.' });
    }

    await ensureStudentsTable();
    const sql = getSql();

    if (req.method === 'GET') {
      const students = await sql`
        SELECT
          id,
          full_name,
          email,
          phone,
          TO_CHAR(date_of_birth, 'YYYY-MM-DD') AS date_of_birth,
          gender,
          department,
          semester,
          TO_CHAR(gpa, 'FM990.00') AS gpa,
          enrollment_status
        FROM students
        ORDER BY id DESC
      `;

      return res.status(200).json({ students });
    }

    if (req.method === 'POST') {
      const body = parseRequestBody(req);
      const { errors, data } = validateStudentPayload(body);

      if (errors.length > 0) {
        return res.status(400).json({ error: errors.join(' ') });
      }

      const inserted = await sql`
        INSERT INTO students (
          full_name,
          email,
          phone,
          date_of_birth,
          gender,
          department,
          semester,
          gpa,
          enrollment_status
        )
        VALUES (
          ${data.full_name},
          ${data.email},
          ${data.phone},
          ${data.date_of_birth},
          ${data.gender},
          ${data.department},
          ${data.semester},
          ${data.gpa},
          ${data.enrollment_status}
        )
        RETURNING
          id,
          full_name,
          email,
          phone,
          TO_CHAR(date_of_birth, 'YYYY-MM-DD') AS date_of_birth,
          gender,
          department,
          semester,
          TO_CHAR(gpa, 'FM990.00') AS gpa,
          enrollment_status
      `;

      return res.status(201).json({ student: inserted[0] });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (error) {
    if (error?.code === '23505') {
      return res.status(409).json({
        error: 'A student with this email address already exists.'
      });
    }
    console.error('Students index API error:', error);
    return res.status(500).json({ error: 'Database operation failed.' });
  }
}
