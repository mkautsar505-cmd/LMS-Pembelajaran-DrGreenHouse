const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const crypto = require('crypto');
const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('./server/db');
const { translateTextsToEnglishOrFallback } = require('./server/quiz-translations');
const { isPracticeComplete } = require('./server/quiz-access');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, 'public');
const SESSION_COOKIE = 'greenhouse_lms_session';
const SESSION_DURATION_SECONDS = 8 * 60 * 60;
const configuredSecret = process.env.SESSION_SECRET || '';
if ((process.env.NODE_ENV === 'production' || process.env.VERCEL) && configuredSecret.length < 32) {
    throw new Error('SESSION_SECRET wajib diatur minimal 32 karakter untuk deployment production/Vercel.');
}
const sessionSecret = configuredSecret.length >= 32
    ? configuredSecret
    : crypto.randomBytes(32).toString('hex');
const PUBLIC_PAGES = new Set([
    'index.html',
    'login.html',
    'dashboard-mentor.html',
    'dashboard-lapangan.html',
    'module-detail.html',
    'simulation.html',
    'quiz.html'
]);

app.disable('x-powered-by');
app.use((req, res, next) => {
    res.set({
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
    });
    next();
});
app.use(express.json({ limit: '100kb' }));
app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return next();

    const requestOrigin = req.get('origin');
    const requestHost = req.get('host');
    if (!requestOrigin || !requestHost) {
        return res.status(403).json({ error: 'Permintaan lintas situs tidak diizinkan.' });
    }

    let origin;
    try {
        origin = new URL(requestOrigin);
    } catch (error) {
        return res.status(403).json({ error: 'Permintaan lintas situs tidak diizinkan.' });
    }

    const secureDeployment = process.env.VERCEL || process.env.NODE_ENV === 'production';
    const expectedProtocol = secureDeployment ? 'https:' : `${req.protocol}:`;
    const allowedOrigins = (process.env.ALLOWED_ORIGINS || process.env.FRONTEND_ORIGIN || '')
        .split(',')
        .map(value => value.trim())
        .filter(Boolean);
    if (origin.host.toLowerCase() === 'lmspembelajarandrgreenhouse.netlify.app') {
        allowedOrigins.push('https://lmspembelajarandrgreenhouse.netlify.app');
    }
    const originAllowed = allowedOrigins.some(value => {
        try {
            const allowed = new URL(value);
            return allowed.protocol === origin.protocol && allowed.host.toLowerCase() === origin.host.toLowerCase();
        } catch (error) {
            return false;
        }
    });
    const sameOrigin = origin.protocol === expectedProtocol && origin.host.toLowerCase() === requestHost.toLowerCase();
    if (!originAllowed && !sameOrigin) {
        return res.status(403).json({ error: 'Permintaan lintas situs tidak diizinkan.' });
    }
    next();
});

function httpError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

function asyncRoute(handler) {
    return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function publicUser(row) {
    return {
        id: String(row.user_id),
        username: row.username,
        name: row.display_name,
        role: row.role,
        greenhouse: row.greenhouse || ''
    };
}

function signSession(userId) {
    const payload = Buffer.from(JSON.stringify({
        userId: String(userId),
        expiresAt: Date.now() + SESSION_DURATION_SECONDS * 1000
    })).toString('base64url');
    const signature = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
    return `${payload}.${signature}`;
}

function readCookie(req, name) {
    const cookieHeader = req.headers.cookie || '';
    const item = cookieHeader.split(';').map(value => value.trim()).find(value => value.startsWith(`${name}=`));
    if (!item) return null;
    try {
        return decodeURIComponent(item.slice(name.length + 1));
    } catch (error) {
        return null;
    }
}

function verifySession(token) {
    if (!token) return null;
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return null;

    const expected = crypto.createHmac('sha256', sessionSecret).update(payload).digest();
    let received;
    try {
        received = Buffer.from(signature, 'base64url');
    } catch (error) {
        return null;
    }
    if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) return null;

    try {
        const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        return session.expiresAt > Date.now() ? session.userId : null;
    } catch (error) {
        return null;
    }
}

async function findSessionUser(req) {
    const userId = verifySession(readCookie(req, SESSION_COOKIE));
    if (!userId) return null;
    const result = await pool.query(
        'SELECT user_id, username, display_name, role, greenhouse FROM users WHERE user_id = $1 AND is_active = TRUE',
        [userId]
    );
    return result.rows[0] || null;
}

