document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 1. SISTEM KODE PIN (SECRET PIN SCREEN)
    // ==========================================
    const welcomeScreen = document.getElementById('welcome-screen');
    const pinBoxes = document.querySelectorAll('.pin-box');
    const pinError = document.getElementById('pin-error');
    const unlockBtn = document.getElementById('unlock-btn');
    const appContainer = document.getElementById('app-container');
    const spotifyPlayer = document.getElementById('spotify-player');

    // Default PIN: 1234 (User bisa mengubahnya di bawah ini)
    const CORRECT_PIN = "2006";

    // Auto-focus & auto-skip ke input box berikutnya
    pinBoxes.forEach((box, index) => {
        box.addEventListener('input', (e) => {
            const value = e.target.value;
            if (value.length === 1 && index < pinBoxes.length - 1) {
                pinBoxes[index + 1].focus();
            }
            checkPinAutoSubmit();
        });

        box.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace' && !box.value && index > 0) {
                pinBoxes[index - 1].focus();
            }
        });
    });

    function getPinCode() {
        let pin = "";
        pinBoxes.forEach(box => { pin += box.value; });
        return pin;
    }

    function checkPinAutoSubmit() {
        if (getPinCode().length === 4) {
            verifyPin();
        }
    }

    function verifyPin() {
        const enteredPin = getPinCode();
        if (enteredPin === CORRECT_PIN) {
            pinError.classList.add('hidden');
            unlockWebsite();
        } else {
            pinError.classList.remove('hidden');
            // Shake card effect
            const card = document.querySelector('.pin-card');
            card.style.transform = 'translateX(10px)';
            setTimeout(() => card.style.transform = 'translateX(-10px)', 100);
            setTimeout(() => card.style.transform = 'translateX(0)', 200);

            // Kosongkan kolom input
            pinBoxes.forEach(box => box.value = '');
            pinBoxes[0].focus();
        }
    }

    unlockBtn.addEventListener('click', verifyPin);

    function unlockWebsite() {
        // Reset posisi scroll ke paling atas agar tampilan rapi
        window.scrollTo({ top: 0, behavior: 'instant' });
        if ('scrollRestoration' in history) {
            history.scrollRestoration = 'manual';
        }

        // Tembakkan konfeti sambutan
        spawnConfetti(window.innerWidth / 2, window.innerHeight / 2, 120);

        // Putar musik secara otomatis
        playMusic();

        // Animasi transisi layar utama
        welcomeScreen.classList.add('fade-out');
        setTimeout(() => {
            welcomeScreen.classList.add('hidden');
            appContainer.classList.remove('hidden');
            spotifyPlayer.classList.remove('hidden');

            // Aktifkan transisi masuk untuk Hero secara halus setelah unlock
            const heroReveals = document.querySelectorAll('#surface .reveal');
            heroReveals.forEach(el => el.classList.add('active'));

            // Konfeti tambahan dari sisi samping bawah
            spawnConfetti(window.innerWidth / 5, window.innerHeight, 60);
            spawnConfetti((4 * window.innerWidth) / 5, window.innerHeight, 60);
        }, 800);
    }


    // ==========================================
    // 2. PEMUTAR MUSIK — EXPANDED + MINI BAR
    // ==========================================
    const bgMusic            = document.getElementById('bg-music');
    const playerExpanded     = document.getElementById('player-expanded');
    const playerMini         = document.getElementById('player-mini');
    const playerMiniProgressBar = document.getElementById('player-mini-progress-bar');

    // Tombol & ikon expanded
    const spotifyPlayBtn     = document.getElementById('spotify-play-btn');
    const iconPlay           = spotifyPlayBtn.querySelector('.icon-play-svg');
    const iconPause          = spotifyPlayBtn.querySelector('.icon-pause-svg');

    // Tombol & ikon mini
    const miniPlayBtn        = document.getElementById('player-mini-play-btn');
    const miniIconPlay       = miniPlayBtn.querySelector('.icon-play-svg');
    const miniIconPause      = miniPlayBtn.querySelector('.icon-pause-svg');

    // Progress & waktu
    const progressBar        = document.getElementById('player-progress');
    const miniProgress       = document.getElementById('player-mini-progress');
    const currentTimeEl      = document.getElementById('player-current-time');
    const durationEl         = document.getElementById('player-duration');
    const expProgressBar     = document.getElementById('player-exp-progress-bar');
    const expThumb           = expProgressBar ? expProgressBar.querySelector('.player-exp-thumb') : null;

    // EQ bars
    const eqBars = document.querySelectorAll('.eq-bar');

    // Minimize / Expand buttons
    const minimizeBtn        = document.getElementById('player-minimize-btn');
    const expandBtn          = document.getElementById('player-expand-btn');

    let isPlaying = false;
    let isExpanded = true;

    function formatTime(sec) {
        if (isNaN(sec)) return '0:00';
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    }

    function setPlayingUI(playing) {
        isPlaying = playing;
        // Expanded icons
        iconPlay.classList.toggle('hidden', playing);
        iconPause.classList.toggle('hidden', !playing);
        // Mini icons
        miniIconPlay.classList.toggle('hidden', playing);
        miniIconPause.classList.toggle('hidden', !playing);
        // EQ bars
        eqBars.forEach(bar => bar.classList.toggle('paused', !playing));
    }

    function playMusic() {
        bgMusic.play().then(() => {
            setPlayingUI(true);
        }).catch(err => {
            console.log("Autoplay ditolak browser. Butuh interaksi user.", err);
        });
    }

    function toggleMusic() {
        if (isPlaying) {
            bgMusic.pause();
            setPlayingUI(false);
        } else {
            bgMusic.play();
            setPlayingUI(true);
        }
    }

    // Tombol play di expanded & mini
    spotifyPlayBtn.addEventListener('click', toggleMusic);
    miniPlayBtn.addEventListener('click', toggleMusic);

    // Update progress bar & waktu
    bgMusic.addEventListener('timeupdate', () => {
        if (!bgMusic.duration) return;
        const pct = (bgMusic.currentTime / bgMusic.duration) * 100;
        if (progressBar)  progressBar.style.width  = `${pct}%`;
        if (miniProgress) miniProgress.style.width = `${pct}%`;
        if (expThumb)     expThumb.style.left       = `${pct}%`;
        if (currentTimeEl) currentTimeEl.textContent = formatTime(bgMusic.currentTime);
    });

    bgMusic.addEventListener('loadedmetadata', () => {
        if (durationEl) durationEl.textContent = formatTime(bgMusic.duration);
    });

    // Klik progress bar untuk seek
    if (expProgressBar) {
        expProgressBar.addEventListener('click', (e) => {
            const rect = expProgressBar.getBoundingClientRect();
            const pct = (e.clientX - rect.left) / rect.width;
            bgMusic.currentTime = pct * bgMusic.duration;
        });
    }

    // Minimize: sembunyikan expanded, tampilkan mini
    if (minimizeBtn) {
        minimizeBtn.addEventListener('click', () => {
            playerExpanded.style.display = 'none';
            playerMini.style.display = 'flex';
            playerMiniProgressBar.style.display = 'block';
            isExpanded = false;
        });
    }

    // Expand: tampilkan expanded kembali, sembunyikan mini
    if (expandBtn) {
        expandBtn.addEventListener('click', () => {
            playerMini.style.display = 'none';
            playerMiniProgressBar.style.display = 'none';
            playerExpanded.style.display = 'flex';
            isExpanded = true;
        });
    }

    // Tombol prev/next (restart karena hanya 1 lagu)
    const prevBtn = document.getElementById('player-prev-btn');
    const nextBtn = document.getElementById('player-next-btn');
    if (prevBtn) prevBtn.addEventListener('click', () => { bgMusic.currentTime = 0; });
    if (nextBtn) nextBtn.addEventListener('click', () => { bgMusic.currentTime = 0; });


    // ==========================================
    // 3. ANIMASI GELEMBUNG AIR LAUT (BUBBLES)
    // ==========================================
    const bubbleContainer = document.getElementById('bubble-container');

    function createBubble() {
        const bubble = document.createElement('div');
        bubble.className = 'bubble';

        // Ukuran bervariasi
        const size = Math.random() * 40 + 10;
        bubble.style.width = `${size}px`;
        bubble.style.height = `${size}px`;

        // Posisi horizontal acak
        bubble.style.left = `${Math.random() * 100}vw`;

        // Durasi melayang acak
        const duration = Math.random() * 8 + 6; // 6-14 detik
        bubble.style.animationDuration = `${duration}s`;

        bubbleContainer.appendChild(bubble);

        // Hapus gelembung setelah selesai melayang
        setTimeout(() => {
            bubble.remove();
        }, duration * 1000);
    }

    // Spawn gelembung secara berkala
    setInterval(createBubble, 300);


    // ==========================================
    // 4. SCROLL-SPY NAVIGATION
    // ==========================================
    const sections = document.querySelectorAll('.scroll-section');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let currentSectionId = 'surface';

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            // Deteksi bagian tengah layar saat ini
            if (window.scrollY >= (sectionTop - sectionHeight / 3)) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });


    // ==========================================
    // 5. EFek LEDAKAN CONFETTI CANVAS
    // ==========================================
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    let confettiArray = [];
    let confettiAnimId = null;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const colors = ['#9d3bf5', '#ff2a85', '#ffdb3d', '#4ce1ff', '#b4f03a'];

    class Confetti {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 8 + 5;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.speedX = Math.random() * 8 - 4;
            this.speedY = Math.random() * -12 - 4; // Menembak ke atas
            this.gravity = 0.25;
            this.rotation = Math.random() * 360;
            this.rotSpeed = Math.random() * 8 - 4;
            this.opacity = 1;
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.speedY += this.gravity;
            this.rotation += this.rotSpeed;
            this.opacity -= 0.008;
        }

        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate((this.rotation * Math.PI) / 180);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.opacity;
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
            ctx.restore();
        }
    }

    function spawnConfetti(x, y, count = 80) {
        for (let i = 0; i < count; i++) {
            confettiArray.push(new Confetti(x, y));
        }
        if (!confettiAnimId) {
            animateConfetti();
        }
    }

    function animateConfetti() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        confettiArray.forEach((c, idx) => {
            c.update();
            c.draw();
            if (c.opacity <= 0 || c.y > canvas.height) {
                confettiArray.splice(idx, 1);
            }
        });

        if (confettiArray.length > 0) {
            confettiAnimId = requestAnimationFrame(animateConfetti);
        } else {
            confettiAnimId = null;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    // ==========================================
    // 5.5 INTERAKSI BOTOL SURAT & EFEK MENGETIK
    // ==========================================
    const bottleBtn = document.getElementById('letter-bottle-btn');
    const bottleHint = document.getElementById('bottle-hint');
    const letterCard = document.getElementById('letter-card');
    const letterTextElem = document.getElementById('interactive-letter-text');
    const letterSignature = document.getElementById('letter-signature');

    // Simpan teks asli dan bersihkan spasi yang berlebihan
    const letterOriginalText = letterTextElem.textContent.trim().replace(/\s+/g, ' ');
    letterTextElem.textContent = '';

    let isTypingStarted = false;

    function startTypewriter() {
        if (isTypingStarted) return;
        isTypingStarted = true;

        // Hilangkan botol dan hint-nya secara perlahan
        bottleBtn.style.opacity = '0';
        bottleBtn.style.transform = 'scale(0.8) translateY(-30px)';
        bottleHint.style.opacity = '0';
        
        setTimeout(() => {
            bottleBtn.style.display = 'none';
            bottleHint.style.display = 'none';
            
            // Tampilkan kartu surat
            letterCard.classList.add('show');

            // Jalankan animasi ketik setelah kartu surat selesai mengembang
            setTimeout(() => {
                let charIndex = 0;
                function typeChar() {
                    if (charIndex < letterOriginalText.length) {
                        letterTextElem.textContent += letterOriginalText.charAt(charIndex);
                        charIndex++;
                        // Kecepatan mengetik: 40ms per karakter
                        setTimeout(typeChar, 35);
                    } else {
                        // Selesai mengetik, tampilkan tanda tangan penutup
                        letterSignature.classList.add('show');
                    }
                }
                typeChar();
            }, 800);
        }, 500);
    }

    bottleBtn.addEventListener('click', startTypewriter);

    // ==========================================
    // 6. LIGHTBOX MODAL UNTUK GALERI FOTO
    // ==========================================
    const galleryCards = document.querySelectorAll('.gallery-card');
    const galleryModal = document.getElementById('gallery-modal');
    const modalMediaContainer = document.getElementById('modal-media-container');
    const modalCaption = document.getElementById('modal-caption');
    const modalClose = document.getElementById('modal-close');

    galleryCards.forEach(card => {
        card.addEventListener('click', () => {
            // Ambil wrapper gambar/media dan caption teks
            const mediaWrapper = card.querySelector('.gallery-img-wrapper');
            const descText = card.querySelector('.gallery-desc').textContent;

            // Salin konten HTML media ke dalam modal container
            modalMediaContainer.innerHTML = mediaWrapper.innerHTML;
            modalCaption.textContent = descText;

            // Tampilkan modal
            galleryModal.classList.remove('hidden');
        });
    });

    // Menutup modal dengan klik tombol X atau area luar modal
    modalClose.addEventListener('click', closeModal);
    galleryModal.addEventListener('click', (e) => {
        if (e.target === galleryModal) {
            closeModal();
        }
    });

    function closeModal() {
        galleryModal.classList.add('hidden');
        // Kosongkan container media setelah modal ditutup agar musik/animasi reset
        setTimeout(() => {
            modalMediaContainer.innerHTML = '';
            modalCaption.textContent = '';
        }, 300);
    }

    // ==========================================
    // 7. SCROLL REVEAL (INTERSECTION OBSERVER)
    // ==========================================
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Ambil delay dari CSS (delay-1 s.d. delay-6) untuk stagger yang mulus
                const el = entry.target;
                const delayClass = [...el.classList].find(c => c.startsWith('delay-'));
                const delayMs = delayClass ? parseInt(delayClass.replace('delay-', '')) * 80 : 0;

                setTimeout(() => {
                    el.classList.add('active');
                }, delayMs);

                observer.unobserve(el); // Hanya animasikan sekali
            }
        });
    }, {
        root: null,
        threshold: 0.05,                  // Trigger lebih awal (5% elemen terlihat sudah cukup)
        rootMargin: "0px 0px -30px 0px"   // Kurangi margin bawah agar tidak terlambat muncul
    });

    revealElements.forEach(el => {
        // Elemen hero diaktifkan secara manual setelah login PIN, yang lainnya di-observe
        if (!el.closest('#surface')) {
            revealObserver.observe(el);
        }
    });

});
