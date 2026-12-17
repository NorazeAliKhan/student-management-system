const ALLOWED_GENDERS = ['Male', 'Female', 'Other'];
const ALLOWED_DEPARTMENTS = [
  'Computer Science',
  'Software Engineering',
  'Information Technology',
  'Business Administration'
];
const ALLOWED_STATUSES = ['Active', 'Inactive', 'Graduated'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates and normalizes student input fields.
 * Returns { errors: string[], data: object }.
 */
export function validateStudentPayload(body) {
  const errors = [];

  const full_name = typeof body.full_name === 'string' ? body.full_name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const date_of_birth = typeof body.date_of_birth === 'string' ? body.date_of_birth.trim() : '';
  const gender = typeof body.gender === 'string' ? body.gender.trim() : '';
  const department = typeof body.department === 'string' ? body.department.trim() : '';
  const semesterNum = Number(body.semester);
  const gpaNum = Number(body.gpa);
  const enrollment_status =
    typeof body.enrollment_status === 'string' ? body.enrollment_status.trim() : '';

  if (!full_name || full_name.length < 2 || full_name.length > 150) {
    errors.push('Full Name is required (2–150 characters).');
  }

  if (!email || !EMAIL_REGEX.test(email) || email.length > 255) {
    errors.push('A valid Email Address is required.');
  }

  if (!phone || phone.length < 6 || phone.length > 30) {
    errors.push('Phone Number is required (6–30 characters).');
  }

  if (!date_of_birth || !/^\d{4}-\d{2}-\d{2}$/.test(date_of_birth)) {
    errors.push('A valid Date of Birth (YYYY-MM-DD) is required.');
  } else {
    const parsedDate = new Date(`${date_of_birth}T00:00:00Z`);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.push('Date of Birth is invalid.');
    }
  }

  if (!ALLOWED_GENDERS.includes(gender)) {
    errors.push('Gender must be Male, Female, or Other.');
  }

  if (!ALLOWED_DEPARTMENTS.includes(department)) {
    errors.push('Please select a valid Department.');
  }

  if (!Number.isInteger(semesterNum) || semesterNum < 1 || semesterNum > 8) {
    errors.push('Semester must be between 1 and 8.');
  }

  if (
    body.gpa === '' ||
    body.gpa === null ||
    body.gpa === undefined ||
    Number.isNaN(gpaNum) ||
    gpaNum < 0 ||
    gpaNum > 4
  ) {
    errors.push('GPA must be a number between 0.00 and 4.00.');
  }

  if (!ALLOWED_STATUSES.includes(enrollment_status)) {
    errors.push('Enrollment Status must be Active, Inactive, or Graduated.');
  }

  return {
    errors,
    data: {
      full_name,
      email,
      phone,
      date_of_birth,
      gender,
      department,
      semester: semesterNum,
      gpa: Number.isNaN(gpaNum) ? 0 : Number(gpaNum.toFixed(2)),
      enrollment_status
    }
  };
}