const requireAuth = asyncRoute(async (req, res, next) => {
    req.user = await findSessionUser(req);
    if (!req.user) throw httpError(401, 'Sesi login berakhir. Silakan masuk kembali.');
    next();
});

const requireMentor = asyncRoute(async (req, res, next) => {
    req.user = await findSessionUser(req);
    if (!req.user) throw httpError(401, 'Sesi login berakhir. Silakan masuk kembali.');
    if (req.user.role !== 'mentor') throw httpError(403, 'Akses hanya tersedia untuk mentor.');
    next();
});

function canAccessUser(req, userId) {
    return req.user.role === 'mentor' || String(req.user.user_id) === String(userId);
}

async function loadProgress(userId) {
    const progress = {
        m1: false,
        m2: false,
        m3: false,
        m4: false,
        quizScore: null
    };
    const completed = await pool.query(
        'SELECT module_id FROM module_progress WHERE user_id = $1',
        [userId]
    );
    completed.rows.forEach(row => {
        progress[`m${row.module_id}`] = true;
    });

    const results = await pool.query(
        `SELECT qs.set_key, qs.quiz_type, qs.module_id, qr.score, qr.answers_json
         FROM quiz_results qr
         JOIN quiz_sets qs ON qs.quiz_set_id = qr.quiz_set_id
         WHERE qr.user_id = $1`,
        [userId]
    );
    results.rows.forEach(row => {
        if (row.set_key === 'final') {
            progress.quizScore = row.score;
            progress.finalAnswers = row.answers_json;
        } else if (row.quiz_type === 'pretest' || row.set_key.startsWith('pretest-')) {
            progress[`pretestM${row.module_id}`] = row.score;
            progress[`pretestAnswersM${row.module_id}`] = row.answers_json;
        } else if (row.quiz_type === 'posttest') {
            progress[`posttestM${row.module_id}`] = row.score;
            progress[`posttestAnswersM${row.module_id}`] = row.answers_json;
        }
    });
    return progress;
}

async function checkModuleAvailability(userId, moduleId) {
    if (moduleId === 1) return { open: true, reason: 'Modul pertama tersedia tanpa jadwal khusus.' };
    if (moduleId < 1 || moduleId > 4) throw httpError(400, 'Modul tidak valid.');

    const previous = await pool.query(
        'SELECT 1 FROM module_progress WHERE user_id = $1 AND module_id = $2',
        [userId, moduleId - 1]
    );
    if (!previous.rowCount) {
        return { open: false, reason: `Selesaikan Modul ${moduleId - 1} terlebih dahulu.` };
    }

    const schedule = await pool.query(
        'SELECT opens_at FROM module_schedules WHERE user_id = $1 AND module_id = $2',
        [userId, moduleId]
    );
    if (!schedule.rowCount) {
        return { open: false, reason: 'Belum dijadwalkan oleh mentor lapangan.', opensAt: null };
    }

    const opensAt = schedule.rows[0].opens_at;
    if (new Date(opensAt).getTime() > Date.now()) {
        return { open: false, reason: `Dibuka pada ${new Date(opensAt).toISOString()}.`, opensAt };
    }
    return { open: true, reason: 'Modul tersedia.', opensAt };
}

async function checkFinalQuizAvailability(userId) {
    const completed = await pool.query(
        'SELECT module_id FROM module_progress WHERE user_id = $1',
        [userId]
    );
    const completeIds = new Set(completed.rows.map(row => Number(row.module_id)));
    const incomplete = [1, 2, 3, 4].filter(moduleId => !completeIds.has(moduleId));
    return incomplete.length
        ? {
            open: false,
            reason: `Selesaikan seluruh rangkaian modul terlebih dahulu. Modul belum selesai: ${incomplete.join(', ')}.`
        }
        : { open: true, reason: 'Seluruh rangkaian modul telah selesai.' };
}

async function ensurePosttestAvailable(userId, moduleId) {
    if (!await isPracticeComplete(pool, userId, moduleId)) {
        throw httpError(403, `Selesaikan praktikum Modul ${moduleId} terlebih dahulu untuk membuka post-test.`);
    }
}

