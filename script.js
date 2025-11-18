// Open Invitation Function
function openInvitation() {
    const cover = document.getElementById('coverPage');
    const main = document.getElementById('mainPage');

    // start cover closing animation
    if (cover) {
        cover.classList.add('closing');

        const onCoverEnd = (e) => {
            if (e.target !== cover) return;
            cover.removeEventListener('animationend', onCoverEnd);
            cover.style.display = 'none';

            if (main) {
                main.classList.add('active');
                requestAnimationFrame(() => {
                    main.classList.add('enter');
                    // start countdown after main is visible
                    startCountdown();

                    // show mobile nav for accessibility
                    const mobileNav = document.getElementById('mobileNav');
                    if (mobileNav) mobileNav.setAttribute('aria-hidden', 'false');

                    // stagger reveal of sections after entrance animation (faster)
                    main.addEventListener('animationend', function mainEnterEnd() {
                        main.removeEventListener('animationend', mainEnterEnd);
                        const revealEls = document.querySelectorAll('.main-page .hero-section, .main-page .section');
                        revealEls.forEach((el, i) => {
                            el.classList.remove('reveal');
                            setTimeout(() => el.classList.add('reveal'), i * 60 + 40);
                        });
                        main.classList.remove('enter');
                    });
                });
            }
        };

        cover.addEventListener('animationend', onCoverEnd);
    } else {
        // fallback: perform immediate switch
        if (main) main.classList.add('active');
        startCountdown();
        const mobileNav = document.getElementById('mobileNav');
        if (mobileNav) mobileNav.setAttribute('aria-hidden', 'false');
        const revealEls = document.querySelectorAll('.main-page .hero-section, .main-page .section');
        revealEls.forEach((el, i) => {
            el.classList.remove('reveal');
            setTimeout(() => el.classList.add('reveal'), i * 60 + 40);
        });
    }
}

// Countdown Timer Function
function startCountdown() {
    const weddingDate = new Date('December 31, 2025 09:00:00').getTime();
    
    const timer = setInterval(function() {
        const now = new Date().getTime();
        const distance = weddingDate - now;
        
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        document.getElementById('days').textContent = days.toString().padStart(2, '0');
        document.getElementById('hours').textContent = hours.toString().padStart(2, '0');
        document.getElementById('minutes').textContent = minutes.toString().padStart(2, '0');
        document.getElementById('seconds').textContent = seconds.toString().padStart(2, '0');
        
        if (distance < 0) {
            clearInterval(timer);
            document.getElementById('countdown').innerHTML = '<h3>The Wedding Day!</h3>';
        }
    }, 1000);
}

// Submit RSVP/Wishes Function
function submitRSVP(event) {
    event.preventDefault();
    const form = event.target;
    const nameInput = form.querySelector('input[type="text"]');
    const messageInput = form.querySelector('textarea');
    const name = nameInput ? nameInput.value.trim() : '';
    const message = messageInput ? messageInput.value.trim() : '';

    if (!name || !message) {
        alert('Mohon isi nama dan ucapan Anda.');
        return;
    }

    // Create or find the wishes list container and prepend the new wish
    let list = document.getElementById('wishesList');
    if (!list) {
        list = document.createElement('div');
        list.id = 'wishesList';
        list.className = 'wishes-list';
        form.parentNode.insertBefore(list, form.nextSibling);
    }

    const item = document.createElement('div');
    item.className = 'wish-item';
    const time = new Date().toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' });
    item.innerHTML = `
        <div class="wish-header"><strong>${escapeHtml(name)}</strong> <span class="wish-time">${time}</span></div>
        <div class="wish-text">${escapeHtml(message)}</div>
    `;
    list.prepend(item);

    // animate new wish
    item.classList.add('new');
    setTimeout(() => item.classList.remove('new'), 800);

    alert('Terima kasih atas ucapan dan doa yang telah Anda berikan!');
    form.reset();

    // TODO: if you have a backend endpoint, send the wish using fetch here.
}

// Utility to escape HTML to avoid injection
function escapeHtml(unsafe) {
    return unsafe
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// Copy to Clipboard Function
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.gift-card .btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const number = this.parentElement.querySelector('.gift-number').textContent;
            navigator.clipboard.writeText(number).then(() => {
                const originalText = this.textContent;
                this.textContent = 'Copied!';
                setTimeout(() => {
                    this.textContent = originalText;
                }, 2000);
            });
        });
    });
    
    // Mobile bottom nav behavior: set active state and scroll to section
    const nav = document.getElementById('mobileNav');
    if (nav) {
        const items = nav.querySelectorAll('.nav-item');
        items.forEach(item => {
            item.addEventListener('click', function() {
                items.forEach(i => i.classList.remove('active'));
                this.classList.add('active');
                // small click feedback
                this.classList.add('clicked');
                setTimeout(() => this.classList.remove('clicked'), 160);
                const selector = this.getAttribute('data-target');
                if (selector) {
                    try {
                        const el = document.querySelector(selector);
                        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    } catch (e) {
                        // invalid selector, ignore
                    }
                }
            });
        });
    }

    // Lightbox for moments
    const lightbox = document.getElementById('lightbox');
    if (lightbox) {
        const lbImg = lightbox.querySelector('img');
        const closeBtn = lightbox.querySelector('.lightbox-close');

        document.querySelectorAll('.play-overlay').forEach(btn => {
            btn.addEventListener('click', function() {
                const card = this.closest('.moment-card');
                if (!card) return;
                const src = card.querySelector('img')?.getAttribute('src');
                if (!src) return;
                lbImg.setAttribute('src', src);
                lightbox.classList.remove('hidden');
                lightbox.setAttribute('aria-hidden', 'false');
            });
        });

        const closeLightbox = () => {
            lightbox.classList.add('hidden');
            lightbox.setAttribute('aria-hidden', 'true');
            lbImg.setAttribute('src', '');
        };

        closeBtn.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lightbox.classList.contains('hidden')) closeLightbox(); });
    }
});