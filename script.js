// Mobile Menu Toggle
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

hamburger.addEventListener('click', () => {
    navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
});

// Close menu when a link is clicked
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        // Only hide the nav links when on mobile (where hamburger menu is used)
        if (window.innerWidth <= 768) {
            navLinks.style.display = 'none';
        }
    });
});

// When resizing from mobile -> desktop, clear inline display so CSS controls it again
window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && navLinks) {
        navLinks.style.display = '';
    }
    // keep scroll offset updated as well
    if (typeof updateScrollOffset === 'function') updateScrollOffset();
});

// Contact Form Submission
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const message = document.getElementById('message').value.trim();

        if (!name || !email || !message) {
            alert('Please fill in all fields');
            return;
        }

        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';

        try {
            // POST to Node/Express backend at /api/contact
            const resp = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ name, email, message }),
                credentials: 'same-origin'
            });

            if (resp.ok) {
                const result = await resp.json().catch(() => ({ success: false, message: 'Invalid JSON response' }));
                if (result.success) {
                    alert('Message sent successfully! I will get back to you soon.');
                    contactForm.reset();
                } else {
                    alert('Server error: ' + (result.message || 'Failed to send message. Try again later.'));
                }
            } else {
                // non-2xx
                await resp.text().catch(() => null);
                alert('Server returned an error. Please try again later.');
            }

        } catch (error) {
            // Network/CORS/other error
            alert('Error sending message: ' + error.message + '\nPlease try again later.');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });
}

// Smooth scroll enhancement (account for sticky navbar)
// Keep a CSS variable in sync with the navbar height so CSS scroll-margin/padding works
function updateScrollOffset() {
    const navbarEl = document.querySelector('.navbar');
    const navH = navbarEl ? navbarEl.offsetHeight : 0;
    // add a small extra gap
    document.documentElement.style.setProperty('--scroll-offset', `${navH + 10}px`);
}

updateScrollOffset();
window.addEventListener('resize', updateScrollOffset);

// Reveal all project cards immediately with staggered animation (keeps animation but shows them right away)
function revealProjectsImmediate() {
    const projectCards = document.querySelectorAll('.projects-grid .project-card');
    projectCards.forEach((card, i) => {
        // reset any existing animation to retrigger
        card.style.opacity = '0';
        card.style.animation = 'none';
        card.style.animationDelay = `${i * 0.08}s`;
        // force reflow
        void card.offsetWidth;
        card.style.animation = 'fadeInUp 0.6s ease-out forwards';
        card.style.opacity = '1';
    });
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();

        const navbar = document.querySelector('.navbar');
        const navHeight = navbar ? navbar.offsetHeight : 0;
        const offset = navHeight + 15; // 15px extra gap below navbar

        // Calculate scroll position for all anchors uniformly
        if (href === '#home') {
            // Scroll to near the top but below navbar
            window.scrollTo({ top: Math.max(0, offset - 5), behavior: 'smooth' });
        } else {
            // For other sections, calculate position and account for navbar
            const targetTop = target.getBoundingClientRect().top + window.pageYOffset;
            const scrollPosition = Math.max(0, targetTop - offset);
            window.scrollTo({ top: scrollPosition, behavior: 'smooth' });
        }

        // If user clicked Projects, reveal all project cards immediately (but keep animation)
        if (href === '#projects') {
            revealProjectsImmediate();
        }

        // Update URL hash without adding a history entry
        try {
            if (href === '#home') {
                history.replaceState(null, '', window.location.pathname + window.location.search);
            } else {
                history.replaceState(null, '', href);
            }
        } catch (err) { /* ignore */ }

        // Close mobile menu if open
        if (navLinks && window.getComputedStyle(navLinks).display === 'flex' && window.innerWidth <= 768) {
            navLinks.style.display = 'none';
        }
    });
});

