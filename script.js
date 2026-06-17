/**
 * Barão & Barbearia - Premium Interactive Experience
 * Sophisticated JavaScript for Distinguished Men
 */

(function() {
    'use strict';

    // ============================================
    // Configuration
    // ============================================
    const CONFIG = {
        scrollThreshold: 50,
        animationDelay: 100,
        observerThreshold: 0.1,
        observerRootMargin: '0px 0px -50px 0px',
        counterDuration: 2000,
        preloaderDelay: 800
    };

    // ============================================
    // DOM Elements Cache
    // ============================================
    const DOM = {
        preloader: document.getElementById('preloader'),
        navbar: document.getElementById('navbar'),
        navToggle: document.getElementById('navToggle'),
        navMenu: document.getElementById('navMenu'),
        navLinks: document.querySelectorAll('.nav-link'),
        backToTop: document.getElementById('backToTop'),
        sections: document.querySelectorAll('section[id]'),
        animatedElements: document.querySelectorAll('[data-aos]'),
        counters: document.querySelectorAll('[data-count]')
    };

    // ============================================
    // Utility Functions
    // ============================================
    const utils = {
        // Throttle function for performance
        throttle(func, limit) {
            let inThrottle;
            return function(...args) {
                if (!inThrottle) {
                    func.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        },

        // Debounce function
        debounce(func, wait) {
            let timeout;
            return function(...args) {
                clearTimeout(timeout);
                timeout = setTimeout(() => func.apply(this, args), wait);
            };
        },

        // Smooth scroll to element
        scrollTo(target, offset = 80) {
            const element = typeof target === 'string' ? document.querySelector(target) : target;
            if (!element) return;

            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.scrollY - offset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        },

        // Check if element is in viewport
        isInViewport(element, threshold = 0) {
            const rect = element.getBoundingClientRect();
            return (
                rect.top <= (window.innerHeight - threshold) &&
                rect.bottom >= threshold
            );
        },

        // Animate counter
        animateCounter(element, target, duration) {
            const start = 0;
            const startTime = performance.now();

            function update(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // Easing function (ease-out-quart)
                const easeProgress = 1 - Math.pow(1 - progress, 4);
                const current = Math.floor(start + (target - start) * easeProgress);

                element.textContent = current;

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    element.textContent = target;
                }
            }

            requestAnimationFrame(update);
        }
    };

    // ============================================
    // Preloader Module
    // ============================================
    const preloader = {
        init() {
            if (!DOM.preloader) return;

            // Hide preloader after content loads
            window.addEventListener('load', () => {
                setTimeout(() => {
                    DOM.preloader.classList.add('hidden');
                    document.body.classList.remove('no-scroll');

                    // Trigger initial animations
                    setTimeout(() => {
                        this.triggerEntryAnimations();
                    }, 100);
                }, CONFIG.preloaderDelay);
            });

            // Prevent scroll during preload
            document.body.classList.add('no-scroll');
        },

        triggerEntryAnimations() {
            // Trigger hero animations
            const heroElements = document.querySelectorAll('.hero [data-aos]');
            heroElements.forEach((el, index) => {
                setTimeout(() => {
                    el.classList.add('aos-animate');
                }, index * 150);
            });
        }
    };

    // ============================================
    // Navigation Module
    // ============================================
    const navigation = {
        init() {
            this.handleScroll();
            this.bindEvents();
        },

        handleScroll() {
            const scrollHandler = utils.throttle(() => {
                const scrollY = window.scrollY;

                // Navbar background
                if (scrollY > CONFIG.scrollThreshold) {
                    DOM.navbar?.classList.add('scrolled');
                } else {
                    DOM.navbar?.classList.remove('scrolled');
                }

                // Back to top button
                if (scrollY > 500) {
                    DOM.backToTop?.classList.add('visible');
                } else {
                    DOM.backToTop?.classList.remove('visible');
                }

                // Active nav link
                this.updateActiveNav();
            }, 100);

            window.addEventListener('scroll', scrollHandler);
            scrollHandler(); // Initial call
        },

        updateActiveNav() {
            let current = '';

            DOM.sections.forEach(section => {
                const sectionTop = section.offsetTop - 150;
                if (window.scrollY >= sectionTop) {
                    current = section.getAttribute('id');
                }
            });

            DOM.navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${current}`) {
                    link.classList.add('active');
                }
            });
        },

        bindEvents() {
            // Mobile menu toggle
            DOM.navToggle?.addEventListener('click', () => this.toggleMobileMenu());

            // Close menu on link click
            DOM.navLinks.forEach(link => {
                link.addEventListener('click', (e) => {
                    this.closeMobileMenu();

                    // Smooth scroll
                    const href = link.getAttribute('href');
                    if (href?.startsWith('#')) {
                        e.preventDefault();
                        utils.scrollTo(href);
                    }
                });
            });

            // Close menu on escape
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    this.closeMobileMenu();
                }
            });

            // Back to top
            DOM.backToTop?.addEventListener('click', () => {
                utils.scrollTo('#home', 0);
            });

            // Smooth scroll for all anchor links
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', (e) => {
                    const href = anchor.getAttribute('href');
                    if (href === '#') return;

                    e.preventDefault();
                    utils.scrollTo(href);
                });
            });
        },

        toggleMobileMenu() {
            DOM.navToggle?.classList.toggle('active');
            DOM.navMenu?.classList.toggle('active');
            DOM.navToggle?.setAttribute('aria-expanded',
                DOM.navMenu?.classList.contains('active') ? 'true' : 'false'
            );
            document.body.classList.toggle('no-scroll', DOM.navMenu?.classList.contains('active'));
        },

        closeMobileMenu() {
            DOM.navToggle?.classList.remove('active');
            DOM.navMenu?.classList.remove('active');
            DOM.navToggle?.setAttribute('aria-expanded', 'false');
            document.body.classList.remove('no-scroll');
        }
    };

    // ============================================
    // Scroll Animations Module
    // ============================================
    const scrollAnimations = {
        init() {
            if (!DOM.animatedElements.length) return;

            const observerOptions = {
                root: null,
                rootMargin: CONFIG.observerRootMargin,
                threshold: CONFIG.observerThreshold
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const delay = parseInt(entry.target.dataset.aosDelay) || 0;

                        setTimeout(() => {
                            entry.target.classList.add('aos-animate');
                        }, delay);

                        observer.unobserve(entry.target);
                    }
                });
            }, observerOptions);

            DOM.animatedElements.forEach(el => observer.observe(el));
        }
    };

    // ============================================
    // Counter Animation Module
    // ============================================
    const counterAnimation = {
        init() {
            if (!DOM.counters.length) return;

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const target = parseInt(entry.target.dataset.count);
                        utils.animateCounter(entry.target, target, CONFIG.counterDuration);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });

            DOM.counters.forEach(counter => observer.observe(counter));
        }
    };

    // ============================================
    // Parallax Effects Module
    // ============================================
    const parallax = {
        init() {
            const heroContent = document.querySelector('.hero-content');
            if (!heroContent) return;

            const parallaxHandler = utils.throttle(() => {
                const scrolled = window.scrollY;
                const heroHeight = window.innerHeight;

                if (scrolled < heroHeight) {
                    const rate = scrolled * 0.4;
                    const opacity = 1 - (scrolled / (heroHeight * 0.7));

                    heroContent.style.transform = `translateY(${rate}px)`;
                    heroContent.style.opacity = Math.max(0, opacity);
                }
            }, 16);

            window.addEventListener('scroll', parallaxHandler);
        }
    };

    // ============================================
    // Hover Effects Module
    // ============================================
    const hoverEffects = {
        init() {
            this.serviceCards();
            this.teamCards();
        },

        serviceCards() {
            const cards = document.querySelectorAll('.service-card');

            cards.forEach(card => {
                card.addEventListener('mouseenter', function() {
                    // Add subtle glow effect
                    this.style.setProperty('--glow-opacity', '1');
                });

                card.addEventListener('mouseleave', function() {
                    this.style.setProperty('--glow-opacity', '0');
                });
            });
        },

        teamCards() {
            const cards = document.querySelectorAll('.team-card');

            cards.forEach(card => {
                const image = card.querySelector('.team-image img');

                if (image) {
                    card.addEventListener('mouseenter', () => {
                        image.style.transform = 'scale(1.05)';
                    });

                    card.addEventListener('mouseleave', () => {
                        image.style.transform = 'scale(1)';
                    });
                }
            });
        }
    };

    // ============================================
    // Form Enhancement Module (for future use)
    // ============================================
    const formEnhancement = {
        init() {
            // Placeholder for future form functionality
            // WhatsApp pre-filled message enhancement
            const whatsappLinks = document.querySelectorAll('a[href*="wa.me"]');

            whatsappLinks.forEach(link => {
                link.addEventListener('click', function() {
                    // Track WhatsApp clicks (analytics placeholder)
                    console.log('WhatsApp contact initiated');
                });
            });
        }
    };

    // ============================================
    // Accessibility Enhancements
    // ============================================
    const accessibility = {
        init() {
            // Focus trap for mobile menu
            this.setupFocusTrap();

            // Keyboard navigation
            this.setupKeyboardNav();

            // Reduce motion preference
            this.checkReducedMotion();
        },

        setupFocusTrap() {
            const navMenu = DOM.navMenu;
            if (!navMenu) return;

            const focusableElements = navMenu.querySelectorAll(
                'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
            );

            if (focusableElements.length === 0) return;

            const firstFocusable = focusableElements[0];
            const lastFocusable = focusableElements[focusableElements.length - 1];

            navMenu.addEventListener('keydown', (e) => {
                if (e.key !== 'Tab' || !navMenu.classList.contains('active')) return;

                if (e.shiftKey) {
                    if (document.activeElement === firstFocusable) {
                        e.preventDefault();
                        lastFocusable.focus();
                    }
                } else {
                    if (document.activeElement === lastFocusable) {
                        e.preventDefault();
                        firstFocusable.focus();
                    }
                }
            });
        },

        setupKeyboardNav() {
            // Enter key activation for interactive elements
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && e.target.classList.contains('service-card')) {
                    e.target.click();
                }
            });
        },

        checkReducedMotion() {
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            if (prefersReducedMotion) {
                document.documentElement.style.setProperty('--transition-normal', '0.01ms');
                document.documentElement.style.setProperty('--transition-slow', '0.01ms');
            }
        }
    };

    // ============================================
    // Image Lazy Loading Enhancement
    // ============================================
    const lazyLoading = {
        init() {
            const images = document.querySelectorAll('img[loading="lazy"]');

            images.forEach(img => {
                img.addEventListener('load', function() {
                    this.classList.add('loaded');
                });
            });

            // Native lazy loading support check
            if ('loading' in HTMLImageElement.prototype) {
                document.querySelectorAll('img:not([loading])').forEach(img => {
                    if (!img.complete) {
                        img.loading = 'lazy';
                    }
                });
            }
        }
    };

    // ============================================
    // Performance Monitoring (Development)
    // ============================================
    const performance = {
        init() {
            // Log performance metrics in development
            if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                window.addEventListener('load', () => {
                    setTimeout(() => {
                        const perfData = window.performance.timing;
                        const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
                        console.log(`Page load time: ${pageLoadTime}ms`);
                    }, 0);
                });
            }
        }
    };

    // ============================================
    // Console Easter Egg
    // ============================================
    const easterEgg = {
        init() {
            console.log(
                '%c BARÃO & BARBEARIA ',
                'background: linear-gradient(135deg, #c9a227, #a68520); color: #0a0a0a; font-size: 24px; font-weight: bold; padding: 16px 32px; font-family: Georgia, serif;'
            );
            console.log(
                '%c A Arte da Barbearia Clássica ',
                'color: #888; font-size: 14px; padding: 8px 0; font-style: italic;'
            );
            console.log(
                '%c Tradição & Estilo desde 2002 ',
                'color: #c9a227; font-size: 12px; padding: 4px 0;'
            );
        }
    };

    // ============================================
    // Initialize All Modules
    // ============================================
    function init() {
        preloader.init();
        navigation.init();
        scrollAnimations.init();
        counterAnimation.init();
        parallax.init();
        hoverEffects.init();
        formEnhancement.init();
        accessibility.init();
        lazyLoading.init();
        performance.init();
        easterEgg.init();
    }

    // Run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
