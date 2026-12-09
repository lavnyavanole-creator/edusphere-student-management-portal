const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.USE_MEMORY_DB = 'true';
process.env.JWT_SECRET = 'test_secret_123';

const app = require('../src/app');
const { connectDB, disconnectDB } = require('../src/config/db');
const { seedIfEmpty } = require('../src/utils/seed');

let server;
let baseUrl;
let adminToken;
let studentToken;

async function req(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

test.before(async () => {
  await connectDB();
  await seedIfEmpty();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}/api`;
});

test.after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await disconnectDB();
});

test('health endpoint returns ok', async () => {
  const { status, data } = await req('/health');
  assert.equal(status, 200);
  assert.equal(data.status, 'ok');
});

test('admin and student can authenticate via JWT', async () => {
  const adminRes = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@campus.edu', password: 'Demo@123' }),
  });
  assert.equal(adminRes.status, 200);
  assert.ok(adminRes.data.token);
  adminToken = adminRes.data.token;

  const stuRes = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'student@campus.edu', password: 'Demo@123' }),
  });
  assert.equal(stuRes.status, 200);
  assert.equal(stuRes.data.user.role, 'student');
  studentToken = stuRes.data.token;
});

test('dashboard stats returns populated KPIs', async () => {
  const { status, data } = await req('/dashboard/stats', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(status, 200);
  assert.equal(data.kpis.totalStudents, 8);
  assert.equal(data.kpis.totalCourses, 4);
});

test('students CRUD and role enforcement work end-to-end', async () => {
  const coursesRes = await req('/courses', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(coursesRes.status, 200);
  const courseId = coursesRes.data[0]._id;

  // Student cannot create a student
  const forbiddenRes = await req('/students', {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: JSON.stringify({
      firstName: 'Test',
      lastName: 'Blocked',
      email: 'blocked@campus.edu',
      phone: '555-0000',
      course: courseId,
      year: 1,
    }),
  });
  assert.equal(forbiddenRes.status, 403);

  // Admin can create, view profile, update, and delete
  const createRes = await req('/students', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      firstName: 'Maya',
      lastName: 'Lin',
      email: 'maya.lin@campus.edu',
      phone: '+1 555-0199',
      course: courseId,
      year: 1,
      semester: 1,
    }),
  });
  assert.equal(createRes.status, 201);
  const studentId = createRes.data._id;

  const profileRes = await req(`/students/${studentId}`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(profileRes.status, 200);
  assert.equal(profileRes.data.student.firstName, 'Maya');

  const updateRes = await req(`/students/${studentId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ status: 'on_leave' }),
  });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.data.status, 'on_leave');

  const delRes = await req(`/students/${studentId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(delRes.status, 200);
});

test('attendance bulk save, results calculation, fees payment, and notices work', async () => {
  const coursesRes = await req('/courses', { headers: { Authorization: `Bearer ${adminToken}` } });
  const studentsRes = await req('/students?limit=5', { headers: { Authorization: `Bearer ${adminToken}` } });
  const course = coursesRes.data[0];
  const student = studentsRes.data.data[0];

  const attRes = await req('/attendance/bulk', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      courseId: course._id,
      subjectCode: course.subjects[0].code,
      date: '2026-12-03',
      records: [{ studentId: student._id, status: 'present' }],
    }),
  });
  assert.equal(attRes.status, 200);

  const resCreate = await req('/results', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      studentId: student._id,
      semester: 4,
      examType: 'Midterm',
      marks: [{ subjectCode: 'CS201', subjectName: 'DSA', score: 92, maxScore: 100 }],
    }),
  });
  assert.equal(resCreate.status, 201);
  assert.equal(resCreate.data.marks[0].grade, 'A+');
  assert.equal(resCreate.data.gpa, 4);

  const feeCreate = await req('/fees', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      studentId: student._id,
      semester: 4,
      title: 'Lab Fee',
      amountDue: 500,
      dueDate: '2026-12-30',
    }),
  });
  assert.equal(feeCreate.status, 201);

  const payRes = await req(`/fees/${feeCreate.data._id}/pay`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ amount: 500, method: 'UPI' }),
  });
  assert.equal(payRes.status, 200);
  assert.equal(payRes.data.status, 'paid');

  const noticeRes = await req('/notices', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      title: 'Winter Break',
      content: 'Campus closed Dec 24 - Jan 2.',
      category: 'General',
      targetAudience: 'all',
    }),
  });
  assert.equal(noticeRes.status, 201);
});
