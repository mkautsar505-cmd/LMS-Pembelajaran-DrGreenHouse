const test = require('node:test');
const assert = require('node:assert/strict');
const {
    translateTextsToEnglish,
    translateTextsToEnglishOrFallback
} = require('../server/quiz-translations');

test('translates Indonesian question text in a batch and decodes HTML entities', async () => {
    let requestBody;
    const translated = await translateTextsToEnglish(
        ['Berapa jumlah tanaman?', 'Pilih jadwal & catatan'],
        {
            apiKey: 'test-key',
            fetchImpl: async (url, options) => {
                assert.equal(url.searchParams.get('key'), 'test-key');
                requestBody = JSON.parse(options.body);
                return {
                    ok: true,
                    json: async () => ({
                        data: {
                            translations: [
                                { translatedText: 'How many plants?' },
                                { translatedText: 'Choose schedule &amp; notes' }
                            ]
                        }
                    })
                };
            }
        }
    );

    assert.deepEqual(requestBody, {
        q: ['Berapa jumlah tanaman?', 'Pilih jadwal & catatan'],
        source: 'id',
        target: 'en',
        format: 'text'
    });
    assert.deepEqual(translated, ['How many plants?', 'Choose schedule & notes']);
});

test('reports when the Google Translation API key is missing', async () => {
    await assert.rejects(
        translateTextsToEnglish(['Pertanyaan'], { apiKey: '' }),
        { status: 503, message: /GOOGLE_TRANSLATE_API_KEY/ }
    );
});

test('keeps the original questions available when English translation is unavailable', async () => {
    const source = ['Pertanyaan kuis', 'Pilihan jawaban'];
    const result = await translateTextsToEnglishOrFallback(source, { apiKey: '' });

    assert.deepEqual(result, { texts: source, translated: false });
});

test('falls back to original questions when the translation provider rejects a request', async () => {
    const source = ['Pertanyaan kuis'];
    const result = await translateTextsToEnglishOrFallback(source, {
        apiKey: 'invalid-key',
        fetchImpl: async () => ({ ok: false, status: 403 })
    });

    assert.deepEqual(result, { texts: source, translated: false });
});

test('splits large question sets into Google API request-size-safe batches', async () => {
    const batchSizes = [];
    const translated = await translateTextsToEnglish(Array.from({ length: 101 }, (_, index) => `Question ${index}`), {
        apiKey: 'test-key',
        fetchImpl: async (url, options) => {
            const body = JSON.parse(options.body);
            batchSizes.push(body.q.length);
            return {
                ok: true,
                json: async () => ({
                    data: { translations: body.q.map(text => ({ translatedText: `${text} translated` })) }
                })
            };
        }
    });

    assert.deepEqual(batchSizes, [100, 1]);
    assert.equal(translated.length, 101);
});

test('reports provider errors without exposing submitted question text', async () => {
    await assert.rejects(
        translateTextsToEnglish(['Teks privat'], {
            apiKey: 'test-key',
            fetchImpl: async () => ({ ok: false, status: 403 })
        }),
        { status: 502, message: /API key/ }
    );
});
