document.addEventListener('DOMContentLoaded', () => {

    // ===================================
    // KODE SLIDER KAMU (SUDAH BENAR, BIARKAN SAJA)
    // ===================================
    const slides = document.querySelectorAll('.slide');
    const prevBtn = document.querySelector('.prev');
    const nextBtn = document.querySelector('.next');
    let currentIndex = 0;
    let autoSlide;

    // Cek dulu apakah elemen-elemen ini ada
    if (slides.length > 0 && prevBtn && nextBtn) {
        function showSlide(index) {
            // Kita tidak pakai class 'active', tapi transform
            document.querySelector('.slides').style.transform = `translateX(-${index * 100}%)`;
        }

        function nextSlide() {
            currentIndex = (currentIndex + 1) % slides.length;
            showSlide(currentIndex);
        }

        function prevSlide() {
            currentIndex = (currentIndex - 1 + slides.length) % slides.length;
            showSlide(currentIndex);
        }

        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetAutoSlide();
        });

        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetAutoSlide();
        });

        function startAutoSlide() {
            autoSlide = setInterval(nextSlide, 4000); // Ganti 4000 kalau mau lebih cepat/lama
        }

        function resetAutoSlide() {
            clearInterval(autoSlide);
            startAutoSlide();
        }

        showSlide(currentIndex);
        startAutoSlide();
    }
    // === AKHIR DARI KODE SLIDER KAMU ===


    // ===================================
    // TAMBAHKAN KODE PAGINATION GALERI DI SINI
    // ===================================
    const pageLinks = document.querySelectorAll('.pagination .page-num');
    const galleryItems = document.querySelectorAll('.gallery-item');
    const nextButton = document.getElementById('next-page');
    let currentPage = 1;

    function showPage(page) {
        // Cek apakah ada item galeri
        if (galleryItems.length === 0) return;

        // 1. Sembunyikan semua gambar
        galleryItems.forEach(item => {
            item.classList.remove('active-page');
        });

        // 2. Tampilkan gambar untuk halaman yg diminta
        const itemsToShow = document.querySelectorAll(`.gallery-item[data-page="${page}"]`);
        itemsToShow.forEach(item => {
            item.classList.add('active-page');
        });

        // 3. Atur style tombol 'active'
        pageLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-page') == page) {
                link.classList.add('active');
            }
        });

        currentPage = parseInt(page); // Pastikan ini angka
    }

    // Tampilkan halaman 1 saat pertama kali dibuka
    showPage(1);

    // Tambahkan event listener untuk setiap tombol angka
    pageLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault(); // Biar halaman tidak reload
            const page = this.getAttribute('data-page');
            showPage(page);
        });
    });

    // Event listener untuk tombol NEXT
    if (nextButton) {
        nextButton.addEventListener('click', function (e) {
            e.preventDefault();
            let nextPage = currentPage + 1;

            // Cek apakah halaman berikutnya ada
            // Kita cek tombolnya, bukan gambarnya
            const nextLink = document.querySelector(`.pagination .page-num[data-page="${nextPage}"]`);
            
            if (!nextLink) {
                nextPage = 1; // Kembali ke halaman 1 jika sudah mentok
            }
            showPage(nextPage);
        });
    }
    // === AKHIR DARI KODE GALERI ===

});