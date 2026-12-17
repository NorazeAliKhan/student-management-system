import { ensureStudentsTable, getSql } from '../../db.js';
import { authenticateRequest, parseRequestBody } from '../../lib/session.js';
import { validateStudentPayload } from '../../lib/validation.js';

export default async function handler(req, res) {
  try {
    const session = authenticateRequest(req);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized. Please log in.' });
    }

    const studentId = Number(req.query?.id);
    if (!Number.isInteger(studentId) || studentId <= 0) {
      return res.status(400).json({ error: 'Invalid student ID.' });
    }

    await ensureStudentsTable();
    const sql = getSql();

    if (req.method === 'PUT') {
      const body = parseRequestBody(req);
      const { errors, data } = validateStudentPayload(body);

      if (errors.length > 0) {
        return res.status(400).json({ error: errors.join(' ') });
      }

      const updated = await sql`
        UPDATE students
        SET
          full_name = ${data.full_name},
          email = ${data.email},
          phone = ${data.phone},
          date_of_birth = ${data.date_of_birth},
          gender = ${data.gender},
          department = ${data.department},
          semester = ${data.semester},
          gpa = ${data.gpa},
          enrollment_status = ${data.enrollment_status}
        WHERE id = ${studentId}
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

      if (updated.length === 0) {
        return res.status(404).json({ error: 'Student record not found.' });
      }

      return res.status(200).json({ student: updated[0] });
    }

    if (req.method === 'DELETE') {
      const deleted = await sql`
        DELETE FROM students
        WHERE id = ${studentId}
        RETURNING id
      `;

      if (deleted.length === 0) {
        return res.status(404).json({ error: 'Student record not found.' });
      }

      return res.status(200).json({ success: true, id: studentId });
    }

    res.setHeader('Allow', 'PUT, DELETE');
    return res.status(405).json({ error: 'Method not allowed.' });
  } catch (error) {
    if (error?.code === '23505') {
      return res.status(409).json({
        error: 'Another student with this email address already exists.'
      });
    }
    console.error('Student detail API error:', error);
    return res.status(500).json({ error: 'Database operation failed.' });
  }
}
