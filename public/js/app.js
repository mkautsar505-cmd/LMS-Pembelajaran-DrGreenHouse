async function updateProgressBar() {
    const user = await getCurrentUser();
    const fillElement = document.getElementById('progress-fill');
    if (!user || !fillElement) return;

    const progress = await getUserProgress(user.id);
    const completedModules = LMS_MODULES.filter(module => progress[module.key]).length;
    const percentage = Math.round((completedModules / LMS_MODULES.length) * 100);
    fillElement.style.width = `${percentage}%`;
    fillElement.innerText = `${percentage}% Selesai`;
}

async function completeModule(moduleKey, targetUserId) {
    const module = LMS_MODULES.find(item => item.key === moduleKey);
    if (!module) return;
    const result = await window.lmsApi.completeModule(module.id, targetUserId);
    await updateProgressBar();
    if (result.newlyCompleted) {
        const toast = document.createElement('div');
        toast.className = 'completion-toast';
        toast.innerHTML = '<strong>Modul selesai!</strong><span>Notifikasi telah dikirim kepada mentor lapangan.</span>';
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 5000);
    }
    return result;
}

async function openModuleDetail(moduleId) {
    try {
        const user = await getCurrentUser();
        if (user && user.role !== 'mentor') {
            const availability = await getModuleAvailability(user.id, moduleId);
            if (!availability.open) {
                window.alert(availability.reason);
                return;
            }
        }
        window.location.href = `module-detail.html?id=${moduleId}`;
    } catch (error) {
        console.error('Status modul tidak dapat diperiksa:', error.message);
        window.alert(error.message);
    }
}

async function openSimulation() {
    try {
        const user = await getCurrentUser();
        if (user && user.role !== 'mentor') {
            const availability = await getModuleAvailability(user.id, 4);
            if (!availability.open) {
                window.alert(availability.reason);
                return;
            }
        }
        window.location.href = 'simulation.html';
    } catch (error) {
        console.error('Status simulasi tidak dapat diperiksa:', error.message);
        window.alert(error.message);
    }
}

async function openQuiz() {
    try {
        const user = await getCurrentUser();
        if (user && user.role !== 'mentor') {
            const availability = await getFinalQuizAvailability(user.id);
            if (!availability.open) {
                window.alert(availability.reason);
                return;
            }
        }
        window.location.href = 'quiz.html';
    } catch (error) {
        console.error('Status kuis tidak dapat diperiksa:', error.message);
        window.alert(error.message);
    }
}

function openDashboard() {
    window.location.href = 'dashboard-lapangan.html';
}

document.addEventListener('DOMContentLoaded', () => {
    window.lmsReady.then(user => {
        if (user) return updateProgressBar();
    }).catch(error => {
        console.error('Progres tidak dapat dimuat:', error.message);
    });
});
