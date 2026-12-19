// Provided code: you do not need to change this file.
// Who is using the app. Your index number comes from app/student.json, the ONE place
// you type it. The app shows it, sends it with orders and chat messages, and the
// commit check (.githooks/pre-commit) copies it into README.md.
import student from '../../student.json';

const INDEX_NUMBER = /^\d{6}[A-Z]$/; // e.g. 214001A

const typed = typeof student.indexNumber === 'string' ? student.indexNumber.trim().toUpperCase() : '';

// The index number, or null when it is missing or not in the right form.
export const STUDENT_INDEX: string | null = INDEX_NUMBER.test(typed) ? typed : null;

// What to tell the student when STUDENT_INDEX is null.
export const studentProblem: string | null = STUDENT_INDEX
  ? null
  : typed
    ? `"${typed}" is not an index number like 214001A. Fix it in app/student.json, then reload the app.`
    : 'Your index number is not set. Type it in app/student.json, e.g. "indexNumber": "214001A", then reload the app.';
