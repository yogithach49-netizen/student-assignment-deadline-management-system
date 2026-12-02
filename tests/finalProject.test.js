
const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { setup } = require('../helpers');

function dateKey(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

async function createCourse(app, name = 'Software Engineering') {
  const response = await request(app)
    .post('/api/courses')
    .set('x-student-id', 's1')
    .send({ name })
    .expect(201);

  return response.body;
}

async function createAssignment(app, courseId, changes = {}) {
  const response = await request(app)
    .post('/api/assignments')
    .set('x-student-id', 's1')
    .send({
      title: 'Testing Report',
      courseId,
      dueDate: `${dateKey(5)}T23:00:00.000Z`,
      priority: 'High',
      estimatedHours: 4,
      ...changes
    })
    .expect(201);

  return response.body;
}

// Component 1: Authentication

test('authentication: registers a student and logs in', async () => {
  const { app } = setup();

  const account = {
    email: 'student@example.com',
    password: 'student123'
  };

  const registration = await request(app)
    .post('/api/auth/register')
    .send(account)
    .expect(201);

  const login = await request(app)
    .post('/api/auth/login')
    .send(account)
    .expect(200);

  assert.equal(registration.body.email, account.email);
  assert.equal(login.body.studentId, registration.body.id);
  assert.ok(login.body.token);
});

test('authentication: rejects duplicate registration', async () => {
  const { app } = setup();

  const account = {
    email: 'student@example.com',
    password: 'student123'
  };

  await request(app)
    .post('/api/auth/register')
    .send(account)
    .expect(201);

  const response = await request(app)
    .post('/api/auth/register')
    .send(account)
    .expect(409);

  assert.equal(response.body.error, 'Email already registered');
});

test('authentication: rejects an incorrect password', async () => {
  const { app } = setup();

  await request(app)
    .post('/api/auth/register')
    .send({
      email: 'student@example.com',
      password: 'student123'
    })
    .expect(201);

  const response = await request(app)
    .post('/api/auth/login')
    .send({
      email: 'student@example.com',
      password: 'incorrect123'
    })
    .expect(401);

  assert.equal(response.body.error, 'Invalid email or password');
});

// Component 2: Course Management

test('courses: creates and retrieves a course', async () => {
  const { app } = setup();

  const course = await createCourse(app);

  const response = await request(app)
    .get('/api/courses')
    .set('x-student-id', 's1')
    .expect(200);

  assert.equal(response.body.length, 1);
  assert.equal(response.body[0].id, course.id);
  assert.equal(response.body[0].name, 'Software Engineering');
});

test('courses: returns an empty list for another student', async () => {
  const { app } = setup();

  await createCourse(app);

  const response = await request(app)
    .get('/api/courses')
    .set('x-student-id', 's2')
    .expect(200);

  assert.deepEqual(response.body, []);
});

test('courses: rejects a blank course name', async () => {
  const { app } = setup();

  const response = await request(app)
    .post('/api/courses')
    .set('x-student-id', 's1')
    .send({ name: '   ' })
    .expect(400);

  assert.equal(response.body.error, 'Course name is required');

  const courses = await request(app)
    .get('/api/courses')
    .set('x-student-id', 's1')
    .expect(200);

  assert.equal(courses.body.length, 0);
});

// Component 3: Assignment Management

test('assignments: updates and retrieves completion status', async () => {
  const { app } = setup();

  const course = await createCourse(app);
  const assignment = await createAssignment(app, course.id);

  const updated = await request(app)
    .patch(`/api/assignments/${assignment.id}`)
    .set('x-student-id', 's1')
    .send({ status: 'Completed' })
    .expect(200);

  assert.equal(updated.body.status, 'Completed');

  const response = await request(app)
    .get('/api/assignments')
    .set('x-student-id', 's1')
    .expect(200);

  assert.equal(response.body[0].status, 'Completed');
});

test('assignments: deletes an assignment and its reminder', async () => {
  const { app, store } = setup();

  const course = await createCourse(app);
  const assignment = await createAssignment(app, course.id);

  assert.ok(
    store.reminders.some(r => r.assignmentId === assignment.id)
  );

  const response = await request(app)
    .delete(`/api/assignments/${assignment.id}`)
    .set('x-student-id', 's1')
    .expect(200);

  assert.equal(response.body.deleted, true);

  const assignments = await request(app)
    .get('/api/assignments')
    .set('x-student-id', 's1')
    .expect(200);

  assert.equal(assignments.body.length, 0);

  assert.equal(
    store.reminders.some(r => r.assignmentId === assignment.id),
    false
  );
});

// Component 4: Dashboard

test('dashboard: calculates progress after completing an assignment', async () => {
  const { app } = setup();

  const course = await createCourse(app);
  const first = await createAssignment(app, course.id);

  await createAssignment(app, course.id, {
    title: 'Cloud Lab Report'
  });

  await request(app)
    .patch(`/api/assignments/${first.id}`)
    .set('x-student-id', 's1')
    .send({ status: 'Completed' })
    .expect(200);

  const response = await request(app)
    .get('/api/dashboard')
    .set('x-student-id', 's1')
    .expect(200);

  assert.equal(response.body.total, 2);
  assert.equal(response.body.completed, 1);
  assert.equal(response.body.pending, 1);
  assert.equal(response.body.completionPercentage, 50);
});

test('dashboard: returns zero values for an empty account', async () => {
  const { app } = setup();

  const response = await request(app)
    .get('/api/dashboard')
    .set('x-student-id', 's1')
    .expect(200);

  assert.equal(response.body.total, 0);
  assert.equal(response.body.pending, 0);
  assert.equal(response.body.completed, 0);
  assert.equal(response.body.overdue, 0);
  assert.equal(response.body.completionPercentage, 0);
  assert.deepEqual(response.body.upcoming, []);
});

test('dashboard: rejects a request without student identification', async () => {
  const { app } = setup();

  const response = await request(app)
    .get('/api/dashboard')
    .expect(401);

  assert.equal(response.body.error, 'Authentication required');
});

// Component 5: Smart Study Planner

test('planner: identifies insufficient study hours', async () => {
  const { app } = setup();

  const course = await createCourse(app);

  const assignment = await createAssignment(app, course.id, {
    title: 'Final Project',
    estimatedHours: 5
  });

  const response = await request(app)
    .put('/api/plan/availability')
    .set('x-student-id', 's1')
    .send({
      hoursByDate: {
        [dateKey(1)]: 2
      }
    })
    .expect(200);

  assert.equal(response.body.sessions.length, 1);
  assert.equal(response.body.sessions[0].hours, 2);
  assert.equal(response.body.atRisk.length, 1);
  assert.equal(response.body.atRisk[0].assignmentId, assignment.id);
  assert.equal(response.body.atRisk[0].shortfallHours, 3);
});

test('planner: records completed study hours only once', async () => {
  const { app } = setup();

  const course = await createCourse(app);

  const assignment = await createAssignment(app, course.id, {
    estimatedHours: 4
  });

  const plan = await request(app)
    .put('/api/plan/availability')
    .set('x-student-id', 's1')
    .send({
      hoursByDate: {
        [dateKey(1)]: 2
      }
    })
    .expect(200);

  const session = plan.body.sessions[0];

  const completed = await request(app)
    .patch(`/api/plan/items/${session.id}`)
    .set('x-student-id', 's1')
    .send({})
    .expect(200);

  assert.equal(completed.body.done, true);

  await request(app)
    .patch(`/api/plan/items/${session.id}`)
    .set('x-student-id', 's1')
    .send({})
    .expect(200);

  const assignments = await request(app)
    .get('/api/assignments')
    .set('x-student-id', 's1')
    .expect(200);

  const updated = assignments.body.find(
    a => a.id === assignment.id
  );

  assert.equal(updated.hoursSpent, 2);
});