async function getQuizSet(setKey) {
    const result = await pool.query(
        'SELECT quiz_set_id, set_key, quiz_type, module_id, passing_score FROM quiz_sets WHERE set_key = $1',
        [setKey]
    );
    if (!result.rowCount) throw httpError(404, 'Kuis tidak ditemukan.');
    return result.rows[0];
}

function toQuestion(row, includeAnswer) {
    const question = {
        id: String(row.question_id),
        text: row.question_text,
        options: [row.option_a, row.option_b, row.option_c]
    };
    if (includeAnswer) question.answer = { A: 0, B: 1, C: 2 }[row.correct_option];
    return question;
}

function applyQuestionTranslations(rows, translationsById) {
    return rows.map(row => {
        const translation = translationsById.get(String(row.question_id));
        if (!translation) return row;
        return {
            ...row,
            question_text: translation.question_text,
            option_a: translation.option_a,
            option_b: translation.option_b,
            option_c: translation.option_c
        };
    });
}

async function localizeQuestionRows(rows, language) {
    if (language !== 'en' || !rows.length) {
        return { rows, translationWarning: null };
    }

    const questionIds = rows.map(row => row.question_id);
    const cachedResult = await pool.query(
        `SELECT question_id, question_text, option_a, option_b, option_c
         FROM quiz_question_translations
         WHERE language_code = 'en' AND question_id = ANY($1::bigint[])`,
        [questionIds]
    );
    const translationsById = new Map(
        cachedResult.rows.map(row => [String(row.question_id), row])
    );
    const missingRows = rows.filter(row => !translationsById.has(String(row.question_id)));

    if (missingRows.length) {
        const failureReasons = new Set();
        for (const row of missingRows) {
            const result = await translateTextsToEnglishOrFallback([
                row.question_text,
                row.option_a,
                row.option_b,
                row.option_c
            ]);
            if (!result.translated) {
                failureReasons.add(result.reason);
                if (result.reason !== 'segment_too_large') break;
                continue;
            }

            const translated = {
                question_id: row.question_id,
                question_text: result.texts[0],
                option_a: result.texts[1],
                option_b: result.texts[2],
                option_c: result.texts[3]
            };
            await pool.query(
                `INSERT INTO quiz_question_translations (
                    question_id, language_code, question_text, option_a, option_b, option_c
                 )
                 VALUES ($1, 'en', $2, $3, $4, $5)
                 ON CONFLICT (question_id, language_code) DO NOTHING`,
                [
                    translated.question_id,
                    translated.question_text,
                    translated.option_a,
                    translated.option_b,
                    translated.option_c
                ]
            );
            translationsById.set(String(row.question_id), translated);
        }

        if (failureReasons.size) {
            const failureReason = failureReasons.has('daily_limit')
                ? 'daily_limit'
                : failureReasons.has('unavailable')
                    ? 'unavailable'
                    : 'segment_too_large';
            console.warn(`MyMemory quiz translation stopped: ${Array.from(failureReasons).join(', ')}.`);
            return {
                rows: applyQuestionTranslations(rows, translationsById),
                translationWarning: failureReason === 'daily_limit'
                    ? 'Batas harian terjemahan gratis MyMemory telah tercapai. Soal yang belum diterjemahkan tetap ditampilkan dalam Bahasa Indonesia.'
                    : failureReason === 'segment_too_large'
                        ? 'Sebagian teks soal melebihi batas 500 byte MyMemory per segmen. Soal tersebut tetap ditampilkan dalam Bahasa Indonesia.'
                    : 'Layanan terjemahan gratis MyMemory sedang tidak tersedia. Soal yang belum diterjemahkan tetap ditampilkan dalam Bahasa Indonesia.'
            };
        }
    }

    return {
        rows: applyQuestionTranslations(rows, translationsById),
        translationWarning: null
    };
}

async function loadNotes(userId, moduleId) {
    const values = [userId];
    let filter = '';
    if (moduleId) {
        values.push(moduleId);
        filter = 'AND n.module_id = $2';
    }
    const result = await pool.query(
        `SELECT n.note_id, n.module_id, n.note_text, n.created_at,
                mentor.display_name AS mentor_name
         FROM module_notes n
         JOIN users mentor ON mentor.user_id = n.mentor_id
         WHERE n.user_id = $1 ${filter}
         ORDER BY n.created_at DESC`,
        values
    );
    return result.rows.map(row => ({
        id: String(row.note_id),
        moduleId: Number(row.module_id),
        text: row.note_text,
        mentorName: row.mentor_name,
        createdAt: row.created_at
    }));
}

