// JustInTime International — Frontend JS

// ============ NAV SCROLL ============
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
});

// ============ MOBILE MENU ============
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});

// Close mobile menu on link click
mobileMenu.querySelectorAll('.mm-link').forEach(link => {
  link.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// ============ SMOOTH ANCHOR SCROLL ============
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// ============ SCROLL REVEAL ============
const revealEls = document.querySelectorAll('.service-card, .why-card, .step, .contact-layout');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

revealEls.forEach((el, i) => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = `opacity 0.5s ease ${i * 0.07}s, transform 0.5s ease ${i * 0.07}s`;
  observer.observe(el);
});

// ============ CONTACT FORM ============
const form = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const btnText = submitBtn.querySelector('.btn-text');
const btnLoading = submitBtn.querySelector('.btn-loading');
const formSuccess = document.getElementById('formSuccess');
const formError = document.getElementById('formError');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Basic validation
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  if (!name || !email) {
    highlightInvalid(form);
    return;
  }

  // Show loading state
  btnText.hidden = true;
  btnLoading.hidden = false;
  submitBtn.disabled = true;
  formSuccess.classList.remove('visible');
  formError.classList.remove('visible');

  const payload = {
    name,
    company: form.company.value.trim(),
    email,
    phone: form.phone.value.trim(),
    service: form.service.value,
    route: form.route.value.trim(),
    message: form.message.value.trim(),
  };

  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      formSuccess.classList.add('visible');
      form.reset();
    } else {
      formError.classList.add('visible');
    }
  } catch {
    formError.classList.add('visible');
  } finally {
    btnText.hidden = false;
    btnLoading.hidden = true;
    submitBtn.disabled = false;
  }
});

function highlightInvalid(form) {
  ['name', 'email'].forEach(field => {
    const el = form[field];
    if (!el.value.trim()) {
      el.style.borderColor = '#e74c3c';
      el.addEventListener('input', () => el.style.borderColor = '', { once: true });
    }
  });
}
