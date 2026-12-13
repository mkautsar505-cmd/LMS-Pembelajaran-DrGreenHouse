require('dotenv').config();

const bcrypt = require('bcryptjs');
const pool = require('../server/db');

async function createMentor() {
    const username = process.env.INITIAL_MENTOR_USERNAME?.trim().toLowerCase();
    const password = process.env.INITIAL_MENTOR_PASSWORD || '';
    const name = process.env.INITIAL_MENTOR_NAME?.trim();

    if (!username || !name || password.length < 6) {
        throw new Error(
            'Atur INITIAL_MENTOR_USERNAME, INITIAL_MENTOR_NAME, dan INITIAL_MENTOR_PASSWORD (minimal 6 karakter).'
        );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
        `INSERT INTO users (username, password_hash, display_name, role)
         VALUES ($1, $2, $3, 'mentor')
         RETURNING user_id, username`,
        [username, passwordHash, name]
    );
    console.log(`Akun mentor ${result.rows[0].username} berhasil dibuat.`);
}

createMentor()
    .catch(error => {
        console.error('Akun mentor gagal dibuat:', error.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
