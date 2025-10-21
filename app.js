// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function () {

    const body = document.body;
    const html = document.documentElement;
    const darkModeBtn = document.getElementById('darkModeBtn');
    const langBtn = document.getElementById('langBtn');

    // ============================
    // ✅ Safe Storage Utility
    // ============================
    const Storage = (() => {
        let memoryStore = {}; // fallback in case all storage fails

        function canAccess(storageType) {
            try {
                const testKey = '__test__';
                window[storageType].setItem(testKey, '1');
                window[storageType].removeItem(testKey);
                return true;
            } catch (e) {
                return false;
            }
        }

        const hasLocal = canAccess('localStorage');
        const hasSession = canAccess('sessionStorage');
        const storage = hasLocal ? localStorage : (hasSession ? sessionStorage : null);

        return {
            get(key) {
                if (storage) {
                    try {
                        return storage.getItem(key);
                    } catch {
                        return memoryStore[key] || null;
                    }
                }
                return memoryStore[key] || null;
            },
            set(key, value) {
                if (storage) {
                    try {
                        storage.setItem(key, value);
                        return;
                    } catch {
                        memoryStore[key] = value;
                    }
                } else {
                    memoryStore[key] = value;
                }
            },
            remove(key) {
                if (storage) {
                    try {
                        storage.removeItem(key);
                    } catch {
                        delete memoryStore[key];
                    }
                } else {
                    delete memoryStore[key];
                }
            }
        };
    })();

    // ============================
    // Load saved preferences
    // ============================
    let savedDarkMode = false;
    let savedLang = 'ar';

    try {
        const darkModeData = Storage.get('darkMode');
        const langData = Storage.get('language');
        if (darkModeData) savedDarkMode = JSON.parse(darkModeData);
        if (langData) savedLang = langData;
    } catch (e) {
        console.log('Using safe storage fallback');
    }

    // Apply saved dark mode
    if (savedDarkMode) {
        body.classList.add('dark-mode');
        darkModeBtn.innerHTML = '<i class="fas fa-sun"></i>';
    }

    // Language setup
    let currentLang = savedLang;

    function switchLanguage(lang) {
        currentLang = lang;
        const elements = document.querySelectorAll('[data-en][data-ar]');
        elements.forEach(el => {
            el.textContent = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-ar');
        });

        // Handle placeholders
        const inputs = document.querySelectorAll('[data-placeholder-en][data-placeholder-ar]');
        inputs.forEach(input => {
            input.placeholder = lang === 'en' ?
                input.getAttribute('data-placeholder-en') :
                input.getAttribute('data-placeholder-ar');
        });

        // Change direction + button
        if (lang === 'en') {
            body.setAttribute('dir', 'ltr');
            html.setAttribute('lang', 'en');
            langBtn.textContent = 'AR';
        } else {
            body.setAttribute('dir', 'rtl');
            html.setAttribute('lang', 'ar');
            langBtn.textContent = 'EN';
        }

        // Save preference
        Storage.set('language', lang);
    }

    // Apply saved language
    switchLanguage(savedLang);

    // ============================
    // Dark Mode Toggle
    // ============================
    darkModeBtn.addEventListener('click', function () {
        body.classList.toggle('dark-mode');
        const isDark = body.classList.contains('dark-mode');
        darkModeBtn.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        Storage.set('darkMode', JSON.stringify(isDark));
    });

    // ============================
    // Language Toggle
    // ============================
    langBtn.addEventListener('click', function () {
        const newLang = currentLang === 'ar' ? 'en' : 'ar';
        switchLanguage(newLang);
    });

    // ============================
    // Burger Menu
    // ============================
    const burgerMenu = document.getElementById('burgerMenu');
    const navLinks = document.querySelector('.nav-links');

    if (burgerMenu) {
        burgerMenu.addEventListener('click', function (e) {
            e.stopPropagation();
            burgerMenu.classList.toggle('active');
            navLinks.classList.toggle('active');
            if (navLinks.classList.contains('active')) {
                body.style.overflow = 'hidden';
                html.style.overflow = 'hidden';
            } else {
                body.style.overflow = '';
                html.style.overflow = '';
            }
        });
    }

    // Close menu when clicking on a link
    const navLinkItems = document.querySelectorAll('.nav-links a');
    navLinkItems.forEach(link => {
        link.addEventListener('click', function () {
            burgerMenu.classList.remove('active');
            navLinks.classList.remove('active');
            body.style.overflow = '';
            html.style.overflow = '';
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', function (e) {
        if (navLinks.classList.contains('active')) {
            if (!navLinks.contains(e.target) && !burgerMenu.contains(e.target)) {
                burgerMenu.classList.remove('active');
                navLinks.classList.remove('active');
                body.style.overflow = '';
                html.style.overflow = '';
            }
        }
    });

    // ============================
    // Smooth Scrolling
    // ============================
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const navHeight = document.querySelector('nav').offsetHeight;
                const targetPosition = targetElement.offsetTop - navHeight;
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ============================
    // Portfolio Filter
    // ============================
    const filterBtns = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            const filter = this.getAttribute('data-filter');

            portfolioItems.forEach(item => {
                const category = item.getAttribute('data-category');
                if (filter === 'all' || category === filter) {
                    item.style.display = 'block';
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'scale(1)';
                    }, 10);
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 300);
                }
            });
        });
    });

    // ============================
    // Lightbox
    // ============================
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const closeLightboxBtn = document.getElementById('closeLightbox');

    portfolioItems.forEach(item => {
        item.addEventListener('click', function () {
            const img = this.querySelector('img');
            lightboxImg.src = img.src;
            lightbox.classList.add('active');
        });
    });

    closeLightboxBtn.addEventListener('click', function () {
        lightbox.classList.remove('active');
    });

    lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox) {
            lightbox.classList.remove('active');
        }
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            lightbox.classList.remove('active');
        }
    });

    // ============================
    // Testimonials Slider
    // ============================
    let currentSlide = 0;
    const testimonials = document.querySelectorAll('.testimonial');
    const dots = document.querySelectorAll('.dot');

    function showSlide(index) {
        testimonials.forEach(t => t.classList.remove('active'));
        dots.forEach(d => d.classList.remove('active'));
        testimonials[index].classList.add('active');
        dots[index].classList.add('active');
    }

    dots.forEach((dot, index) => {
        dot.addEventListener('click', function () {
            currentSlide = index;
            showSlide(currentSlide);
        });
    });

    setInterval(function () {
        currentSlide = (currentSlide + 1) % testimonials.length;
        showSlide(currentSlide);
    }, 5000);

    // ============================
    // Back to Top Button
    // ============================
    const backToTopBtn = document.getElementById('backToTop');

    window.addEventListener('scroll', function () {
        if (window.pageYOffset > 300) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });

    backToTopBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ============================
    // Contact Form
    // ============================
    const contactForm = document.getElementById('contactForm');
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        if (currentLang === 'ar') {
            alert('شكراً لتواصلك! سأقوم بالرد عليك في أقرب وقت ممكن.');
        } else {
            alert('Thank you for contacting me! I will reply to you as soon as possible.');
        }
        contactForm.reset();
    });

    // ============================
    // Navbar Scroll Effect
    // ============================
    const navbar = document.querySelector('nav');
    window.addEventListener('scroll', function () {
        const currentScroll = window.pageYOffset;
        if (currentScroll > 100) {
            navbar.style.padding = '0.5rem 5%';
            navbar.style.boxShadow = '0 5px 20px rgba(0,0,0,0.2)';
        } else {
            navbar.style.padding = '1rem 5%';
            navbar.style.boxShadow = 'none';
        }
    });

    // ============================
    // Portfolio Item Transition
    // ============================
    portfolioItems.forEach(item => {
        item.style.transition = 'all 0.3s ease';
    });

    console.log('✅ All JavaScript loaded successfully!');
});

