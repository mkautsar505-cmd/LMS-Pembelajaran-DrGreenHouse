require('dotenv').config();

const pool = require('../server/db');

async function migrateQuizTranslations() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS quiz_question_translations (
            question_id BIGINT NOT NULL REFERENCES quiz_questions (question_id)
                ON UPDATE CASCADE
                ON DELETE CASCADE,
            language_code VARCHAR(2) NOT NULL CHECK (language_code = 'en'),
            question_text TEXT NOT NULL,
            option_a TEXT NOT NULL,
            option_b TEXT NOT NULL,
            option_c TEXT NOT NULL,
            translated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (question_id, language_code)
        )
    `);
    console.log('Tabel terjemahan soal kuis siap digunakan.');
}

migrateQuizTranslations()
    .catch(error => {
        console.error('Migrasi terjemahan soal gagal:', error.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
