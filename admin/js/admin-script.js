document.addEventListener('DOMContentLoaded', () => { // <--- HANYA ADA SATU DI SINI

    // ===================================
    // LOGIKA DROPDOWN SIDEBAR ADMIN
    // ===================================
    const sidebarMenuItems = document.querySelectorAll('.admin-sidebar .sidebar-menu li.has-submenu > a');

    if (sidebarMenuItems.length > 0) {
        sidebarMenuItems.forEach(item => {
            item.addEventListener('click', function(event) {
                event.preventDefault(); // Mencegah link pindah halaman default

                const parentLi = this.parentElement; // Ambil elemen <li> induknya
                const wasOpen = parentLi.classList.contains('open');

                // --- Tutup SEMUA submenu dulu (Accordion effect) ---
                const allSubmenus = document.querySelectorAll('.admin-sidebar .sidebar-menu li.has-submenu');
                allSubmenus.forEach(li => {
                    // Hanya tutup yang BUKAN parent dari link yg diklik (jika sudah terbuka)
                    // Atau tutup semua jika yang diklik sudah terbuka (toggle off)
                    if (li !== parentLi || wasOpen) {
                         li.classList.remove('open');
                    }
                });
                // --- Akhir Accordion effect ---

                // Buka yang diklik HANYA jika sebelumnya tertutup
                if (!wasOpen) {
                    parentLi.classList.add('open');
                }
                // Jika diklik lagi saat terbuka, dia akan tertutup oleh logika remove di atas.
            });
        });

        // Otomatis buka submenu jika ada link submenu yang aktif saat halaman load
        const activeSubmenuLink = document.querySelector('.admin-sidebar .submenu li a.active-sub');
        if (activeSubmenuLink) {
            const parentLi = activeSubmenuLink.closest('li.has-submenu');
            if (parentLi) {
                parentLi.classList.add('open');
            }
        }
    }


    // ===================================
    // LOGIKA TOGGLE PASSWORD VISIBILITY (Sign In/Sign Up/Password Baru)
    // ===================================
    const togglePasswordButtons = document.querySelectorAll('.toggle-password');

    if (togglePasswordButtons.length > 0) {
        togglePasswordButtons.forEach(span => {
            span.addEventListener('click', function() {
                // Cari input password SEBELUM ikon mata ini (umumnya)
                let input = this.previousElementSibling;
                // Fallback: Cari input password/text di dalam parent group terdekat
                 if (!input || (input.tagName !== 'INPUT')) {
                    input = this.closest('.auth-input-group, .input-group')?.querySelector('input[type="password"], input[type="text"]');
                 }


                if (input) {
                    const icon = this.querySelector('i'); // Asumsi pakai Font Awesome
                    if (input.type === 'password') {
                        input.type = 'text';
                        if (icon) { // Ganti ikon mata terbuka
                            icon.classList.remove('fa-eye-slash');
                            icon.classList.add('fa-eye');
                        }
                    } else {
                        input.type = 'password';
                        if (icon) { // Ganti ikon mata tertutup
                            icon.classList.remove('fa-eye');
                            icon.classList.add('fa-eye-slash');
                        }
                    }
                }
            });
        });
    }


    // ===================================
    // LOGIKA OTP AUTO-FOCUS NEXT INPUT (Kode Konfirmasi)
    // ===================================
    const otpInputs = document.querySelectorAll('.otp-input');

    if (otpInputs.length > 0) {
        otpInputs.forEach((input, index) => {
            input.addEventListener('input', (e) => {
                // Jika input terisi 1 karakter dan bukan input terakhir, fokus ke input berikutnya
                if (input.value.length === input.maxLength && index < otpInputs.length - 1) {
                    otpInputs[index + 1].focus();
                }
                // Handle paste OTP (Cek jika panjang paste >= jumlah input)
                if (e.inputType === 'insertFromPaste' && input.value.length >= otpInputs.length) {
                    const pastedData = input.value.slice(0, otpInputs.length); // Ambil hanya sejumlah input
                    otpInputs.forEach((otpInput, i) => {
                        otpInput.value = pastedData[i] || ''; // Isi atau kosongkan jika paste lebih pendek
                    });
                     // Fokus ke input terakhir setelah paste
                    otpInputs[otpInputs.length - 1].focus();
                }
                 // Handle kasus backspace mengisi ulang dari paste
                 else if (input.value.length > input.maxLength) {
                     input.value = input.value.slice(0, input.maxLength);
                 }

            });

            input.addEventListener('keydown', (e) => {
                // Jika Backspace ditekan, input kosong, dan bukan input pertama, fokus ke input sebelumnya
                if (e.key === 'Backspace' && input.value.length === 0 && index > 0) {
                    e.preventDefault(); // Cegah default backspace browser
                    otpInputs[index - 1].focus();
                     otpInputs[index - 1].select(); // Langsung select isinya
                }
                // Jika panah kanan ditekan dan bukan input terakhir
                if (e.key === 'ArrowRight' && index < otpInputs.length - 1) {
                     e.preventDefault();
                     otpInputs[index + 1].focus();
                }
                 // Jika panah kiri ditekan dan bukan input pertama
                if (e.key === 'ArrowLeft' && index > 0) {
                     e.preventDefault();
                     otpInputs[index - 1].focus();
                }
                // Jika Delete ditekan dan input kosong, dan bukan input terakhir
                if (e.key === 'Delete' && input.value.length === 0 && index < otpInputs.length - 1) {
                    e.preventDefault();
                    otpInputs[index + 1].focus(); // Pindah ke kanan
                }
                // Izinkan hanya angka atau kontrol (backspace, delete, panah, tab)
                if (!/^[0-9]$/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter'].includes(e.key) && !e.metaKey && !e.ctrlKey) {
                    e.preventDefault();
                }
            });

             // Otomatis select isi input saat di-fokus (memudahkan ganti)
            input.addEventListener('focus', () => {
                // Jeda sedikit agar select bekerja konsisten
                setTimeout(() => {
                    input.select();
                }, 0);
            });
        });
         // Fokus ke input pertama saat halaman load (jika ada)
         if(otpInputs.length > 0 && otpInputs[0]) otpInputs[0].focus();
    }


    // ===================================
    // LOGIKA IMAGE PREVIEW (Universal Function)
    // ===================================
    function setupImagePreview(inputId, previewId, iconSelector, textSelector) {
        const fileInput = document.getElementById(inputId);
        const imagePreview = document.getElementById(previewId);
        // Selector bisa jadi null jika tidak ada elemen ikon/teks
        const iconElement = iconSelector ? document.querySelector(iconSelector) : null;
        const textElement = textSelector ? document.querySelector(textSelector) : null;

        if (fileInput && imagePreview) { // Hanya butuh input & preview
            fileInput.addEventListener('change', function(event) {
                const file = event.target.files[0];
                if (file && file.type.startsWith('image/')) { // Pastikan itu file gambar
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        imagePreview.src = e.target.result;
                        imagePreview.style.display = 'block'; // Tampilkan preview
                        if (iconElement) iconElement.style.display = 'none'; // Sembunyikan ikon jika ada
                        if (textElement) textElement.textContent = file.name; // Tampilkan nama file jika ada elemen teks
                    }
                    reader.readAsDataURL(file);
                } else {
                    // Reset jika file batal dipilih atau bukan gambar
                    imagePreview.style.display = 'none';
                    if (iconElement) iconElement.style.display = 'block'; // Tampilkan ikon lagi jika ada
                    if (textElement) { // Kembalikan teks asli jika ada elemen teks
                        // Cek apakah ini area upload bukti obat/donasi kecil
                        if (fileInput.id === 'bukti-penerimaan' || fileInput.id === 'edit-bukti-penerimaan' || fileInput.id === 'bukti-obat') {
                            textElement.textContent = '*Unggah Gambar'; // Teks khusus area kecil
                        } else {
                            textElement.textContent = 'Klik untuk upload foto'; // Teks default
                        }
                    }
                    imagePreview.src = '#';
                    fileInput.value = ''; // Kosongkan input file
                    if (file && !file.type.startsWith('image/')) {
                        alert('File yang dipilih bukan gambar!'); // Pesan error jika bukan gambar
                    }
                }
            });
        }
    }
    // Setup untuk form Tambah Penghuni
    setupImagePreview('upload-foto', 'preview-foto', '.file-upload-area:not(.small) i', '.file-upload-area:not(.small) span');
    // Setup untuk modal Edit Penghuni
    setupImagePreview('edit-photo-input', 'edit-photo-preview', '.edit-modal .modal-photo-placeholder i', null);
    // Setup untuk form Tambah Donasi
    setupImagePreview('bukti-penerimaan', 'preview-bukti', '.file-upload-area.small i', '.file-upload-area.small span.file-upload-text');
     // Setup untuk form Tambah Obat
    setupImagePreview('bukti-obat', 'preview-bukti-obat', '#tambah-obat-form .file-upload-area i', '#tambah-obat-form .file-upload-area span.file-upload-text');
    // Setup untuk modal Edit Donasi
    setupImagePreview('edit-bukti-penerimaan', 'preview-edit-bukti', '.donasi-modal .modal-upload i', '.donasi-modal .modal-upload span.file-upload-text');



    // ===================================
    // LOGIKA AUTO-HIDE MESSAGE BOX (Universal Function)
    // ===================================
    function autoHideSpecificMessage(box) {
         if (box) {
             // Tampilkan dengan jelas
            box.style.display = 'block'; // Pastikan terlihat
            box.style.opacity = '1';

            // Hilangkan setelah 3 detik
            setTimeout(() => {
                box.style.transition = 'opacity 0.5s ease';
                box.style.opacity = '0';
                // Tunggu transisi selesai sebelum menyembunyikan total
                setTimeout(() => {
                    box.style.display = 'none';
                    box.style.opacity = '1'; // Reset opacity untuk pemanggilan berikutnya
                }, 500); // 500ms = durasi transisi opacity
            }, 3000); // 3000ms = 3 detik
         }
    }

    // Cek apakah ada message box yang perlu di auto-hide saat load
    const autoHideMessagesOnLoad = document.querySelectorAll('.message-box.edit-success, .message-box.success, .message-box.add-donasi-success, .message-box.edit-donasi-success, .message-box.add-obat-success'); // Include all relevant classes
    if (autoHideMessagesOnLoad.length > 0) {
        autoHideMessagesOnLoad.forEach(box => {
            const isVisible = window.getComputedStyle(box).display !== 'none';
            if (isVisible) {
                autoHideSpecificMessage(box); // Panggil fungsi auto-hide
            }
        });
    }


    // ===================================
    // Helper Functions untuk Modal (dipakai di beberapa tempat)
    // ===================================
    function openModal(overlayElement) {
        if (overlayElement) {
            overlayElement.style.display = 'flex';
            document.body.classList.add('modal-open');
        }
    }
    function closeModal() {
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.style.display = 'none';
        });
        document.body.classList.remove('modal-open');
    }
    // Tambahkan event listener klik luar modal sekali saja
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
         overlay.addEventListener('click', (event) => { if (event.target === overlay) closeModal(); });
    });
     // Tambahkan event listener tombol close universal
     document.querySelectorAll('.modal-close-btn, .close-modal-btn').forEach(button => {
         button.addEventListener('click', closeModal);
     });


    // ===================================
    // LOGIKA MODAL DETAIL & EDIT PENGHUNI (Hanya di halaman data-penghuni.html)
    // ===================================
    if (document.querySelector('body.admin-page') && document.querySelector('.data-table') && document.getElementById('detail-modal-overlay')) {

        const detailModalOverlay = document.getElementById('detail-modal-overlay');
        const editModalOverlay = document.getElementById('edit-modal-overlay');
        const confirmationModalOverlay = document.getElementById('confirmation-modal-overlay');
        const detailModalContent = document.querySelector('.detail-modal');
        const editModalContent = document.querySelector('.edit-modal');
        const editForm = document.getElementById('edit-form');
        const detailActionButtons = document.querySelectorAll('.action-detail');
        const editActionButtons = document.querySelectorAll('.action-edit');
        const confirmYesBtn = document.getElementById('confirm-yes-btn');
        const confirmNoBtn = document.getElementById('confirm-no-btn'); // Specific No button for this confirmation

        const dummyPenghuniData = { /* ... (data dummy penghuni seperti sebelumnya) ... */ };

        function populateDetailModal(id) { /* ... (fungsi isi detail seperti sebelumnya) ... */ }
        function populateEditModal(id) { /* ... (fungsi isi edit seperti sebelumnya) ... */ }

        if(detailActionButtons.length > 0) { detailActionButtons.forEach(button => { /* ... (event listener detail seperti sebelumnya) ... */ }); }
        if(editActionButtons.length > 0) { editActionButtons.forEach(button => { /* ... (event listener edit seperti sebelumnya) ... */ }); }
        if (editForm) { editForm.addEventListener('submit', (e) => { /* ... (event listener submit edit seperti sebelumnya, buka konfirmasi) ... */ }); }
        if (confirmYesBtn) { confirmYesBtn.addEventListener('click', () => { /* ... (event listener konfirmasi YA edit seperti sebelumnya) ... */ }); }
         // Event listener untuk tombol TIDAK spesifik konfirmasi edit PENGHUNI
         if (confirmNoBtn) {
             confirmNoBtn.addEventListener('click', () => {
                 if (confirmationModalOverlay) confirmationModalOverlay.style.display = 'none'; // Hanya tutup konfirmasi
                 // Jangan panggil closeModal() agar modal edit tetap terbuka
             });
         }
    }


    // ===================================
    // LOGIKA FORM TAMBAH DONASI (Hanya di halaman tambah-donasi.html)
    // ===================================
    const tambahDonasiForm = document.getElementById('tambah-donasi-form');
    if (tambahDonasiForm) {
        const submitButton = tambahDonasiForm.querySelector('.confirm-submit-btn');
        const confirmationModal = document.getElementById('add-donasi-confirmation-modal');
        const confirmYesBtn = document.getElementById('confirm-donasi-yes-btn');
        const confirmNoBtn = document.getElementById('confirm-donasi-no-btn'); // No button spesifik

        if (submitButton && confirmationModal) { submitButton.addEventListener('click', () => { /* ... (validasi & buka konfirmasi) ... */ }); }
        if (confirmNoBtn) { confirmNoBtn.addEventListener('click', closeModal); } // Tombol No menutup semua
        if (confirmYesBtn) { confirmYesBtn.addEventListener('click', () => { /* ... (simulasi sukses & redirect) ... */ }); }
    }


    // ===================================
    // LOGIKA MODAL EDIT DONASI (Hanya di halaman riwayat-donasi.html)
    // ===================================
    if (document.querySelector('body.admin-page') && document.querySelector('.donation-table')) {

        const editDonasiModalOverlay = document.getElementById('edit-donasi-modal-overlay');
        const editDonasiConfirmationModal = document.getElementById('edit-donasi-confirmation-modal');
        const editDonasiForm = document.getElementById('edit-donasi-form');
        const editDonasiActionButtons = document.querySelectorAll('.action-edit-donasi');
        const confirmEditDonasiYesBtn = document.getElementById('confirm-edit-donasi-yes-btn');
        const confirmEditDonasiNoBtn = document.getElementById('confirm-edit-donasi-no-btn'); // No button spesifik

        const dummyDonasiData = { /* ... (data dummy donasi seperti sebelumnya) ... */ };

        function populateEditDonasiModal(id) { /* ... (fungsi isi edit donasi seperti sebelumnya) ... */ }

        if (editDonasiActionButtons.length > 0) { editDonasiActionButtons.forEach(button => { /* ... (event listener edit donasi) ... */ }); }
        if (editDonasiForm) { editDonasiForm.addEventListener('submit', (e) => { /* ... (event listener submit edit donasi, buka konfirmasi) ... */ }); }
        if (confirmEditDonasiNoBtn) { // Tombol Tidak spesifik edit donasi
             confirmEditDonasiNoBtn.addEventListener('click', () => {
                 if (editDonasiConfirmationModal) editDonasiConfirmationModal.style.display = 'none'; // Hanya tutup konfirmasi
             });
        }
        if (confirmEditDonasiYesBtn) { confirmEditDonasiYesBtn.addEventListener('click', () => { /* ... (event listener konfirmasi YA edit donasi) ... */ }); }
    }


    // ===================================
    // LOGIKA FORM TAMBAH STOK OBAT (Hanya di halaman tambah-stok-obat.html)
    // ===================================
    const tambahObatForm = document.getElementById('tambah-obat-form');
    if (tambahObatForm) {
        const submitButtonObat = tambahObatForm.querySelector('.confirm-submit-obat-btn');
        const confirmationModalObat = document.getElementById('add-obat-confirmation-modal');
        const confirmYesBtnObat = document.getElementById('confirm-obat-yes-btn');
        const confirmNoBtnObat = document.getElementById('confirm-obat-no-btn'); // No button spesifik

        if (submitButtonObat && confirmationModalObat) { submitButtonObat.addEventListener('click', () => { /* ... (validasi & buka konfirmasi) ... */ }); }
        if (confirmNoBtnObat) { confirmNoBtnObat.addEventListener('click', closeModal); } // Tombol No menutup semua
        if (confirmYesBtnObat) { confirmYesBtnObat.addEventListener('click', () => { /* ... (simulasi sukses & redirect) ... */ }); }
    }


    // ===================================
    // LOGIKA HALAMAN LAPORAN DISTRIBUSI (REVISI - Hanya di halaman laporan-distribusi.html)
    // ===================================
    // Cek keberadaan toolbar laporan
    const reportToolbar = document.querySelector('.report-toolbar');
    if (document.querySelector('body.admin-page') && reportToolbar) {
        const searchInput = reportToolbar.querySelector('.report-search-bar input');
        const searchIconBtn = reportToolbar.querySelector('.report-search-bar button');
        const cariBtn = reportToolbar.querySelector('.btn-cari');
        const filterBtn = reportToolbar.querySelector('.btn-filter');
        const generateIcons = document.querySelectorAll('.action-generate a');

        function performSearch() { /* ... (placeholder search seperti sebelumnya) ... */ }
        if (searchIconBtn) searchIconBtn.addEventListener('click', performSearch);
        if (cariBtn) cariBtn.addEventListener('click', performSearch);
        if (searchInput) searchInput.addEventListener('keypress', (e) => { /* ... (trigger search on Enter) ... */ });
        if (filterBtn) filterBtn.addEventListener('click', () => { /* ... (placeholder filter) ... */ });
        if (generateIcons.length > 0) generateIcons.forEach(icon => { /* ... (placeholder generate per baris) ... */ });
    }


    // == Logika Cek URL Sukses (Pindah ke sini agar bisa diakses semua form) ==
    const urlParams = new URLSearchParams(window.location.search);
    // Sukses Tambah Donasi
    if (urlParams.has('add_donasi_success') && document.querySelector('.donation-table')) {
         let successDonasiBox = document.querySelector('.message-box.add-donasi-success');
         if (!successDonasiBox) { /* ... (buat box jika belum ada) ... */ }
         autoHideSpecificMessage(successDonasiBox);
         history.replaceState(null, '', window.location.pathname);
     }
     // Sukses Tambah Obat
    if (urlParams.has('add_obat_success') && document.querySelector('.medicine-table')) {
         let successObatBox = document.querySelector('.message-box.add-obat-success');
         if (!successObatBox) { /* ... (buat box jika belum ada) ... */ }
         autoHideSpecificMessage(successObatBox);
         history.replaceState(null, '', window.location.pathname);
     }
     // Sukses Tambah Penghuni (dari form multi-step)
     if (urlParams.has('add_success') && document.querySelector('.data-table') && document.getElementById('detail-modal-overlay')) { // Pastikan di halaman data penghuni
         let successAddPenghuniBox = document.querySelector('.message-box.success'); // Target box .success biasa
         if (successAddPenghuniBox) { // Cukup tampilkan jika sudah ada di HTML
              autoHideSpecificMessage(successAddPenghuniBox);
         }
         history.replaceState(null, '', window.location.pathname);
     }

     // ===================================
    // LOGIKA HALAMAN LAPORAN DISTRIBUSI (REVISI - Filter & Generate Modal)
    // ===================================
    const reportPageIdentifier = document.querySelector('.report-toolbar'); // Cek keberadaan toolbar

    if (document.querySelector('body.admin-page') && reportPageIdentifier) {
        const searchInput = document.getElementById('report-search-input');
        const searchIconBtn = document.getElementById('report-search-icon-btn');
        const cariBtn = document.getElementById('report-search-btn');
        const filterBtn = document.getElementById('filter-btn');
        const filterPopup = document.getElementById('filter-popup');
        const applyFilterBtn = document.getElementById('apply-filter-btn');
        const reportTableBody = document.querySelector('#report-data-table tbody');
        const noResultsMessage = document.getElementById('filter-no-results');
        const generateIcons = document.querySelectorAll('.action-generate a');

        // --- Dummy Data Laporan (Salin dari riwayat donasi atau sesuaikan) ---
        const dummyLaporanData = [ // Array of objects
            { id: 1, tanggal: "12/04/2025", donatur: "Ganjar", jenis: "Barang", detail: "Pakaian", jumlah: "1 Karung", status: "Langsung", petugas: "Pak Veri" },
            { id: 2, tanggal: "12/04/2025", donatur: "Hamba Allah", jenis: "Tunai", detail: "Uang Tunai", jumlah: "1.000.000", status: "Tidak Langsung", petugas: "Pak Veri" },
            { id: 3, tanggal: "12/04/2025", donatur: "Rumah Sakit Margono", jenis: "Barang", detail: "Kursi Roda", jumlah: "5 buah", status: "Tidak Langsung", petugas: "Pak Veri" },
            { id: 4, tanggal: "12/04/2025", donatur: "Tulus", jenis: "Barang", detail: "Mimbar Ibadah", jumlah: "1 buah", status: "Langsung", petugas: "Pak Veri" },
            { id: 5, tanggal: "12/04/2025", donatur: "Gibran", jenis: "Tunai", detail: "Uang Tunai", jumlah: "15.000.000", status: "Tidak Langsung", petugas: "Pak Veri" },
            { id: 6, tanggal: "12/04/2025", donatur: "Megawati", jenis: "Tunai", detail: "Uang Tunai", jumlah: "5.000.000", status: "Tidak Langsung", petugas: "Pak Veri" },
            { id: 7, tanggal: "12/04/2025", donatur: "Izzaty", jenis: "Tunai", detail: "Uang Tunai", jumlah: "1.000.000", status: "Tidak Langsung", petugas: "Pak Veri" },
            { id: 8, tanggal: "12/04/2025", donatur: "Husein", jenis: "Barang", detail: "Buah Pepaya", jumlah: "1 Dos", status: "Langsung", petugas: "Pak Veri" },
        ];

        // --- Fungsi untuk Render Tabel Laporan ---
        function renderReportTable(data) {
            if (!reportTableBody) return;
            reportTableBody.innerHTML = ''; // Kosongkan tabel
            if (data.length === 0) {
                if (noResultsMessage) noResultsMessage.style.display = 'block'; // Tampilkan pesan kosong
            } else {
                if (noResultsMessage) noResultsMessage.style.display = 'none'; // Sembunyikan pesan kosong
                data.forEach((item, index) => {
                    const row = `
                        <tr>
                            <td>${index + 1}</td>
                            <td>${item.tanggal}</td>
                            <td>${item.donatur}</td>
                            <td>${item.jenis}</td>
                            <td>${item.detail}</td>
                            <td>${item.jumlah}</td>
                            <td>${item.status}</td>
                            <td>${item.petugas}</td>
                            <td class="action-generate">
                                <a href="#" data-id="${item.id}" title="Generate Laporan"><i class="fas fa-file-download"></i></a>
                            </td>
                        </tr>
                    `;
                    reportTableBody.insertAdjacentHTML('beforeend', row);
                });
                 // Re-attach event listener ke ikon generate yang baru dirender
                attachGenerateIconListeners();
            }
        }

        // --- Fungsi Filter Data (Simulasi Client-Side) ---
        function filterData(filters) {
            return dummyLaporanData.filter(item => {
                const searchMatch = !filters.searchTerm ||
                                    item.donatur.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
                                    item.jenis.toLowerCase().includes(filters.searchTerm.toLowerCase());
                const tanggalMatch = !filters.tanggal || item.tanggal.includes(filters.tanggal); // Perlu format YYYY-MM-DD jika input date
                const donaturMatch = !filters.donatur || item.donatur.toLowerCase().includes(filters.donatur.toLowerCase());
                const jenisMatch = !filters.jenis || item.jenis === filters.jenis;
                return searchMatch && tanggalMatch && donaturMatch && jenisMatch;
            });
        }

        // --- Tampilkan semua data saat load awal ---
        renderReportTable(dummyLaporanData);

        // --- Event Listener Tombol Cari ---
        function performSearchReport() {
             const searchTerm = searchInput ? searchInput.value : '';
             console.log("Mencari laporan:", searchTerm);
             const filtered = filterData({ searchTerm: searchTerm });
             renderReportTable(filtered);
        }
        if (searchIconBtn) searchIconBtn.addEventListener('click', performSearchReport);
        if (cariBtn) cariBtn.addEventListener('click', performSearchReport);
        if (searchInput) searchInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') performSearchReport(); });

        // --- Event Listener Tombol Filter & Popup ---
        if (filterBtn && filterPopup) {
            filterBtn.addEventListener('click', (e) => {
                 e.stopPropagation(); // Hentikan event bubbling
                filterPopup.classList.toggle('show');
            });
            // Tutup popup jika klik di luar
            document.addEventListener('click', (e) => {
                 if (!filterPopup.contains(e.target) && e.target !== filterBtn) {
                     filterPopup.classList.remove('show');
                 }
            });
             // Hentikan penutupan jika klik di dalam popup
             filterPopup.addEventListener('click', (e) => e.stopPropagation());
        }

        // --- Event Listener Tombol Terapkan Filter ---
        if (applyFilterBtn) {
            applyFilterBtn.addEventListener('click', () => {
                const filters = {
                    tanggal: document.getElementById('filter-tanggal')?.value, // Mungkin perlu konversi format
                    donatur: document.getElementById('filter-donatur')?.value,
                    jenis: document.getElementById('filter-jenis')?.value,
                    searchTerm: searchInput ? searchInput.value : '' // Sertakan search term juga
                };
                 console.log("Menerapkan Filter:", filters);
                 const filtered = filterData(filters);
                 renderReportTable(filtered);
                 if (filterPopup) filterPopup.classList.remove('show'); // Tutup popup
            });
        }

        // --- Logika Modal Generate Laporan ---
        const generateModalOverlay = document.getElementById('generate-report-modal-overlay');
        const generateReportForm = document.getElementById('generate-report-form');
        const isiLaporanTextarea = document.getElementById('isi-laporan');
        const generateReportIdInput = document.getElementById('generate-report-id');
        const uploadBuktiTerimaInput = document.getElementById('upload-bukti-terima');
        //const fileNameDisplay = document.getElementById('file-name-display'); // Jika pakai tombol custom

        // Fungsi untuk pre-fill textarea generate
        function prefillGenerateReport(id) {
            const data = dummyLaporanData.find(item => item.id == id); // Cari data by ID
            if (!data || !isiLaporanTextarea || !generateReportIdInput) return;

            generateReportIdInput.value = id; // Simpan ID di hidden input

            // Format teks laporan (contoh)
            const reportText = `Terimakasih kepada ${data.donatur}\nBantuanmu telah kami terima dan akan segera kami distribusikan kepada lansia yang membutuhkan.\n\nDetail Donasi:\n- Tanggal Donasi: ${data.tanggal}\n- Jenis Bantuan: ${data.jenis}\n- Detail: ${data.detail}\n- Jumlah: ${data.jumlah}\n\nDoa dan bantuanmu sangat berarti bagi mereka. Semoga kebaikanmu dibalas dengan berlipat ganda.`;
            isiLaporanTextarea.value = reportText;

            // Reset file input
            if(uploadBuktiTerimaInput) uploadBuktiTerimaInput.value = '';
            // if(fileNameDisplay) fileNameDisplay.textContent = 'No File Chosen';
        }

         // Fungsi untuk attach listener ke ikon generate (dipanggil saat load & setelah filter)
         function attachGenerateIconListeners() {
             document.querySelectorAll('.action-generate a').forEach(icon => {
                // Hapus listener lama jika ada (penting saat re-render)
                icon.replaceWith(icon.cloneNode(true));
            });
            // Tambah listener baru
             document.querySelectorAll('.action-generate a').forEach(icon => {
                icon.addEventListener('click', (e) => {
                    e.preventDefault();
                    const dataId = icon.getAttribute('data-id');
                    prefillGenerateReport(dataId);
                    openModal(generateModalOverlay);
                });
            });
         }
        // Panggil pertama kali saat load
        attachGenerateIconListeners();

        // Event listener untuk tombol Kirim di modal Generate
        if (generateReportForm) {
            generateReportForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const reportId = generateReportIdInput.value;
                const reportContent = isiLaporanTextarea.value;
                const reportFile = uploadBuktiTerimaInput ? uploadBuktiTerimaInput.files[0] : null;

                console.log("KIRIM LAPORAN (Placeholder) untuk ID:", reportId);
                console.log("Isi:", reportContent);
                console.log("File Bukti:", reportFile ? reportFile.name : 'Tidak ada');
                // == Placeholder: Logika kirim data laporan ke server ==

                // Simulasi sukses
                closeModal();
                alert(`Laporan untuk donasi ID ${reportId} berhasil dikirim/digenerate!`);
            });
        }

        // Tambahkan listener untuk tombol Batal di modal generate (jika belum tercakup close universal)
        // const generateBatalBtn = generateModalOverlay?.querySelector('.close-modal-btn');
        // if(generateBatalBtn) generateBatalBtn.addEventListener('click', closeModal);

    } // Akhir if (hanya jalan di halaman laporan)
}); // <--- DAN HANYA ADA SATU PENUTUP DI SINI