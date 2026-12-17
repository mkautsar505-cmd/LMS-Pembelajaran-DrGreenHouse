const MYMEMORY_TRANSLATE_URL = 'https://api.mymemory.translated.net/get';
const MAX_MYMEMORY_TEXT_BYTES = 500;

function translationError(status, message, reason) {
    const error = new Error(message);
    error.status = status;
    error.translationReason = reason || 'unavailable';
    return error;
}

function decodeTranslatedText(value) {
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
    const fetchImpl = options && options.fetchImpl ? options.fetchImpl : fetch;
    const translations = [];

    if (texts.some(value => Buffer.byteLength(String(value), 'utf8') > MAX_MYMEMORY_TEXT_BYTES)) {
        throw translationError(
            413,
            'Teks melebihi batas 500 byte per segmen MyMemory.',
            'segment_too_large'
        );
    }

    for (const value of texts) {
        const text = String(value);
        const url = new URL(MYMEMORY_TRANSLATE_URL);
        url.searchParams.set('q', text);
        url.searchParams.set('langpair', 'id|en');

        let response;
        try {
            response = await fetchImpl(url, {
                method: 'GET',
                signal: AbortSignal.timeout(15000)
            });
        } catch (error) {
            throw translationError(502, 'Layanan terjemahan gratis MyMemory tidak dapat dijangkau.');
        }

        if (!response.ok) {
            const isDailyLimit = response.status === 429;
            throw translationError(
                response.status,
                isDailyLimit
                    ? 'Batas harian terjemahan gratis MyMemory telah tercapai.'
                    : 'Layanan terjemahan gratis MyMemory sedang tidak tersedia.',
                isDailyLimit ? 'daily_limit' : 'unavailable'
            );
        }

        let data;
        try {
            data = await response.json();
        } catch (error) {
            throw translationError(502, 'Layanan terjemahan gratis mengirim respons yang tidak valid.');
        }

        if (data && data.quotaFinished) {
            throw translationError(
                429,
                'Batas harian terjemahan gratis MyMemory telah tercapai.',
                'daily_limit'
            );
        }

        const translatedText = data && data.responseData && data.responseData.translatedText;
        if (Number(data && data.responseStatus) !== 200 ||
            typeof translatedText !== 'string' || !translatedText.trim()) {
            throw translationError(502, 'Layanan terjemahan gratis mengirim hasil yang tidak lengkap.');
        }

        translations.push(decodeTranslatedText(translatedText));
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
        if (!error.translationReason) throw error;
        return {
            texts,
            translated: false,
            reason: error.translationReason
        };
    }
}

module.exports = { translateTextsToEnglish, translateTextsToEnglishOrFallback };
