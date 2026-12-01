// ===== LOGIN / REGISTER TOGGLE =====
const loginBox = document.querySelector('.form-box.login');
const registerBox = document.querySelector('.form-box.register');
const loginLink = document.querySelector('.login-link');
const registerLink = document.querySelector('.register-link');
const closeButtons = document.querySelectorAll('.icon-close');

// Smooth transition helper
function switchForm(showBox, hideBox) {
    hideBox.style.opacity = '0';
    hideBox.style.transform = 'translateY(20px)';
    setTimeout(() => {
        hideBox.style.display = 'none';
        showBox.style.display = 'block';
        showBox.style.opacity = '0';
        showBox.style.transform = 'translateY(20px)';
        requestAnimationFrame(() => {
            showBox.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            showBox.style.opacity = '1';
            showBox.style.transform = 'translateY(0)';
        });
    }, 300);
}

// Toggle to Register
if (registerLink) {
    registerLink.addEventListener('click', (e) => {
        e.preventDefault();
        switchForm(registerBox, loginBox);
    });
}

// Toggle to Login
if (loginLink) {
    loginLink.addEventListener('click', (e) => {
        e.preventDefault();
        switchForm(loginBox, registerBox);
    });
}

// Close buttons
if (closeButtons) {
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            [loginBox, registerBox].forEach(box => {
                if (box) {
                    box.style.opacity = '0';
                    box.style.transform = 'translateY(20px)';
                    setTimeout(() => {
                        box.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

// ===== HAMBURGER MENU =====
const hamburger = document.querySelector('.hamburger');
const navigation = document.querySelector('.navigation');
const navOverlay = document.querySelector('.nav-overlay');

function toggleMenu() {
    hamburger.classList.toggle('active');
    navigation.classList.toggle('active');
    navOverlay.classList.toggle('active');
    document.body.style.overflow = navigation.classList.contains('active') ? 'hidden' : '';
}

if (hamburger) {
    hamburger.addEventListener('click', toggleMenu);
}

if (navOverlay) {
    navOverlay.addEventListener('click', toggleMenu);
}

// Close menu when clicking a nav link
if (navigation) {
    navigation.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (navigation.classList.contains('active')) {
                toggleMenu();
            }
        });
    });
}

// ===== HEADER SCROLL EFFECT =====
window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (header) {
        header.classList.toggle('scrolled', window.scrollY > 40);
    }
});

// ===== SMOOTH ENTRANCE ANIMATIONS =====
document.addEventListener('DOMContentLoaded', () => {
    // Animate value cards with stagger
    const valueCards = document.querySelectorAll('.value-card');
    valueCards.forEach((card, i) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 400 + i * 150);
    });

    // Animate stat items
    const statItems = document.querySelectorAll('.stat-item');
    statItems.forEach((item, i) => {
        item.style.opacity = '0';
        item.style.transform = 'translateY(16px)';
        setTimeout(() => {
            item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            item.style.opacity = '1';
            item.style.transform = 'translateY(0)';
        }, 600 + i * 120);
    });

    // Animate contact items
    const contactItems = document.querySelectorAll('.contact-item');
    contactItems.forEach((item, i) => {
        item.style.opacity = '0';
        setTimeout(() => {
            item.style.transition = 'opacity 0.5s ease';
            item.style.opacity = '1';
        }, 500 + i * 150);
    });
});