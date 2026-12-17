require('dotenv').config();

const pool = require('../server/db');

async function migratePosttests() {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        await client.query(`
            ALTER TABLE quiz_sets
                DROP CONSTRAINT IF EXISTS quiz_sets_quiz_type_check,
                DROP CONSTRAINT IF EXISTS quiz_sets_check,
                DROP CONSTRAINT IF EXISTS quiz_sets_module_type_check
        `);
        await client.query(`
            ALTER TABLE quiz_sets
                ADD CONSTRAINT quiz_sets_quiz_type_check
                    CHECK (quiz_type IN ('pretest', 'posttest', 'final')),
                ADD CONSTRAINT quiz_sets_module_type_check CHECK (
                    (quiz_type IN ('pretest', 'posttest') AND module_id IS NOT NULL)
                    OR (quiz_type = 'final' AND module_id IS NULL)
                )
        `);
        await client.query(`
            INSERT INTO quiz_sets (set_key, quiz_type, module_id, passing_score)
            VALUES
                ('posttest-1', 'posttest', 1, 75),
                ('posttest-2', 'posttest', 2, 75),
                ('posttest-3', 'posttest', 3, 75),
                ('posttest-4', 'posttest', 4, 75)
            ON CONFLICT (set_key) DO UPDATE
            SET quiz_type = EXCLUDED.quiz_type,
                module_id = EXCLUDED.module_id,
                passing_score = EXCLUDED.passing_score
        `);
        await client.query('COMMIT');
        console.log('Empat set post-test siap digunakan.');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

migratePosttests()
    .catch(error => {
        console.error('Migrasi post-test gagal:', error.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
