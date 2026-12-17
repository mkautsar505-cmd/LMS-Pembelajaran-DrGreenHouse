const test = require('node:test');
const assert = require('node:assert/strict');
const { isPracticeComplete } = require('../server/quiz-access');

test('allows post-test access only when the module practice is recorded complete', async () => {
    const queries = [];
    const pool = {
        query: async (...args) => {
            queries.push(args);
            return { rowCount: 1 };
        }
    };

    assert.equal(await isPracticeComplete(pool, 'farmer-1', 3), true);
    assert.deepEqual(queries, [[
        'SELECT 1 FROM module_progress WHERE user_id = $1 AND module_id = $2',
        ['farmer-1', 3]
    ]]);
});

test('keeps post-test unavailable when the module practice is incomplete', async () => {
    const pool = { query: async () => ({ rowCount: 0 }) };

    assert.equal(await isPracticeComplete(pool, 'farmer-1', 3), false);
});