app.get('/api/health', asyncRoute(async (req, res) => {
    await pool.query('SELECT 1');
    res.json({ ok: true });
}));

app.post('/api/auth/login', asyncRoute(async (req, res) => {
    const username = typeof req.body.username === 'string' ? req.body.username.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (!username || !password) throw httpError(400, 'Nama pengguna dan kata sandi wajib diisi.');

    const result = await pool.query(
        `SELECT user_id, username, display_name, role, greenhouse, password_hash
         FROM users
         WHERE LOWER(username) = $1 AND is_active = TRUE`,
        [username]
    );
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        throw httpError(401, 'Nama pengguna atau kata sandi tidak sesuai.');
    }

    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    res.setHeader(
        'Set-Cookie',
        `${SESSION_COOKIE}=${encodeURIComponent(signSession(user.user_id))}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DURATION_SECONDS}${secure}`
    );
    res.json({ user: publicUser(user) });
}));

app.post('/api/auth/logout', (req, res) => {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
    res.setHeader('Set-Cookie', `${SESSION_COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`);
    res.status(204).end();
});

app.get('/api/auth/me', asyncRoute(async (req, res) => {
    const user = await findSessionUser(req);
    res.json({ user: user ? publicUser(user) : null });
}));

app.get('/api/users/:userId/progress', requireAuth, asyncRoute(async (req, res) => {
    if (!canAccessUser(req, req.params.userId)) throw httpError(403, 'Tidak dapat melihat progres akun lain.');
    const user = await pool.query(
        'SELECT user_id FROM users WHERE user_id = $1 AND is_active = TRUE',
        [req.params.userId]
    );
    if (!user.rowCount) throw httpError(404, 'Akun tidak ditemukan.');
    res.json(await loadProgress(req.params.userId));
}));

app.get('/api/modules/:moduleId/availability', requireAuth, asyncRoute(async (req, res) => {
    const moduleId = Number(req.params.moduleId);
    const userId = req.query.userId || req.user.user_id;
    if (!canAccessUser(req, userId)) throw httpError(403, 'Tidak dapat memeriksa modul akun lain.');
    res.json(await checkModuleAvailability(userId, moduleId));
}));

app.get('/api/quiz-availability', requireAuth, asyncRoute(async (req, res) => {
    const userId = req.query.userId || req.user.user_id;
    if (!canAccessUser(req, userId)) throw httpError(403, 'Tidak dapat memeriksa kuis akun lain.');
    res.json(await checkFinalQuizAvailability(userId));
}));

app.post('/api/progress/complete', requireAuth, asyncRoute(async (req, res) => {
    const moduleId = Number(req.body.moduleId);
    const userId = req.user.role === 'mentor' && req.body.userId
        ? String(req.body.userId)
        : String(req.user.user_id);
    if (!Number.isInteger(moduleId) || moduleId < 1 || moduleId > 4) {
        throw httpError(400, 'Modul tidak valid.');
    }
    if (!canAccessUser(req, userId)) throw httpError(403, 'Tidak dapat mengubah progres akun lain.');
    if (req.user.role !== 'mentor') {
        const availability = await checkModuleAvailability(userId, moduleId);
        if (!availability.open) throw httpError(403, availability.reason);
    }

    const target = await pool.query(
        `SELECT user_id FROM users
         WHERE user_id = $1 AND is_active = TRUE
           AND ($2::BOOLEAN = FALSE OR role = 'farmer')`,
        [userId, req.user.role === 'mentor' && String(userId) !== String(req.user.user_id)]
    );
    if (!target.rowCount) throw httpError(404, 'Akun tidak ditemukan.');

    const result = await pool.query(
        `INSERT INTO module_progress (user_id, module_id)
         VALUES ($1, $2)
         ON CONFLICT (user_id, module_id) DO NOTHING
         RETURNING user_id`,
        [userId, moduleId]
    );
    if (result.rowCount) {
        await pool.query(
            `INSERT INTO module_completion_notifications (user_id, module_id)
             VALUES ($1, $2)
             ON CONFLICT (user_id, module_id) DO NOTHING`,
            [userId, moduleId]
        );
    }
    res.json({
        completed: true,
        newlyCompleted: Boolean(result.rowCount),
        progress: await loadProgress(userId)
    });
}));

