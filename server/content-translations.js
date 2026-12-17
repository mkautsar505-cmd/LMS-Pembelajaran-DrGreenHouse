const { translateTextsToEnglish } = require('./quiz-translations');

const MAX_CONTENT_TEXTS = 100;
const MAX_CONTENT_CHARACTERS = 20000;

function contentTranslationError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

async function translateContentTexts(texts, options) {
    if (!Array.isArray(texts) || texts.length === 0 || texts.length > MAX_CONTENT_TEXTS ||
        texts.some(text => typeof text !== 'string' || !text.trim())) {
        throw contentTranslationError(400, 'Daftar teks untuk diterjemahkan tidak valid.');
    }

    if (texts.reduce((total, text) => total + text.length, 0) > MAX_CONTENT_CHARACTERS) {
        throw contentTranslationError(413, 'Konten terjemahan terlalu panjang.');
    }

    return translateTextsToEnglish(texts, options);
}

module.exports = { translateContentTexts };
