async function isPracticeComplete(pool, userId, moduleId) {
    const result = await pool.query(
        'SELECT 1 FROM module_progress WHERE user_id = $1 AND module_id = $2',
        [userId, moduleId]
    );
    return result.rowCount > 0;
}

module.exports = { isPracticeComplete };
