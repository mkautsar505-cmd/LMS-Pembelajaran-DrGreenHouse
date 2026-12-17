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
        ],
        en: {
            title: 'Module 1 Lesson: Add a New Harvest Record',
            introduction: 'This module explains how to record a new harvest from the Harvest Management menu, where farmers submit harvests for review and grading.',
            sections: [
                {
                    title: 'About the Harvest Management page',
                    paragraphs: [
                        'The harvest list shows the harvest ID, date, greenhouse, crop, quantity, quality grade (A, B, C, D, or Reject), value, and status (such as Paid). You can filter the list by:'
                    ],
                    items: [
                        'Status: focus on harvests being processed, graded, or paid.',
                        'Greenhouse: show harvests from a selected greenhouse.',
                        'Date range: enter start and end dates to view harvests from a specific period.',
                        'Search: find records by harvest code, greenhouse name, or farmer.'
                    ]
                },
                {
                    title: 'Add a new harvest',
                    ordered: true,
                    items: [
                        'Click Add Harvest in the upper-right corner.',
                        'Choose a greenhouse from the dropdown. Check that the location is correct so the data is accurate and linked properly.',
                        'Choose a planting cycle (for example, Melon, starting 14 Sep 2026). This option becomes available after you select a greenhouse and links the harvest to the correct growing period.',
                        'Check the harvest date. It defaults to today.',
                        'Enter the harvest quantity in kilograms. The Harvest Summary updates immediately.',
                        'Add a note if needed (optional).',
                        'Click Save Harvest.'
                    ]
                },
                {
                    title: 'Harvest Summary panel',
                    paragraphs: [
                        'The panel shows Total Harvest, Total Graded, Difference, Total SHU Weight, and Estimated Revenue. In the example, a 50 kg harvest shows a 50 kg difference and Rp 0 estimated revenue. The harvest has not been graded yet, so its value cannot be calculated.'
                    ]
                },
                {
                    title: 'After saving',
                    paragraphs: [
                        'The system returns to the list, where the new harvest appears at the top with the status Awaiting Review. The record count increases (from 1 to 2 in the example).'
                    ]
                }
            ]
        }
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
        ],
        en: {
            title: 'Module 2 Lesson: Filter Planting Schedules by Status and Period in Timeline View',
            introduction: 'This module explains how to use the Timeline view in Planting Schedule and filter it by status and period.',
            sections: [
                {
                    title: 'Page overview',
                    paragraphs: [
                        'The cards at the top show Total Greenhouses, Current Active Cycles, Total Plants, and Ready to Harvest. There are two views: List and Timeline. Select Timeline to see the schedule in chronological order.'
                    ]
                },
                {
                    title: 'Reading the timeline',
                    items: [
                        'Legend: Active, Planned, Completed, Initial Estimate, and the Today marker.',
                        'Stage colors: Seeding, Planting, and Harvest.',
                        'Select Details on a greenhouse to view its cycles, then select Edit to change stage durations. The example uses 14 days for Seeding, 75 days for Planting, and 60 days for Harvest. Select Save Stage Durations to save.'
                    ]
                },
                {
                    title: 'Navigation and time scale',
                    items: [
                        'The arrow buttons move the displayed period forward or backward. Today returns to the current date.',
                        'Choose a time scale: Daily, Weekly, or Monthly.',
                        'Use the horizontal scrollbar to view schedules beyond the visible area.',
                        'Select Show estimates to display estimated dates. Select Greenhouses without cycles to show greenhouses that do not have a cycle yet.'
                    ]
                },
                {
                    title: 'Filters',
                    ordered: true,
                    items: [
                        'All greenhouses: choose a specific greenhouse.',
                        'Start date and end date: use the calendar to narrow the period.',
                        'Status: Active (in progress), Planned (not started), Completed, or Cancelled. Toggle statuses on or off; the timeline shows only enabled statuses.',
                        'Reset Filters appears after you apply a filter and restores the original view.'
                    ]
                }
            ]
        }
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
        ],
        en: {
            title: 'Module 3 Lesson: Record Daily Greenhouse Activities',
            introduction: 'This module explains how to add and save daily activities, such as harvesting or fertilizing, in the Activity Log.',
            sections: [
                {
                    title: 'About the Activity Log page',
                    paragraphs: [
                        'The top section has three summary cards: Total Activities, Farmers Involved, and Active Greenhouses. Below them, Activity History lists the time, activity, greenhouse, cycle, notes, and actions (delete).'
                    ]
                },
                {
                    title: 'Filter activity history',
                    paragraphs: [
                        'Select Filter to open the filter window. It contains a search field, a greenhouse selector, a date range (From Date and To Date), an Apply Filter button, and a Reset button. Close the window to return to the full history.'
                    ]
                },
                {
                    title: 'Add an activity',
                    ordered: true,
                    items: [
                        'Select Add Activity.',
                        'Choose the greenhouse where the activity took place.',
                        'Choose a planting cycle (optional), for example, Melon (14 Sep 2026).',
                        'Choose a stage (optional): Seeding, Planting, or Harvest.',
                        'Check the date and time. They default to the current date and time.',
                        'Enter the activity, such as watering, fertilizing, or harvesting.',
                        'Add a note if needed (optional).',
                        'Select Save Activity.'
                    ]
                },
                {
                    title: 'Result',
                    paragraphs: [
                        'A “Activity log saved successfully” notification appears. The new activity is added to the top of the history, and Total Activities increases (from 3 to 4 in the example).'
                    ]
                }
            ]
        }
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
        ],
        en: {
            title: 'Module 4 Lesson: Manage and Track Greenhouse Expenses by Planting Cycle',
            introduction: 'This module explains how to record and monitor operating costs for each greenhouse and planting cycle in the Financial Management menu. The menu has two tabs: Expense History and Cycle Report.',
            sections: [
                {
                    title: 'Expense History tab',
                    paragraphs: [
                        'This tab shows summary cards (Total Expenses, Average Cost per transaction, and Total Records) and an Expense List with date, item, greenhouse, cycle, amount, notes, and actions.'
                    ]
                },
                {
                    title: 'Add an expense',
                    ordered: true,
                    items: [
                        'Select + Add Expense.',
                        'Choose the greenhouse.',
                        'Choose a planting cycle (optional) to link the expense to a specific growing period.',
                        'Enter the item or expense name, such as fertilizer, seeds, or delivery. This field is required. If it is empty, the “Item/expense name is required” message appears and the record is not saved.',
                        'Enter the amount (IDR).',
                        'Check the date, then add a note if needed (optional).',
                        'Select Save Expense Record.'
                    ]
                },
                {
                    title: 'After saving',
                    paragraphs: [
                        'A “Cost record saved successfully” notification appears, and the summary updates. In the example, Total Expenses increases from Rp 1,750,000 to Rp 2,750,000, and Total Records increases from 3 to 4.'
                    ]
                },
                {
                    title: 'Cycle Report tab',
                    ordered: true,
                    items: [
                        'Choose a greenhouse in Report Filter.',
                        'Choose a planting cycle (for example, Melon, 14 Sep 2026, Active).',
                        'The report shows Total Expenses, Total Income, Profit/Margin, and Final Status (the example is marked LOSS).',
                        'Below it are the Cumulative Expenses vs. Income chart and Expense Category Details. Scroll down to view them.'
                    ]
                },
                {
                    title: 'Why use the report?',
                    paragraphs: [
                        'Use this tab to compare and analyze costs across planting cycles.'
                    ]
                }
            ]
        }
    }
};
