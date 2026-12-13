const LMS_MODULES = [
    { id: 1, key: 'm1', title: 'Orientasi dan Navigasi' },
    { id: 2, key: 'm2', title: 'Jadwal Tanam' },
    { id: 3, key: 'm3', title: 'Log Aktivitas' },
    { id: 4, key: 'm4', title: 'Biaya Operasional' }
];

let currentUserCache = null;
let currentUserLoaded = false;
let currentUserPromise;

async function getCurrentUser() {
    if (currentUserLoaded) return currentUserCache;
    if (!currentUserPromise) {
        currentUserPromise = window.lmsApi.me().then(result => {
            currentUserCache = result.user;
            currentUserLoaded = true;
            return currentUserCache;
        });
    }
    return currentUserPromise;
}

async function getUserProgress(userId) {
    return window.lmsApi.progress(userId);
}

async function getModuleAvailability(userId, moduleId) {
    return window.lmsApi.availability(moduleId, userId);
}

async function getFinalQuizAvailability(userId) {
    return window.lmsApi.finalQuizAvailability(userId);
}

async function getAllFarmers() {
    const result = await window.lmsApi.farmers();
    return result.farmers;
}

async function createFarmerAccount(account) {
    try {
        const result = await window.lmsApi.createFarmer(account);
        return { success: true, user: result.user };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

async function resetFarmerPassword(userId, password) {
    try {
        const result = await window.lmsApi.resetFarmerPassword(userId, password);
        return { success: true, message: result.message };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

async function deleteFarmerAccount(userId) {
    try {
        const result = await window.lmsApi.deleteFarmer(userId);
        return { success: true, message: result.message };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

async function setModuleOpenTime(userIds, moduleId, datetimeLocal) {
    return window.lmsApi.saveSchedule({ userIds, moduleId, opensAt: datetimeLocal });
}

async function setModuleOpenTimeForAll(moduleId, datetimeLocal) {
    const farmers = await getAllFarmers();
    return setModuleOpenTime(farmers.map(farmer => farmer.id), moduleId, datetimeLocal);
}

async function getModuleNotesForUser(userId, moduleId) {
    const result = await window.lmsApi.notes(userId, moduleId);
    return result.notes;
}

async function saveModuleNote(userId, moduleId, note) {
    try {
        const result = await window.lmsApi.saveNote({ userId, moduleId, text: note });
        return { success: true, message: result.message, note: result.note };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

function formatOpenTime(datetime) {
    if (!datetime) return 'Belum dijadwalkan';
    const date = new Date(datetime);
    if (Number.isNaN(date.getTime())) return 'Waktu tidak valid';
    const locale = window.getLmsLanguage && window.getLmsLanguage() === 'en' ? 'en-US' : 'id-ID';
    return new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: 'short'
    }).format(date);
}

function formatNotificationTime(datetime) {
    const date = new Date(datetime);
    if (Number.isNaN(date.getTime())) return '';
    const locale = window.getLmsLanguage && window.getLmsLanguage() === 'en' ? 'en-US' : 'id-ID';
    return new Intl.DateTimeFormat(locale, {
        dateStyle: 'medium',
        timeStyle: 'short'
    }).format(date);
}

async function signOut() {
    try {
        await window.lmsApi.logout();
    } catch (error) {
        console.error('Gagal mengakhiri sesi login:', error.message);
    }
    window.location.href = 'login.html';
}

window.lmsReady = (async () => {
    const currentUser = await getCurrentUser();
    const page = document.body.dataset.page;

    if (page === 'login' && currentUser) {
        window.location.replace(currentUser.role === 'mentor' ? 'dashboard-lapangan.html' : 'index.html');
        return currentUser;
    }
    if (page !== 'login' && !currentUser) {
        window.location.replace('login.html');
        return null;
    }
    if (document.body.dataset.role === 'mentor' && currentUser && currentUser.role !== 'mentor') {
        window.location.replace('index.html');
        return null;
    }

    const userLabel = document.getElementById('user-name');
    if (userLabel && currentUser) userLabel.textContent = currentUser.name;
    return currentUser;
})().catch(error => {
    console.error('Autentikasi gagal:', error.message);
    const page = document.body.dataset.page;
    if (page !== 'login') {
        window.alert(error.message);
        window.location.replace('login.html');
    } else {
        const loginError = document.getElementById('login-error');
        if (loginError) {
            loginError.classList.remove('hidden');
            loginError.textContent = error.message;
        }
    }
    return null;
});
