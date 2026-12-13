const quizParams = new URLSearchParams(window.location.search);
const isPretest = quizParams.get('mode') === 'pretest';
const pretestModule = Number(quizParams.get('module')) || 1;
const activeSetKey = isPretest ? `pretest-${pretestModule}` : 'final';
let activeQuestions = [];

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

async function loadQuestions(setKey) {
    const result = await window.lmsApi.questions(setKey);
    return result.questions;
}

async function renderQuiz() {
    activeQuestions = await loadQuestions(activeSetKey);
    document.getElementById('quiz-title').textContent = isPretest
        ? `Test Awal Modul ${pretestModule}`
        : 'Kuis Pemahaman';
    document.getElementById('quiz-description').textContent = isPretest
        ? `Jawablah ${activeQuestions.length} soal untuk mengukur pemahaman awal sebelum memulai modul.`
        : `Jawablah ${activeQuestions.length} soal untuk mendapatkan nilai akhir hingga 100.`;

    document.getElementById('question-list').innerHTML = activeQuestions.length
        ? activeQuestions.map((question, questionIndex) =>
            `<div class="question-card">
                <div class="question-title">${questionIndex + 1}. ${escapeHTML(question.text)}</div>
                <div class="options-list">
                    ${question.options.map((option, optionIndex) =>
                        `<label><input type="radio" name="q${questionIndex}" value="${optionIndex}"> ${String.fromCharCode(65 + optionIndex)}. ${escapeHTML(option)}</label>`
                    ).join('')}
                </div>
            </div>`
        ).join('')
        : '<p class="feedback error">Kuis belum memiliki pertanyaan.</p>';
}

async function evaluateQuiz() {
    const answers = [];
    for (let index = 0; index < activeQuestions.length; index++) {
        const selected = document.querySelector(`input[name="q${index}"]:checked`);
        if (!selected) {
            alert(window.translateLmsText(`Silakan jawab soal nomor ${index + 1} terlebih dahulu.`));
            return;
        }
        answers.push(Number(selected.value));
    }

    if (!activeQuestions.length) {
        alert(window.translateLmsText('Kuis belum memiliki pertanyaan.'));
        return;
    }

    try {
        const result = await window.lmsApi.submitQuiz(activeSetKey, answers);
        document.getElementById('quiz-view').classList.add('hidden');
        document.getElementById('result-view').classList.remove('hidden');
        document.getElementById('final-score').textContent = `${result.score} / 100`;
        document.getElementById('result-message').textContent = result.passed
            ? 'Baik. Pemahaman Anda memenuhi standar kelulusan.'
            : 'Pemahaman Anda masih di bawah standar. Pelajari kembali pembahasan jawaban di bawah.';
        document.getElementById('answer-review').innerHTML = result.review.map((question, index) =>
            `<div class="review-card ${question.correct ? 'review-correct' : 'review-wrong'}">
                <h3>${question.correct ? 'Benar' : 'Salah'} — Soal ${index + 1}</h3>
                <p><strong>${escapeHTML(question.text)}</strong></p>
                <p>Jawaban Anda: ${escapeHTML(question.options[question.selected])}</p>
                ${question.correct ? '' : `<p><strong>Jawaban benar:</strong> ${escapeHTML(question.options[question.answer])}</p>`}
            </div>`
        ).join('');
    } catch (error) {
        console.error('Hasil kuis tidak dapat disimpan:', error.message);
        alert(error.message);
    }
}

function showQuestionManagerFeedback(message, success) {
    const feedback = document.getElementById('question-manager-feedback');
    feedback.className = `feedback ${success ? 'success' : 'error'}`;
    feedback.textContent = message;
    feedback.classList.remove('hidden');
}

async function renderQuestionManager() {
    const setKey = document.getElementById('question-set').value;
    const list = document.getElementById('managed-question-list');
    const questions = await loadQuestions(setKey);
    list.innerHTML = questions.map((question, index) => `
        <div class="managed-question-item">
            <p><strong>${index + 1}. ${escapeHTML(question.text)}</strong><br>
            Jawaban benar: ${String.fromCharCode(65 + question.answer)}. ${escapeHTML(question.options[question.answer])}</p>
            <button type="button" class="delete-question-button" data-question-id="${escapeHTML(question.id)}">Hapus</button>
        </div>
    `).join('');
    if (!questions.length) {
        list.innerHTML = '<p class="feedback error">Kuis belum memiliki pertanyaan.</p>';
    }
}

async function initializeQuiz() {
    const user = await window.lmsReady;
    if (!user) return;

    if (user.role === 'mentor') {
        document.getElementById('quiz-view').classList.add('hidden');
        document.getElementById('question-manager').classList.remove('hidden');
        document.getElementById('question-set').addEventListener('change', () => {
            renderQuestionManager().catch(error => showQuestionManagerFeedback(error.message, false));
        });
        document.getElementById('managed-question-list').addEventListener('click', async event => {
            const button = event.target.closest('.delete-question-button');
            if (!button) return;
            const setKey = document.getElementById('question-set').value;
            const questions = await loadQuestions(setKey);
            if (questions.length <= 1) {
                showQuestionManagerFeedback('Kuis harus memiliki sedikitnya satu pertanyaan.', false);
                return;
            }
            if (!window.confirm(window.translateLmsText('Hapus pertanyaan ini?'))) return;
            try {
                await window.lmsApi.deleteQuestion(button.dataset.questionId);
                await renderQuestionManager();
                showQuestionManagerFeedback('Pertanyaan berhasil dihapus.', true);
            } catch (error) {
                console.error('Pertanyaan tidak dapat dihapus:', error.message);
                showQuestionManagerFeedback(error.message, false);
            }
        });
        document.getElementById('add-question-form').addEventListener('submit', async event => {
            event.preventDefault();
            const setKey = document.getElementById('question-set').value;
            const question = {
                text: document.getElementById('new-question-text').value.trim(),
                options: [0, 1, 2].map(index => document.getElementById(`new-option-${index}`).value.trim()),
                answer: Number(document.getElementById('new-question-answer').value)
            };
            try {
                await window.lmsApi.addQuestion(setKey, question);
                event.target.reset();
                await renderQuestionManager();
                showQuestionManagerFeedback('Pertanyaan berhasil ditambahkan.', true);
            } catch (error) {
                console.error('Pertanyaan tidak dapat ditambahkan:', error.message);
                showQuestionManagerFeedback(error.message, false);
            }
        });
        await renderQuestionManager();
    } else {
        await renderQuiz();
    }
}

initializeQuiz().catch(error => {
    console.error('Kuis tidak dapat dimuat:', error.message);
    if (document.getElementById('question-manager').classList.contains('hidden')) {
        alert(error.message);
    } else {
        showQuestionManagerFeedback(error.message, false);
    }
});
