(function () {
    async function request(path, options) {
        const settings = options || {};
        const headers = new Headers(settings.headers || {});
        if (settings.body !== undefined) headers.set('Content-Type', 'application/json');

        const response = await fetch(path, {
            ...settings,
            headers,
            credentials: 'same-origin'
        });
        const responseText = response.status === 204 ? '' : await response.text();
        let data = null;
        if (responseText) {
            try {
                data = JSON.parse(responseText);
            } catch (error) {
                throw new Error(
                    `Respons server bukan JSON (HTTP ${response.status}). Periksa koneksi backend dan konfigurasi Netlify.`
                );
            }
        }
        if (!response.ok) {
            throw new Error(data && data.error ? data.error : `Request failed (${response.status}).`);
        }
        return data;
    }

    function json(method, body) {
        return { method, body: JSON.stringify(body) };
    }

    window.lmsApi = {
        request,
        login: credentials => request('/api/auth/login', json('POST', credentials)),
        logout: () => request('/api/auth/logout', json('POST', {})),
        me: () => request('/api/auth/me'),
        progress: userId => request(`/api/users/${encodeURIComponent(userId)}/progress`),
        availability: (moduleId, userId) => {
            const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
            return request(`/api/modules/${encodeURIComponent(moduleId)}/availability${query}`);
        },
        finalQuizAvailability: userId => request(`/api/quiz-availability?userId=${encodeURIComponent(userId)}`),
        completeModule: (moduleId, userId) => request('/api/progress/complete', json('POST', { moduleId, userId })),
        farmers: () => request('/api/farmers'),
        createFarmer: farmer => request('/api/farmers', json('POST', farmer)),
        resetFarmerPassword: (userId, password) =>
            request(`/api/farmers/${encodeURIComponent(userId)}/password`, json('PATCH', { password })),
        deleteFarmer: userId => request(`/api/farmers/${encodeURIComponent(userId)}`, json('DELETE', {})),
        farmerDetails: userId => request(`/api/farmers/${encodeURIComponent(userId)}/details`),
        saveSchedule: schedule => request('/api/schedules', json('POST', schedule)),
        saveNote: note => request('/api/notes', json('POST', note)),
        notes: (userId, moduleId) => {
            const query = moduleId ? `?moduleId=${encodeURIComponent(moduleId)}` : '';
            return request(`/api/users/${encodeURIComponent(userId)}/notes${query}`);
        },
        notifications: () => request('/api/notifications'),
        markNotificationsRead: () => request('/api/notifications/read', json('PATCH', {})),
        questions: (setKey, language, includeAnswers) => {
            const params = new URLSearchParams();
            if (language) params.set('language', language);
            if (includeAnswers) params.set('includeAnswers', 'true');
            const queryString = params.toString();
            const query = queryString ? `?${queryString}` : '';
            return request(`/api/quizzes/${encodeURIComponent(setKey)}${query}`);
        },
        addQuestion: (setKey, question) =>
            request(`/api/quizzes/${encodeURIComponent(setKey)}/questions`, json('POST', question)),
        deleteQuestion: questionId => request(`/api/quiz-questions/${encodeURIComponent(questionId)}`, json('DELETE', {})),
        submitQuiz: (setKey, answers) =>
            request(`/api/quizzes/${encodeURIComponent(setKey)}/submit`, json('POST', { answers })),
        health: () => request('/api/health')
    };
})();
