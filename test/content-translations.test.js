const test = require('node:test');
const assert = require('node:assert/strict');
const { translateContentTexts } = require('../server/content-translations');

test('translates valid module content through the shared translation provider', async () => {
    const translated = await translateContentTexts(['Materi singkat', 'Ikuti praktikum'], {
        apiKey: 'test-key',
        fetchImpl: async (url, options) => {
            const body = JSON.parse(options.body);
            assert.deepEqual(body.q, ['Materi singkat', 'Ikuti praktikum']);
            return {
                ok: true,
                json: async () => ({
                    data: {
                        translations: [
                            { translatedText: 'Short lesson' },
                            { translatedText: 'Follow the practice' }
                        ]
                    }
                })
            };
        }
    });

    assert.deepEqual(translated, ['Short lesson', 'Follow the practice']);
});

test('rejects invalid or oversized content translation requests', async t => {
    const cases = [
        { name: 'empty text list', texts: [], status: 400 },
        { name: 'non-text value', texts: ['valid', 42], status: 400 },
        { name: 'too many text values', texts: Array(101).fill('text'), status: 400 },
        { name: 'too much content', texts: ['x'.repeat(20001)], status: 413 }
    ];

    for (const testCase of cases) {
        await t.test(testCase.name, async () => {
            await assert.rejects(
                translateContentTexts(testCase.texts, { apiKey: 'test-key' }),
                error => error.status === testCase.status
            );
        });
    }
});