app.get('/api/farmers', requireMentor, asyncRoute(async (req, res) => {
    const result = await pool.query(
        `WITH progress_counts AS (
            SELECT user_id, COUNT(*)::INTEGER AS completed_modules
            FROM module_progress
            GROUP BY user_id
        ),
        final_scores AS (
            SELECT qr.user_id, qr.score
            FROM quiz_results qr
            JOIN quiz_sets qs ON qs.quiz_set_id = qr.quiz_set_id
            WHERE qs.set_key = 'final'
        ),
        note_counts AS (
            SELECT user_id, COUNT(*)::INTEGER AS note_count
            FROM module_notes
            GROUP BY user_id
        )
        SELECT u.user_id, u.username, u.display_name, u.greenhouse,
               COALESCE(pc.completed_modules, 0) AS completed_modules,
               fs.score AS quiz_score,
               COALESCE(nc.note_count, 0) AS note_count
        FROM users u
        LEFT JOIN progress_counts pc ON pc.user_id = u.user_id
        LEFT JOIN final_scores fs ON fs.user_id = u.user_id
        LEFT JOIN note_counts nc ON nc.user_id = u.user_id
        WHERE u.role = 'farmer' AND u.is_active = TRUE
        ORDER BY u.display_name`
    );
    res.json({
        farmers: result.rows.map(row => ({
            ...publicUser(row),
            completedModules: Number(row.completed_modules),
            quizScore: row.quiz_score === null ? null : Number(row.quiz_score),
            noteCount: Number(row.note_count)
        }))
    });
}));

app.post('/api/farmers', requireMentor, asyncRoute(async (req, res) => {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const username = typeof req.body.username === 'string' ? req.body.username.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const greenhouse = typeof req.body.greenhouse === 'string' ? req.body.greenhouse.trim() : '';
    if (!name || !username || !password) throw httpError(400, 'Nama petani, nama pengguna, dan kata sandi wajib diisi.');
    if (password.length < 6) throw httpError(400, 'Kata sandi harus terdiri dari sedikitnya 6 karakter.');

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
        `INSERT INTO users (username, password_hash, display_name, role, greenhouse)
         VALUES ($1, $2, $3, 'farmer', $4)
         RETURNING user_id, username, display_name, role, greenhouse`,
        [username, passwordHash, name, greenhouse || null]
    );
    res.status(201).json({ user: publicUser(result.rows[0]) });
}));

app.patch('/api/farmers/:userId/password', requireMentor, asyncRoute(async (req, res) => {
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    if (password.length < 6) throw httpError(400, 'Kata sandi baru harus terdiri dari sedikitnya 6 karakter.');
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
        `UPDATE users
         SET password_hash = $1
         WHERE user_id = $2 AND role = 'farmer' AND is_active = TRUE
         RETURNING display_name`,
        [passwordHash, req.params.userId]
    );
    if (!result.rowCount) throw httpError(404, 'Akun petani tidak ditemukan.');
    res.json({ message: `Kata sandi akun ${result.rows[0].display_name} berhasil direset.` });
}));

app.delete('/api/farmers/:userId', requireMentor, asyncRoute(async (req, res) => {
    const result = await pool.query(
        `UPDATE users
         SET is_active = FALSE
         WHERE user_id = $1 AND role = 'farmer' AND is_active = TRUE
         RETURNING display_name`,
        [req.params.userId]
    );
    if (!result.rowCount) throw httpError(404, 'Akun petani tidak ditemukan.');
    res.json({ message: `Akun ${result.rows[0].display_name} berhasil dihapus.` });
}));

