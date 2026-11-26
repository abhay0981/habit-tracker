// api.test.js - Basic tests for the Habit Tracker API
// Run with: node src/tests/api.test.js
// Make sure the server is running and the database is set up before testing

const http = require('http');

// ─── Helper function to make HTTP requests ───────────────────────────────────
// This is a simple function that sends an HTTP request and returns the response
function makeRequest(method, path, body, token) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;

    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    // Add the auth token header if provided
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    if (data) {
      options.headers['Content-Length'] = Buffer.byteLength(data);
    }

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => { responseData += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(responseData) });
        } catch {
          resolve({ status: res.statusCode, body: responseData });
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

// ─── Test runner helpers ──────────────────────────────────────────────────────
let passed = 0;
let failed = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    passed++;
  } else {
    console.log(`  ❌ FAIL: ${testName}`);
    failed++;
  }
}

// ─── Run all tests ────────────────────────────────────────────────────────────
async function runTests() {
  console.log('\n🧪 Running Habit Tracker API Tests...\n');

  // Use a unique email for each test run to avoid conflicts
  const testEmail = `test_${Date.now()}@example.com`;
  let authToken = '';
  let habitId = '';

  // ── TEST 1: User Registration ─────────────────────────────────────────────
  console.log('📋 Test: User Registration');
  const registerRes = await makeRequest('POST', '/api/auth/register', {
    first_name: 'Test',
    last_name: 'User',
    email: testEmail,
    password: 'password123',
  });
  assert(registerRes.status === 201, 'Registration returns 201 status');
  assert(registerRes.body.token !== undefined, 'Registration returns a token');
  assert(registerRes.body.user.email === testEmail, 'Registered user email matches');
  authToken = registerRes.body.token;

  // ── TEST 2: Duplicate Registration ───────────────────────────────────────
  console.log('\n📋 Test: Duplicate Email Registration (should fail)');
  const dupRegisterRes = await makeRequest('POST', '/api/auth/register', {
    first_name: 'Test',
    last_name: 'User',
    email: testEmail, // same email
    password: 'password123',
  });
  assert(dupRegisterRes.status === 409, 'Duplicate email returns 409 conflict');

  // ── TEST 3: User Login ────────────────────────────────────────────────────
  console.log('\n📋 Test: User Login');
  const loginRes = await makeRequest('POST', '/api/auth/login', {
    email: testEmail,
    password: 'password123',
  });
  assert(loginRes.status === 200, 'Login returns 200 status');
  assert(loginRes.body.token !== undefined, 'Login returns a token');
  authToken = loginRes.body.token; // use the login token from now on

  // ── TEST 4: Wrong Password Login ─────────────────────────────────────────
  console.log('\n📋 Test: Wrong Password Login (should fail)');
  const badLoginRes = await makeRequest('POST', '/api/auth/login', {
    email: testEmail,
    password: 'wrongpassword',
  });
  assert(badLoginRes.status === 401, 'Wrong password returns 401 status');

  // ── TEST 5: Create a Habit ────────────────────────────────────────────────
  console.log('\n📋 Test: Create a Habit');
  const createHabitRes = await makeRequest('POST', '/api/habits', {
    name: 'Morning Run',
    description: 'Run 5km every morning',
    start_date: '2024-01-01',
    frequency: 'daily',
  }, authToken);
  assert(createHabitRes.status === 201, 'Create habit returns 201 status');
  assert(createHabitRes.body.habit.name === 'Morning Run', 'Habit name matches');
  habitId = createHabitRes.body.habit.id;

  // ── TEST 6: Update a Habit ────────────────────────────────────────────────
  console.log('\n📋 Test: Update a Habit');
  const updateHabitRes = await makeRequest('PUT', `/api/habits/${habitId}`, {
    name: 'Evening Run',
    description: 'Run 5km every evening',
    start_date: '2024-01-01',
    frequency: 'daily',
  }, authToken);
  assert(updateHabitRes.status === 200, 'Update habit returns 200 status');
  assert(updateHabitRes.body.habit.name === 'Evening Run', 'Updated habit name matches');

  // ── TEST 7: Mark Habit as Complete ───────────────────────────────────────
  console.log('\n📋 Test: Mark Habit as Complete');
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const completeRes = await makeRequest('POST', `/api/habits/${habitId}/completions`, {
    completed_date: today,
  }, authToken);
  assert(completeRes.status === 201, 'Mark complete returns 201 status');

  // ── TEST 8: Duplicate Completion Prevention ───────────────────────────────
  console.log('\n📋 Test: Duplicate Completion Prevention');
  const dupCompleteRes = await makeRequest('POST', `/api/habits/${habitId}/completions`, {
    completed_date: today, // same date
  }, authToken);
  assert(dupCompleteRes.status === 409, 'Duplicate completion returns 409 conflict');

  // ── TEST 9: User Ownership Protection ────────────────────────────────────
  console.log('\n📋 Test: User Ownership Protection');
  // Register a second user
  const user2Res = await makeRequest('POST', '/api/auth/register', {
    first_name: 'Other',
    last_name: 'User',
    email: `other_${Date.now()}@example.com`,
    password: 'password123',
  });
  const user2Token = user2Res.body.token;

  // Try to access user1's habit using user2's token
  const ownershipRes = await makeRequest('GET', `/api/habits/${habitId}`, null, user2Token);
  assert(ownershipRes.status === 404, 'Other user cannot access habit (returns 404)');

  // ── TEST 10: Delete a Habit ───────────────────────────────────────────────
  console.log('\n📋 Test: Delete a Habit');
  const deleteRes = await makeRequest('DELETE', `/api/habits/${habitId}`, null, authToken);
  assert(deleteRes.status === 200, 'Delete habit returns 200 status');

  // Verify it is gone
  const getDeletedRes = await makeRequest('GET', `/api/habits/${habitId}`, null, authToken);
  assert(getDeletedRes.status === 404, 'Deleted habit returns 404');

  // ─── Summary ──────────────────────────────────────────────────────────────
  console.log('\n─────────────────────────────────');
  console.log(`Tests complete: ${passed} passed, ${failed} failed`);
  if (failed === 0) {
    console.log('🎉 All tests passed!');
  } else {
    console.log('⚠️  Some tests failed. Check the output above.');
  }
}

// Run the tests
runTests().catch((err) => {
  console.error('\n❌ Could not connect to the server:', err.message);
  console.error('Make sure the backend server is running: npm run dev');
  process.exit(1);
});
