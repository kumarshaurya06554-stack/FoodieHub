import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import jwt from 'jsonwebtoken';

const TEST_DB_PATH = path.resolve(
  process.cwd(),
  'database',
  `test_qa_${Date.now()}.sqlite`
);

process.env.NODE_ENV = 'development';
process.env.DB_PATH = TEST_DB_PATH;
process.env.JWT_SECRET = 'qa_test_suite_secret_key_2026';
process.env.JWT_EXPIRES_IN = '1h';

const { default: app } = await import('../src/app.js');
const { closeDb, getDb, initializeDatabase, seedDatabase } = await import(
  '../src/config/database.js'
);

let server;
let baseUrl;
let tokenUserA;
let tokenUserB;
let userAId;
let createdRecipeId;

async function api(method, endpoint, { body, token, rawBody } = {}) {
  const headers = {};
  if (rawBody !== undefined || body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${baseUrl}${endpoint}`, {
    method,
    headers,
    body: rawBody !== undefined ? rawBody : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const json = await res.json();
  return { status: res.status, json };
}

before(async () => {
  initializeDatabase();
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
});

after(() => {
  if (server) server.close();
  closeDb();
  for (const ext of ['', '-wal', '-shm']) {
    if (fs.existsSync(TEST_DB_PATH + ext)) {
      fs.rmSync(TEST_DB_PATH + ext, { force: true });
    }
  }
});

describe('FoodieHub Database & Schema QA', () => {
  it('creates all expected tables with foreign keys enabled', () => {
    const db = getDb();
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
      .all()
      .map((r) => r.name);

    for (const expected of [
      'Users',
      'Recipes',
      'Ingredients',
      'Favorites',
      'Likes',
      'SchemaMigrations',
    ]) {
      assert.ok(tables.includes(expected), `Missing table: ${expected}`);
    }

    assert.equal(db.prepare('PRAGMA foreign_keys').get().foreign_keys, 1);
  });

  it('prevents duplicate seed records when seeding runs again', () => {
    const db = getDb();
    const beforeCount = db.prepare('SELECT COUNT(*) AS c FROM Recipes').get().c;
    seedDatabase({ onlyWhenEmpty: false });
    const afterCount = db.prepare('SELECT COUNT(*) AS c FROM Recipes').get().c;
    assert.equal(beforeCount, afterCount);
    assert.equal(afterCount, 10);
  });
});

describe('FoodieHub Auth & Security QA', () => {
  it('rejects invalid email, short password, and unsafe profile_image URL', async () => {
    const badEmail = await api('POST', '/auth/register', {
      body: { name: 'Bad', email: 'not-an-email', password: 'Password123!' },
    });
    assert.equal(badEmail.status, 400);

    const shortPw = await api('POST', '/auth/register', {
      body: { name: 'Short', email: 'short@example.com', password: '123' },
    });
    assert.equal(shortPw.status, 400);

    const badImg = await api('POST', '/auth/register', {
      body: {
        name: 'Xss User',
        email: 'xss@example.com',
        password: 'Password123!',
        profile_image: 'javascript:alert(1)',
      },
    });
    assert.equal(badImg.status, 400);
  });

  it('registers a user, hashes password in SQLite, and never leaks password hash', async () => {
    const res = await api('POST', '/auth/register', {
      body: { name: 'QA Chef', email: 'qa.chef@example.com', password: 'StrongPassword1!' },
    });

    assert.equal(res.status, 201);
    assert.equal(res.json.success, true);
    assert.ok(res.json.data.token);
    assert.equal(res.json.data.user.password, undefined);

    tokenUserA = res.json.data.token;
    userAId = res.json.data.user.id;

    const db = getDb();
    const dbUser = db.prepare('SELECT password FROM Users WHERE id = ?').get(userAId);
    assert.ok(dbUser.password.startsWith('$2'));
    assert.notEqual(dbUser.password, 'StrongPassword1!');
  });

  it('rejects duplicate email registration (case-insensitive)', async () => {
    const dup = await api('POST', '/auth/register', {
      body: { name: 'Dup Chef', email: 'QA.CHEF@example.com', password: 'StrongPassword1!' },
    });
    assert.equal(dup.status, 409);
  });

  it('rejects wrong password and authenticates valid login', async () => {
    const wrong = await api('POST', '/auth/login', {
      body: { email: 'qa.chef@example.com', password: 'WrongPassword' },
    });
    assert.equal(wrong.status, 401);

    const ok = await api('POST', '/auth/login', {
      body: { email: 'elena@foodiehub.dev', password: 'Foodie123!' },
    });
    assert.equal(ok.status, 200);
    assert.equal(ok.json.data.user.password, undefined);
    tokenUserB = ok.json.data.token;
  });

  it('enforces JWT validation including expired and malformed tokens on /auth/me', async () => {
    const noAuth = await api('GET', '/auth/me');
    assert.equal(noAuth.status, 401);

    const invalidAuth = await api('GET', '/auth/me', { token: 'not.a.jwt' });
    assert.equal(invalidAuth.status, 401);

    const expiredToken = jwt.sign(
      { userId: userAId, email: 'qa.chef@example.com' },
      process.env.JWT_SECRET,
      { expiresIn: '-10s' }
    );
    const expiredRes = await api('GET', '/auth/me', { token: expiredToken });
    assert.equal(expiredRes.status, 401);
    assert.match(expiredRes.json.message, /expired/i);

    const validRes = await api('GET', '/auth/me', { token: tokenUserA });
    assert.equal(validRes.status, 200);
    assert.equal(validRes.json.data.email, 'qa.chef@example.com');
    assert.equal(validRes.json.data.password, undefined);
  });
});

describe('FoodieHub Recipes, Search, Favorites, Likes & Kitchen QA', () => {
  it('lists paginated recipes and handles invalid/missing IDs safely', async () => {
    const list = await api('GET', '/recipes?page=1&limit=4');
    assert.equal(list.status, 200);
    assert.equal(list.json.data.length, 4);
    assert.equal(list.json.pagination.total, 10);

    const clamped = await api('GET', '/recipes?page=-3&limit=999');
    assert.equal(clamped.status, 200);
    assert.equal(clamped.json.pagination.page, 1);
    assert.equal(clamped.json.pagination.limit, 50);

    const badId = await api('GET', '/recipes/notanumber');
    assert.equal(badId.status, 400);

    const missingId = await api('GET', '/recipes/999999');
    assert.equal(missingId.status, 404);
  });

  it('supports title/ingredient search, multi-filters, empty results, and SQLi safety', async () => {
    const byTitle = await api('GET', '/recipes?search=Shakshuka');
    assert.equal(byTitle.status, 200);
    assert.equal(byTitle.json.data.length, 1);

    const byIng = await api('GET', '/recipes?search=Paneer');
    assert.equal(byIng.status, 200);
    assert.equal(byIng.json.data[0].cuisine, 'Indian');

    const combined = await api(
      'GET',
      '/recipes?search=garlic&cuisine=Italian&category=Mains&difficulty=Easy&maxCookingTime=35'
    );
    assert.equal(combined.status, 200);
    assert.ok(combined.json.data.length >= 1);

    const empty = await api('GET', '/recipes?search=nonexistent_dish_xyz');
    assert.equal(empty.status, 200);
    assert.deepEqual(empty.json.data, []);

    const sqli = await api(
      'GET',
      `/recipes?search=${encodeURIComponent("'; DROP TABLE Recipes; --")}&sort=DROP_TABLE`
    );
    assert.equal(sqli.status, 200);
    const db = getDb();
    assert.equal(db.prepare('SELECT COUNT(*) AS c FROM Recipes').get().c, 10);
  });

  it('rejects malformed JSON and unauthenticated or invalid recipe creation', async () => {
    const malformed = await api('POST', '/recipes', {
      token: tokenUserA,
      rawBody: '{ invalid json',
    });
    assert.equal(malformed.status, 400);

    const unauth = await api('POST', '/recipes', { body: { title: 'Test' } });
    assert.equal(unauth.status, 401);

    const invalid = await api('POST', '/recipes', {
      token: tokenUserA,
      body: { title: 'X' },
    });
    assert.equal(invalid.status, 400);
  });

  it('creates, updates (owner-only), favorites, likes, and prevents duplicates', async () => {
    const created = await api('POST', '/recipes', {
      token: tokenUserA,
      body: {
        title: 'QA Spiced Tomato Pasta',
        description: 'Bright tomato pasta cooked for end-to-end verification.',
        image: '/images/tuscan-garlic-pasta.jpg',
        cuisine: 'Italian',
        category: 'Mains',
        cooking_time: 22,
        difficulty: 'Easy',
        servings: 3,
        instructions: ['Boil pasta.', 'Simmer tomato garlic sauce and toss.'],
        ingredients: [
          { ingredient_name: 'Pasta', quantity: '300g' },
          { ingredient_name: 'Tomato', quantity: '4 ripe' },
          { ingredient_name: 'Garlic', quantity: '3 cloves' },
        ],
      },
    });
    assert.equal(created.status, 201);
    createdRecipeId = created.json.data.id;
    assert.equal(created.json.data.ingredients.length, 3);

    // Non-owner update forbidden
    const nonOwnerPut = await api('PUT', `/recipes/${createdRecipeId}`, {
      token: tokenUserB,
      body: {
        title: 'Hijacked Title',
        description: 'Attempted unauthorized modification.',
        cuisine: 'Italian',
        category: 'Mains',
        cooking_time: 15,
        difficulty: 'Easy',
        servings: 2,
        instructions: ['Step 1'],
        ingredients: [{ ingredient_name: 'Salt', quantity: '1 tsp' }],
      },
    });
    assert.equal(nonOwnerPut.status, 403);

    // Owner update succeeds
    const ownerPut = await api('PUT', `/recipes/${createdRecipeId}`, {
      token: tokenUserA,
      body: {
        title: 'QA Roasted Garlic Tomato Pasta',
        description: 'Updated bright tomato pasta with roasted garlic.',
        image: '/images/tuscan-garlic-pasta.jpg',
        cuisine: 'Italian',
        category: 'Mains',
        cooking_time: 25,
        difficulty: 'Medium',
        servings: 4,
        instructions: ['Roast garlic.', 'Boil pasta.', 'Toss together.'],
        ingredients: [
          { ingredient_name: 'Pasta', quantity: '400g' },
          { ingredient_name: 'Garlic', quantity: '5 cloves' },
        ],
      },
    });
    assert.equal(ownerPut.status, 200);
    assert.equal(ownerPut.json.data.title, 'QA Roasted Garlic Tomato Pasta');
    assert.equal(ownerPut.json.data.ingredients.length, 2);

    // Favorite & duplicate prevention
    const favAdd = await api('POST', `/recipes/${createdRecipeId}/favorite`, {
      token: tokenUserA,
    });
    assert.equal(favAdd.status, 201);

    const favDup = await api('POST', `/recipes/${createdRecipeId}/favorite`, {
      token: tokenUserA,
    });
    assert.equal(favDup.status, 409);

    const favList = await api('GET', '/users/favorites', { token: tokenUserA });
    assert.equal(favList.status, 200);
    assert.equal(favList.json.data.length, 1);

    const favDel = await api('DELETE', `/recipes/${createdRecipeId}/favorite`, {
      token: tokenUserA,
    });
    assert.equal(favDel.status, 200);

    // Like & duplicate prevention
    const likeAdd = await api('POST', `/recipes/${createdRecipeId}/like`, {
      token: tokenUserA,
    });
    assert.equal(likeAdd.status, 201);
    assert.equal(likeAdd.json.data.likesCount, 1);

    const likeDup = await api('POST', `/recipes/${createdRecipeId}/like`, {
      token: tokenUserA,
    });
    assert.equal(likeDup.status, 409);

    const likeDel = await api('DELETE', `/recipes/${createdRecipeId}/like`, {
      token: tokenUserA,
    });
    assert.equal(likeDel.status, 200);
    assert.equal(likeDel.json.data.likesCount, 0);
  });

  it('matches kitchen ingredients sorted by highest match percentage', async () => {
    const badMatch = await api('POST', '/recipes/match', { body: { ingredients: [] } });
    assert.equal(badMatch.status, 400);

    const match = await api('POST', '/recipes/match', {
      body: { ingredients: ['Pasta', 'Garlic'] },
    });
    assert.equal(match.status, 200);
    assert.ok(match.json.data.length >= 1);
    assert.equal(match.json.data[0].recipe.id, createdRecipeId);
    assert.equal(match.json.data[0].matchPercentage, 100);
    assert.deepEqual(match.json.data[0].missingIngredients, []);
  });

  it('persists data across DB close/reopen and cascades deletes cleanly', async () => {
    closeDb();
    const reinit = initializeDatabase();
    assert.equal(reinit.seeded, false);

    const afterRestart = await api('GET', `/recipes/${createdRecipeId}`);
    assert.equal(afterRestart.status, 200);
    assert.equal(afterRestart.json.data.title, 'QA Roasted Garlic Tomato Pasta');

    // Non-owner delete forbidden
    const nonOwnerDel = await api('DELETE', `/recipes/${createdRecipeId}`, {
      token: tokenUserB,
    });
    assert.equal(nonOwnerDel.status, 403);

    // Owner delete cascades ingredients
    const ownerDel = await api('DELETE', `/recipes/${createdRecipeId}`, {
      token: tokenUserA,
    });
    assert.equal(ownerDel.status, 200);

    const db = getDb();
    assert.equal(
      db.prepare('SELECT COUNT(*) AS c FROM Ingredients WHERE recipe_id = ?').get(createdRecipeId).c,
      0
    );
  });
});