// If page loaded with a hash (e.g. user opened index.html#projects), adjust scroll to account for sticky navbar
window.addEventListener('load', () => {
    // Prevent default fragment jump
    window.scrollTo(0, 0);

    // Prefer sessionStorage 'lastAnchor' (set when user clicked a nav link) to control where to scroll on refresh
    let anchor = null;
    try { anchor = sessionStorage.getItem('lastAnchor'); } catch (err) { anchor = null; }

    // If we have a stored anchor, use it; otherwise fall back to location.hash
    const hashToUse = anchor || (window.location.hash ? window.location.hash : null);
    if (hashToUse) {
        setTimeout(() => {
            const target = document.querySelector(hashToUse);
            const navbar = document.querySelector('.navbar');
            const navHeight = navbar ? navbar.offsetHeight : 0;
            const offset = navHeight + 15; // 15px extra gap below navbar
            
            if (hashToUse === '#home') {
                window.scrollTo({ top: Math.max(0, offset - 5), behavior: 'auto' });
            } else if (target) {
                const targetTop = target.getBoundingClientRect().top + window.pageYOffset;
                const scrollPosition = Math.max(0, targetTop - offset);
                window.scrollTo({ top: scrollPosition, behavior: 'auto' });
                // If user landed on #projects via a hash, reveal all project cards immediately
                if (hashToUse === '#projects') {
                    revealProjectsImmediate();
                }
            }
            // clear stored anchor so subsequent reloads behave normally
            try { sessionStorage.removeItem('lastAnchor'); } catch (err) { }
        }, 50);
    }
});

// Add scroll animations using Intersection Observer
const observerOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            // Add fade-in animation
            entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
            entry.target.style.opacity = '1';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe all animatable elements
document.querySelectorAll('.skill-card, .project-card, .stat, .about-text, .about-list, .contact-info, .contact-form').forEach((el, index) => {
    el.style.opacity = '0';
    el.style.animationDelay = `${index * 0.1}s`;
    observer.observe(el);
});

// Active Navigation Link
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section');
    const scrollPosition = window.scrollY + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            document.querySelectorAll('.nav-links a').forEach(link => {
                link.classList.remove('active');
            });
            
            const activeLink = document.querySelector(`.nav-links a[href="#${section.id}"]`);
            if (activeLink) {
                activeLink.classList.add('active');
            }
        }
    });
});

// Typing Animation for Hero Section
const heroHeading = document.querySelector('.hero h1');
const originalText = heroHeading.textContent;
heroHeading.textContent = '';

let index = 0;
function typeText() {
    if (index < originalText.length) {
        heroHeading.textContent += originalText.charAt(index);
        index++;
        setTimeout(typeText, 50);
    }
}

// Start typing animation when page loads
window.addEventListener('load', () => {
    setTimeout(typeText, 500);
});

// Navbar sticky effect enhancement
const navbar = document.querySelector('.navbar');
let lastScrollTop = 0;

window.addEventListener('scroll', () => {
    let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    if (scrollTop > 100) {
        navbar.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.15)';
    } else {
        navbar.style.boxShadow = 'var(--shadow)';
    }
    
    lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
});

// Counter animation for stats
const stats = document.querySelectorAll('.stat h3');
const statsSection = document.querySelector('.about');
let hasAnimated = false;

window.addEventListener('scroll', () => {
    if (!hasAnimated && statsSection) {
        const statsRect = statsSection.getBoundingClientRect();
        if (statsRect.top < window.innerHeight) {
            animateCounters();
            hasAnimated = true;
        }
    }
});

function animateCounters() {
    stats.forEach(stat => {
        const finalNumber = parseInt(stat.textContent);
        let currentNumber = 0;
        const increment = finalNumber / 50;
        
        const counter = setInterval(() => {
            currentNumber += increment;
            if (currentNumber >= finalNumber) {
                stat.textContent = finalNumber + '+';
                clearInterval(counter);
            } else {
                stat.textContent = Math.floor(currentNumber) + '+';
            }
        }, 30);
    });
}

console.log('Portfolio website loaded successfully!');
