document.addEventListener('DOMContentLoaded', () => {
    const dropdownToggle = document.querySelector('.dropdown-toggle');
    const dropdownMenu = document.querySelector('.dropdown-menu');
    const subNavLinks = document.querySelectorAll('.dropdown-menu li a');
    const profileSections = document.querySelectorAll('.profile-content-section');

    // Toggle dropdown saat klik tombol "PROFIL"
    if (dropdownToggle) {
        dropdownToggle.addEventListener('click', (event) => {
            event.preventDefault(); // Supaya tidak pindah halaman profil.html lagi
            dropdownMenu.classList.toggle('show-dropdown');
        });
    }

    function showSection(hash) {
        let activeHash = hash || window.location.hash; // ambil hash dari URL

        if (!activeHash || activeHash === '#') {
            activeHash = '#sejarah'; // default halaman
        }

        // Hide semua section
        profileSections.forEach(section => {
            section.classList.remove('active-section');
        });

        // Hilangkan semua active sub nav
        subNavLinks.forEach(link => {
            link.classList.remove('active-sub');
        });

        // Cari dan tampilkan section sesuai hash
        const activeSection = document.querySelector(activeHash);
        const activeLink = document.querySelector(`.dropdown-menu a[href$="${activeHash}"]`);

        if (activeSection)
            activeSection.classList.add('active-section');

        if (activeLink)
            activeLink.classList.add('active-sub');

        // Tutup dropdown setelah klik
        dropdownMenu.classList.remove('show-dropdown');
    }

    // Event click tiap item dropdown
    subNavLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = e.target.getAttribute('href');
            history.replaceState(null, '', target); // Update URL Hash tanpa reload
            showSection(target);
        });
    });

    // Jalankan saat pertama kali halaman load
    showSection();

    // Kalau user scroll & klik hash dari luar? ini handle navigation default browser
    window.addEventListener('hashchange', () => {
        showSection();
    });
});