app.post('/api/schedules', requireMentor, asyncRoute(async (req, res) => {
    const userIds = Array.isArray(req.body.userIds) ? [...new Set(req.body.userIds.map(String))] : [];
    const moduleId = Number(req.body.moduleId);
    const opensAt = typeof req.body.opensAt === 'string' ? req.body.opensAt : '';
    if (!userIds.length) throw httpError(400, 'Pilih sedikitnya satu akun petani.');
    if (![2, 3, 4].includes(moduleId)) throw httpError(400, 'Modul jadwal tidak valid.');
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(opensAt)) throw httpError(400, 'Tentukan waktu pembukaan modul.');

    const targets = await pool.query(
        `SELECT user_id FROM users
         WHERE user_id = ANY($1::bigint[]) AND role = 'farmer' AND is_active = TRUE`,
        [userIds]
    );
    if (targets.rowCount !== userIds.length) throw httpError(400, 'Daftar akun petani tidak valid.');

    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        for (const userId of userIds) {
            await client.query(
                `INSERT INTO module_schedules (user_id, module_id, scheduled_by, opens_at)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT (user_id, module_id)
                 DO UPDATE SET scheduled_by = EXCLUDED.scheduled_by, opens_at = EXCLUDED.opens_at`,
                [userId, moduleId, req.user.user_id, opensAt]
            );
        }
        await client.query('COMMIT');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
    res.json({ scheduledCount: userIds.length });
}));

app.get('/api/farmers/:userId/details', requireMentor, asyncRoute(async (req, res) => {
    const userResult = await pool.query(
        `SELECT user_id, username, display_name, role, greenhouse
         FROM users WHERE user_id = $1 AND role = 'farmer' AND is_active = TRUE`,
        [req.params.userId]
    );
    if (!userResult.rowCount) throw httpError(404, 'Akun petani tidak ditemukan.');
    const user = publicUser(userResult.rows[0]);
    const [progress, schedules, notes] = await Promise.all([
        loadProgress(user.id),
        pool.query(
            'SELECT module_id, opens_at FROM module_schedules WHERE user_id = $1',
            [user.id]
        ),
        loadNotes(user.id)
    ]);
    res.json({
        user,
        progress,
        schedules: Object.fromEntries(schedules.rows.map(row => [row.module_id, row.opens_at])),
        notes
    });
}));

app.get('/api/users/:userId/notes', requireAuth, asyncRoute(async (req, res) => {
    if (!canAccessUser(req, req.params.userId)) throw httpError(403, 'Tidak dapat melihat catatan akun lain.');
    const moduleId = req.query.moduleId ? Number(req.query.moduleId) : null;
    if (moduleId !== null && (!Number.isInteger(moduleId) || moduleId < 1 || moduleId > 4)) {
        throw httpError(400, 'Modul tidak valid.');
    }
    res.json({ notes: await loadNotes(req.params.userId, moduleId) });
}));

app.post('/api/notes', requireMentor, asyncRoute(async (req, res) => {
    const userId = String(req.body.userId || '');
    const moduleId = Number(req.body.moduleId);
    const noteText = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    if (!userId || !Number.isInteger(moduleId) || moduleId < 1 || moduleId > 4 || !noteText) {
        throw httpError(400, 'Lengkapi petani, modul, dan catatan.');
    }
    const completed = await pool.query(
        'SELECT 1 FROM module_progress WHERE user_id = $1 AND module_id = $2',
        [userId, moduleId]
    );
    if (!completed.rowCount) throw httpError(400, 'Catatan hanya dapat diberikan pada modul yang sudah dikerjakan.');

    const result = await pool.query(
        `INSERT INTO module_notes (user_id, module_id, mentor_id, note_text)
         VALUES ($1, $2, $3, $4)
         RETURNING note_id, module_id, note_text, created_at`,
        [userId, moduleId, req.user.user_id, noteText]
    );
    res.status(201).json({
        note: {
            id: String(result.rows[0].note_id),
            moduleId: Number(result.rows[0].module_id),
            text: result.rows[0].note_text,
            mentorName: req.user.display_name,
            createdAt: result.rows[0].created_at
        },
        message: `Catatan untuk Modul ${moduleId} berhasil disimpan.`
    });
}));

app.get('/api/notifications', requireMentor, asyncRoute(async (req, res) => {
    const result = await pool.query(
        `SELECT n.notification_id, n.user_id, n.module_id, n.is_read, n.created_at,
                u.display_name, m.title
         FROM module_completion_notifications n
         JOIN users u ON u.user_id = n.user_id
         JOIN modules m ON m.module_id = n.module_id
         WHERE u.is_active = TRUE
         ORDER BY n.created_at DESC
         LIMIT 100`
    );
    res.json({
        notifications: result.rows.map(row => ({
            id: String(row.notification_id),
            userId: String(row.user_id),
            moduleId: Number(row.module_id),
            farmerName: row.display_name,
            moduleTitle: row.title,
            message: `${row.display_name} telah menyelesaikan Modul ${row.module_id}.`,
            createdAt: row.created_at,
            read: row.is_read
        }))
    });
}));

