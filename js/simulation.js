async function validateSimulationForm(type) {
    if (type === 'jadwal') {
        const farm = document.getElementById('sim-farm-id').value;
        const date = document.getElementById('sim-sow-date').value;
        const feedback = document.getElementById('feedback-jadwal');

        if (!farm || !date) {
            feedback.innerHTML = '<div class="feedback error">⚠️ Peringatan Poka-Yoke: ID Greenhouse dan Tanggal Mulai Semai wajib diisi lengkap sebelum disimpan!</div>';
            return;
        }
        try {
            await completeModule('m2', window.lmsTargetUserId);
            feedback.innerHTML = `<div class="feedback success">✔️ Berhasil! Data jadwal tanam untuk <strong>${escapeSimulationText(farm)}</strong> sukses direkam ke dalam sistem simulasi.</div>`;
        } catch (error) {
            console.error('Progres jadwal tanam tidak dapat disimpan:', error.message);
            feedback.innerHTML = `<div class="feedback error">${escapeSimulationText(error.message)}</div>`;
        }
    } else if (type === 'biaya') {
        const item = document.getElementById('sim-cost-item').value.trim();
        const amount = document.getElementById('sim-cost-amount').value;
        const feedback = document.getElementById('feedback-biaya');

        if (!item || !amount) {
            feedback.innerHTML = '<div class="feedback error">⚠️ Peringatan Poka-Yoke: Nama komponen dan nominal biaya tidak boleh kosong!</div>';
            return;
        }
        if (Number(amount) <= 0) {
            feedback.innerHTML = '<div class="feedback error">❌ Kesalahan Nilai: Nominal biaya tidak boleh bernilai nol atau negatif. Periksa kembali masukan Anda!</div>';
            return;
        }

        try {
            await completeModule('m4', window.lmsTargetUserId);
            const locale = window.getLmsLanguage && window.getLmsLanguage() === 'en' ? 'en-US' : 'id-ID';
            const formattedAmount = Number(amount).toLocaleString(locale);
            feedback.innerHTML = `<div class="feedback success">✔️ Data pengeluaran "<strong>${escapeSimulationText(item)}</strong>" sebesar Rp ${formattedAmount} berhasil diamankan ke dalam rekapitulasi simulasi.</div>`;
        } catch (error) {
            console.error('Progres biaya operasional tidak dapat disimpan:', error.message);
            feedback.innerHTML = `<div class="feedback error">${escapeSimulationText(error.message)}</div>`;
        }
    }
}

function escapeSimulationText(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}
