const test = require('node:test');
const assert = require('node:assert/strict');
const {
    translateTextsToEnglish,
    translateTextsToEnglishOrFallback
} = require('../server/quiz-translations');

function translatedResponse(text) {
    return {
        ok: true,
        json: async () => ({
            responseStatus: 200,
            responseData: { translatedText: text }
        })
    };
}

test('translates each text through MyMemory and decodes HTML entities', async () => {
    const requestUrls = [];
    const translated = await translateTextsToEnglish(
        ['Berapa jumlah tanaman?', 'Pilih jadwal & catatan'],
        {
            fetchImpl: async url => {
                requestUrls.push(url);
                return translatedResponse(
                    requestUrls.length === 1 ? 'How many plants?' : 'Choose schedule &amp; notes'
                );
            }
        }
    );

    assert.deepEqual(requestUrls.map(url => url.searchParams.get('langpair')), ['id|en', 'id|en']);
    assert.deepEqual(requestUrls.map(url => url.searchParams.get('q')), [
        'Berapa jumlah tanaman?',
        'Pilih jadwal & catatan'
    ]);
    assert.deepEqual(translated, ['How many plants?', 'Choose schedule & notes']);
});

test('preserves original text and identifies exhausted free daily quota', async () => {
    const source = ['Pertanyaan kuis', 'Pilihan jawaban'];
    const result = await translateTextsToEnglishOrFallback(source, {
        fetchImpl: async () => ({
            ok: true,
            json: async () => ({ quotaFinished: true, responseStatus: 200 })
        })
    });

    assert.deepEqual(result, {
        texts: source,
        translated: false,
        reason: 'daily_limit'
    });
});

test('preserves original text when the provider is unavailable', async () => {
    const source = ['Pertanyaan kuis'];
    const result = await translateTextsToEnglishOrFallback(source, {
        fetchImpl: async () => ({ ok: false, status: 503 })
    });

    assert.deepEqual(result, {
        texts: source,
        translated: false,
        reason: 'unavailable'
    });
});

test('rejects a segment exceeding MyMemory’s 500-byte limit', async () => {
    await assert.rejects(
        translateTextsToEnglish(['Short text', 'é'.repeat(251)], {
            fetchImpl: async () => {
                assert.fail('The provider should not be called when any segment is oversized.');
            }
        }),
        { status: 413 }
    );
});

test('does not expose submitted text when the provider request fails', async () => {
    const result = await translateTextsToEnglishOrFallback(['Teks privat'], {
        fetchImpl: async () => {
            throw new Error('network error');
        }
    });

    assert.deepEqual(result, {
        texts: ['Teks privat'],
        translated: false,
        reason: 'unavailable'
    });
    assert.equal(JSON.stringify(result).includes('network error'), false);
});