app.patch('/api/notifications/read', requireMentor, asyncRoute(async (req, res) => {
    await pool.query(
        `UPDATE module_completion_notifications n
         SET is_read = TRUE
         FROM users u
         WHERE n.user_id = u.user_id AND u.is_active = TRUE AND n.is_read = FALSE`
    );
    res.status(204).end();
}));

app.get('/api/quizzes/:setKey', requireAuth, asyncRoute(async (req, res) => {
    const quizSet = await getQuizSet(req.params.setKey);
    const language = req.query.language || 'id';
    if (!['id', 'en'].includes(language)) throw httpError(400, 'Bahasa kuis tidak didukung.');
    if (quizSet.quiz_type === 'posttest' && req.user.role !== 'mentor') {
        await ensurePosttestAvailable(req.user.user_id, quizSet.module_id);
    }
    if (quizSet.set_key === 'final' && req.user.role !== 'mentor') {
        const availability = await checkFinalQuizAvailability(req.user.user_id);
        if (!availability.open) throw httpError(403, availability.reason);
    }
    const result = await pool.query(
        `SELECT question_id, question_text, option_a, option_b, option_c, correct_option
         FROM quiz_questions
         WHERE quiz_set_id = $1
         ORDER BY question_order`,
        [quizSet.quiz_set_id]
    );
    const localized = await localizeQuestionRows(result.rows, language);
    const includeAnswers = req.user.role === 'mentor' && req.query.includeAnswers === 'true';
    res.json({
        quiz: {
            key: quizSet.set_key,
            type: quizSet.quiz_type,
            moduleId: quizSet.module_id,
            passingScore: quizSet.passing_score
        },
        questions: localized.rows.map(row => toQuestion(row, includeAnswers)),
        translationWarning: localized.translationWarning
    });
}));

app.post('/api/quizzes/:setKey/questions', requireMentor, asyncRoute(async (req, res) => {
    const quizSet = await getQuizSet(req.params.setKey);
    const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
    const options = Array.isArray(req.body.options) ? req.body.options.map(option => String(option).trim()) : [];
    const answer = Number(req.body.answer);
    if (!text || text.length > 500 || options.length !== 3 ||
        options.some(option => !option || option.length > 300) ||
        !Number.isInteger(answer) || answer < 0 || answer > 2) {
        throw httpError(400, 'Isi pertanyaan, tiga pilihan, dan jawaban benar dengan lengkap.');
    }
    const result = await pool.query(
        `INSERT INTO quiz_questions (
            quiz_set_id, question_order, question_text, option_a, option_b, option_c, correct_option
         )
         SELECT $1, COALESCE(MAX(question_order), 0) + 1, $2, $3, $4, $5, $6
         FROM quiz_questions
         WHERE quiz_set_id = $1
         RETURNING question_id`,
        [quizSet.quiz_set_id, text, options[0], options[1], options[2], ['A', 'B', 'C'][answer]]
    );
    res.status(201).json({ questionId: String(result.rows[0].question_id) });
}));

app.delete('/api/quiz-questions/:questionId', requireMentor, asyncRoute(async (req, res) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const question = await client.query(
            'SELECT quiz_set_id FROM quiz_questions WHERE question_id = $1 FOR UPDATE',
            [req.params.questionId]
        );
        if (!question.rowCount) throw httpError(404, 'Pertanyaan tidak ditemukan.');
        const count = await client.query(
            'SELECT COUNT(*)::INTEGER AS count FROM quiz_questions WHERE quiz_set_id = $1',
            [question.rows[0].quiz_set_id]
        );
        if (count.rows[0].count <= 1) throw httpError(400, 'Kuis harus memiliki sedikitnya satu pertanyaan.');
        await client.query('DELETE FROM quiz_questions WHERE question_id = $1', [req.params.questionId]);
        await client.query('COMMIT');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
    res.status(204).end();
}));

