window.LMS_MODULE_LESSONS = {
    1: {
        title: 'Materi Modul 1: Tambah Data Panen Baru',
        introduction: 'Modul ini menjelaskan cara mencatat hasil panen baru lewat menu Panen (Manajemen Panen), tempat pengajuan dan penilaian hasil panen petani dikelola.',
        sections: [
            {
                title: 'Mengenal halaman Manajemen Panen',
                paragraphs: [
                    'Daftar panen menampilkan ID Panen, tanggal, greenhouse, komoditas, jumlah, kualitas (grade A, B, C, D, Reject), nilai, dan status (misalnya Sudah Dibayar). Daftar bisa disaring dengan:'
                ],
                items: [
                    'Filter status: fokus ke panen yang sedang diproses, sudah dinilai, atau sudah dibayar.',
                    'Filter greenhouse: hanya menampilkan panen dari greenhouse tertentu.',
                    'Rentang tanggal: isi tanggal mulai dan tanggal akhir untuk melihat panen pada periode tertentu.',
                    'Kolom pencarian: cari berdasarkan kode panen, nama greenhouse, atau petani.'
                ]
            },
            {
                title: 'Langkah menambah panen baru',
                ordered: true,
                items: [
                    'Klik tombol Tambah Panen di kanan atas.',
                    'Pilih Greenhouse dari dropdown. Pastikan lokasinya sesuai agar data akurat dan terintegrasi.',
                    'Pilih Siklus Tanam (misalnya Melon, mulai 14 Sep 2026). Pilihan ini baru aktif setelah greenhouse dipilih dan menghubungkan panen dengan periode budidaya yang tepat.',
                    'Cek Tanggal Panen. Isian awalnya hari ini.',
                    'Isi Jumlah Panen dalam kg. Ringkasan Panen di sisi kanan langsung berubah.',
                    'Tambahkan Catatan jika perlu (opsional).',
                    'Klik Simpan Panen.'
                ]
            },
            {
                title: 'Panel Ringkasan Panen',
                paragraphs: [
                    'Panel ini menampilkan Total Panen, Total Terklasifikasi, Selisih, Total Bobot SHU, dan Estimasi Pendapatan. Pada contoh, panen 50 kg menampilkan Selisih 50 kg dan Estimasi Pendapatan Rp 0. Artinya panen belum diklasifikasi per grade, jadi nilainya belum bisa dihitung.'
                ]
            },
            {
                title: 'Setelah disimpan',
                paragraphs: [
                    'Sistem kembali ke daftar dan panen baru muncul di baris teratas dengan status Menunggu Penilaian. Jumlah data bertambah (dalam contoh, dari 1 menjadi 2 panen).'
                ]
            }
        ]
    },
    2: {
        title: 'Materi Modul 2: Filter Jadwal Tanam Berdasarkan Status dan Periode di Tampilan Timeline',
        introduction: 'Modul ini menjelaskan cara memakai tampilan Timeline di menu Jadwal Tanam dan menyaringnya berdasarkan status dan periode.',
        sections: [
            {
                title: 'Ringkasan halaman',
                paragraphs: [
                    'Kartu di atas menampilkan Total Greenhouse, Siklus Aktif Saat Ini, Total Populasi, dan Siap Panen. Ada dua tampilan: Daftar dan Timeline. Klik Timeline untuk melihat jadwal secara kronologis dan visual.'
                ]
            },
            {
                title: 'Membaca timeline',
                items: [
                    'Legenda: Aktif, Direncanakan, Selesai, Estimasi awal, dan penanda Hari Ini.',
                    'Warna tahap: Semai, Tanam, dan Panen.',
                    'Klik Detail pada sebuah greenhouse untuk melihat siklusnya, lalu Edit untuk mengatur durasi tahapan. Pada contoh, Semai 14 hari, Tanam 75 hari, dan Panen 60 hari. Klik Simpan Durasi Tahapan untuk menyimpan.'
                ]
            },
            {
                title: 'Navigasi dan tampilan waktu',
                items: [
                    'Tombol panah maju dan mundur menggeser periode, dan Hari Ini kembali ke tanggal sekarang.',
                    'Dropdown skala waktu: Harian, Mingguan, atau Bulanan.',
                    'Geser scrollbar horizontal untuk melihat jadwal di luar layar.',
                    'Centang Tampilkan estimasi untuk melihat perkiraan waktu, dan Greenhouse tanpa siklus untuk menampilkan greenhouse yang belum punya siklus.'
                ]
            },
            {
                title: 'Filter',
                ordered: true,
                items: [
                    'Semua greenhouse: pilih greenhouse tertentu.',
                    'Tanggal mulai dan tanggal selesai: pilih lewat kalender untuk mempersempit periode.',
                    'Filter status: Aktif (sedang berjalan), Direncanakan (belum berjalan), Selesai, dan Dibatalkan. Tombol status bisa dinyalakan dan dimatikan, dan timeline hanya menampilkan status yang aktif.',
                    'Reset filter muncul setelah ada filter dipasang, dan mengembalikan tampilan ke semula.'
                ]
            }
        ]
    },
    3: {
        title: 'Materi Modul 3: Mencatat Aktivitas Harian di Greenhouse',
        introduction: 'Modul ini menjelaskan cara menambahkan dan menyimpan aktivitas harian, seperti panen atau pemupukan, ke Log Aktivitas.',
        sections: [
            {
                title: 'Mengenal halaman Log Aktivitas',
                paragraphs: [
                    'Bagian atas berisi tiga kartu ringkasan: Total Aktivitas, Petani Terlibat, dan Greenhouse Aktif. Di bawahnya ada Riwayat Aktivitas dengan kolom waktu, aktivitas, greenhouse, siklus, catatan, dan aksi (hapus).'
                ]
            },
            {
                title: 'Memfilter riwayat',
                paragraphs: [
                    'Klik Filter untuk membuka jendela penyaringan. Di dalamnya ada kolom cari, pilihan greenhouse, rentang tanggal (Dari Tanggal dan Sampai Tanggal), tombol Terapkan Filter, dan tombol Reset. Tutup jendela filter untuk kembali melihat seluruh data.'
                ]
            },
            {
                title: 'Menambah aktivitas',
                ordered: true,
                items: [
                    'Klik Tambah Aktivitas.',
                    'Pilih Greenhouse lokasi kegiatan.',
                    'Pilih Siklus Tanam (opsional), misalnya Melon (14 Sep 2026).',
                    'Pilih Tahap (opsional): Semai, Tanam, atau Panen.',
                    'Cek Tanggal dan Waktu. Isian awalnya waktu saat ini.',
                    'Isi Aktivitas, misalnya penyiraman, pemupukan, atau panen.',
                    'Tambahkan Catatan jika perlu (opsional).',
                    'Klik Simpan Aktivitas.'
                ]
            },
            {
                title: 'Hasil',
                paragraphs: [
                    'Muncul notifikasi "Log aktivitas berhasil disimpan". Aktivitas baru tampil di urutan teratas riwayat, dan Total Aktivitas bertambah (dalam contoh, dari 3 menjadi 4).'
                ]
            }
        ]
    },
    4: {
        title: 'Materi Modul 4: Kelola dan Lacak Pengeluaran Greenhouse Berdasarkan Siklus Tanam',
        introduction: 'Modul ini menjelaskan pencatatan dan pemantauan biaya operasional per greenhouse dan siklus tanam di menu Manajemen Keuangan. Menu ini punya dua tab: Riwayat Pengeluaran dan Laporan Siklus.',
        sections: [
            {
                title: 'Tab Riwayat Pengeluaran',
                paragraphs: [
                    'Tab ini menampilkan kartu ringkasan (Total Pengeluaran, Rata-rata Biaya per transaksi, Total Record) dan Daftar Pengeluaran dengan kolom tanggal, item, greenhouse, siklus, jumlah, catatan, dan aksi.'
                ]
            },
            {
                title: 'Menambah pengeluaran',
                ordered: true,
                items: [
                    'Klik + Input Biaya.',
                    'Pilih Greenhouse tujuan.',
                    'Pilih Siklus Tanam (opsional) agar biaya terkait periode tanam tertentu.',
                    'Isi Item / Nama Biaya, misalnya pupuk, bibit, atau ongkir. Kolom ini wajib diisi. Jika kosong, muncul pesan "Nama item/biaya wajib diisi" dan data tidak tersimpan.',
                    'Isi Jumlah (Rp).',
                    'Cek Tanggal, lalu tambahkan Catatan jika perlu (opsional).',
                    'Klik Simpan Catatan Biaya.'
                ]
            },
            {
                title: 'Setelah tersimpan',
                paragraphs: [
                    'Setelah tersimpan, muncul notifikasi "Catatan biaya berhasil disimpan" dan ringkasan ikut berubah. Dalam contoh, Total Pengeluaran naik dari Rp 1.750.000 menjadi Rp 2.750.000, dan Total Record dari 3 menjadi 4.'
                ]
            },
            {
                title: 'Tab Laporan Siklus',
                ordered: true,
                items: [
                    'Pilih greenhouse di Filter Laporan.',
                    'Pilih siklus tanam (contoh: Melon, 14 Sep 2026, aktif).',
                    'Laporan menampilkan Total Pengeluaran, Total Pemasukan, Profit/Margin, dan Status Akhir (dalam contoh berstatus RUGI).',
                    'Di bawahnya ada grafik Pengeluaran vs Pemasukan Kumulatif dan Rincian Kategori Biaya. Scroll ke bawah untuk melihatnya.'
                ]
            },
            {
                title: 'Manfaat laporan',
                paragraphs: [
                    'Tab ini berguna untuk membandingkan dan menganalisis biaya antar siklus tanam.'
                ]
            }
        ]
    }
};
