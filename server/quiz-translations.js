const GOOGLE_TRANSLATE_URL = 'https://translation.googleapis.com/language/translate/v2';
const MAX_TEXTS_PER_REQUEST = 100;
const MAX_CHARACTERS_PER_REQUEST = 20000;

function translationError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

function decodeGoogleText(value) {
    const entities = {
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&quot;': '"',
        '&#39;': "'",
        '&#x27;': "'"
    };
    return String(value).replace(/&amp;|&lt;|&gt;|&quot;|&#39;|&#x27;/g, entity => entities[entity]);
}

async function translateTextsToEnglish(texts, options) {
    const settings = options || {};
    const apiKey = settings.apiKey === undefined
        ? process.env.GOOGLE_TRANSLATE_API_KEY
        : settings.apiKey;
    const fetchImpl = settings.fetchImpl || fetch;

    if (!apiKey) {
        throw translationError(
            503,
            'Terjemahan Inggris belum diaktifkan. Admin perlu mengatur GOOGLE_TRANSLATE_API_KEY di Railway.'
        );
    }

    const translations = [];
    for (let start = 0; start < texts.length;) {
        const batch = [];
        let characterCount = 0;
        while (start < texts.length && batch.length < MAX_TEXTS_PER_REQUEST) {
            const text = String(texts[start]);
            if (batch.length && characterCount + text.length > MAX_CHARACTERS_PER_REQUEST) break;
            batch.push(text);
            characterCount += text.length;
            start += 1;
        }
        const url = new URL(GOOGLE_TRANSLATE_URL);
        url.searchParams.set('key', apiKey);

        let response;
        try {
            response = await fetchImpl(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    q: batch,
                    source: 'id',
                    target: 'en',
                    format: 'text'
                }),
                signal: AbortSignal.timeout(15000)
            });
        } catch (error) {
            throw translationError(502, 'Layanan terjemahan tidak dapat dijangkau. Coba lagi nanti.');
        }

        if (!response.ok) {
            console.error(`Google Cloud Translation returned HTTP ${response.status}.`);
            throw translationError(
                502,
                'Terjemahan otomatis gagal. Periksa API key dan pengaturan Google Cloud Translation.'
            );
        }

        let data;
        try {
            data = await response.json();
        } catch (error) {
            throw translationError(502, 'Layanan terjemahan mengirim respons yang tidak valid.');
        }

        const translatedTexts = data && data.data && data.data.translations;
        if (!Array.isArray(translatedTexts) || translatedTexts.length !== batch.length ||
            translatedTexts.some(item => typeof item.translatedText !== 'string')) {
            throw translationError(502, 'Layanan terjemahan mengirim hasil yang tidak lengkap.');
        }

        translations.push(...translatedTexts.map(item => decodeGoogleText(item.translatedText)));
    }

    return translations;
}

async function translateTextsToEnglishOrFallback(texts, options) {
    try {
        return {
            texts: await translateTextsToEnglish(texts, options),
            translated: true
        };
    } catch (error) {
        if (error.status !== 502 && error.status !== 503) throw error;
        return { texts, translated: false };
    }
}

module.exports = { translateTextsToEnglish, translateTextsToEnglishOrFallback };