app.post('/api/quizzes/:setKey/submit', requireAuth, asyncRoute(async (req, res) => {
    const quizSet = await getQuizSet(req.params.setKey);
    if (quizSet.quiz_type === 'posttest' && req.user.role !== 'mentor') {
        await ensurePosttestAvailable(req.user.user_id, quizSet.module_id);
    }
    if (quizSet.set_key === 'final' && req.user.role !== 'mentor') {
        const availability = await checkFinalQuizAvailability(req.user.user_id);
        if (!availability.open) throw httpError(403, availability.reason);
    }
    const result = await pool.query(
        `SELECT question_id, question_text, option_a, option_b, option_c, correct_option
         FROM quiz_questions
         WHERE quiz_set_id = $1
         ORDER BY question_order`,
        [quizSet.quiz_set_id]
    );
    const questions = result.rows;
    const answers = req.body.answers;
    if (!questions.length) throw httpError(400, 'Kuis belum memiliki pertanyaan.');
    if (!Array.isArray(answers) || answers.length !== questions.length ||
        answers.some(answer => !Number.isInteger(answer) || answer < 0 || answer > 2)) {
        throw httpError(400, 'Jawaban kuis tidak lengkap atau tidak valid.');
    }

    const review = questions.map((question, index) => {
        const options = [question.option_a, question.option_b, question.option_c];
        const correctAnswer = { A: 0, B: 1, C: 2 }[question.correct_option];
        return {
            text: question.question_text,
            options,
            selected: answers[index],
            answer: correctAnswer,
            correct: answers[index] === correctAnswer
        };
    });
    const correctCount = review.filter(answer => answer.correct).length;
    const score = Math.round(correctCount / questions.length * 100);
    await pool.query(
        `INSERT INTO quiz_results (user_id, quiz_set_id, score, answers_json)
         VALUES ($1, $2, $3, $4::jsonb)
         ON CONFLICT (user_id, quiz_set_id)
         DO UPDATE SET score = EXCLUDED.score,
                       answers_json = EXCLUDED.answers_json,
                       submitted_at = CURRENT_TIMESTAMP`,
        [req.user.user_id, quizSet.quiz_set_id, score, JSON.stringify(answers)]
    );
    res.json({
        score,
        passed: score >= quizSet.passing_score,
        passingScore: quizSet.passing_score,
        review
    });
}));

app.get('/', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'index.html')));
app.get('/:page', (req, res, next) => {
    if (!PUBLIC_PAGES.has(req.params.page)) return next();
    res.sendFile(path.join(PUBLIC_DIR, req.params.page));
});
app.use('/js', express.static(path.join(PUBLIC_DIR, 'js'), { dotfiles: 'deny' }));
app.use('/css', express.static(path.join(PUBLIC_DIR, 'css'), { dotfiles: 'deny' }));
app.use('/assets', express.static(path.join(PUBLIC_DIR, 'assets'), { dotfiles: 'deny' }));
app.use('/api', (req, res) => res.status(404).json({ error: 'Endpoint API tidak ditemukan.' }));

app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.code === '23505') {
        return res.status(409).json({ error: 'Nama pengguna atau data tersebut sudah digunakan.' });
    }
    if (error.code === '22P02' || error.code === '22007') {
        return res.status(400).json({ error: 'Format data tidak valid.' });
    }
    if ((error.code && (error.code.startsWith('08') || error.code === '28P01' || error.code === '3D000')) ||
        error.code === 'ECONNREFUSED') {
        console.error('PostgreSQL connection error:', error.message);
        return res.status(503).json({ error: 'Database PostgreSQL tidak dapat dijangkau. Periksa environment variables database.' });
    }
    const status = Number.isInteger(error.status) ? error.status : 500;
    if (status >= 500) console.error('Server error:', error.message);
    res.status(status).json({
        error: status >= 500 ? 'Terjadi kesalahan pada server.' : error.message
    });
});

if (require.main === module) {
    app.listen(PORT, () => {
        if (!configuredSecret || configuredSecret.length < 32) {
            console.warn('SESSION_SECRET belum diatur; sesi login akan berakhir saat server dimulai ulang.');
        }
        console.log(`Dr. GreenHouse LMS berjalan di http://127.0.0.1:${PORT}`);
    });
}

module.exports = app;
