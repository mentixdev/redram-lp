// ===== EMAILJS CONFIG =====
// 1. Crie sua conta em https://www.emailjs.com/
// 2. Adicione um serviço de e-mail (Gmail, SMTP, etc.)
// 3. Crie um template com as variáveis: {{nome}}, {{email}}, {{telefone}}, {{empresa}}, {{interesse}}, {{quantidade}}
// 4. Substitua os valores abaixo com suas credenciais
const EMAILJS_PUBLIC_KEY  = 'SUA_PUBLIC_KEY';
const EMAILJS_SERVICE_ID  = 'SUA_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'SEU_TEMPLATE_ID';

emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });

// ===== MOBILE MENU =====
const menuBtn  = document.querySelector('.mobile-menu-btn');
const navMobile = document.querySelector('.nav-mobile');

menuBtn.addEventListener('click', () => {
    const isOpen = navMobile.classList.toggle('active');
    menuBtn.classList.toggle('active');
    menuBtn.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
});

navMobile.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        navMobile.classList.remove('active');
        menuBtn.classList.remove('active');
        menuBtn.setAttribute('aria-label', 'Abrir menu');
    });
});

// ===== PHONE MASK =====
const phoneInput = document.querySelector('input[name="telefone"]');
if (phoneInput) {
    phoneInput.addEventListener('input', (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 11) value = value.slice(0, 11);

        if (value.length > 6) {
            value = `(${value.slice(0, 2)}) ${value.slice(2, 7)}-${value.slice(7)}`;
        } else if (value.length > 2) {
            value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
        } else if (value.length > 0) {
            value = `(${value}`;
        }
        e.target.value = value;
    });
}

// ===== FORM VALIDATION =====
function showError(fieldName, message) {
    const input = document.querySelector(`[name="${fieldName}"]`);
    const errorEl = document.getElementById(`erro-${fieldName}`);
    if (input) input.classList.add('input-error');
    if (errorEl) errorEl.textContent = message;
}

function clearErrors() {
    document.querySelectorAll('.form-error').forEach(el => el.textContent = '');
    document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
}

function validateForm(data) {
    let isValid = true;
    clearErrors();

    if (!data.nome || data.nome.trim().length < 3) {
        showError('nome', 'Por favor, informe seu nome completo.');
        isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email || !emailRegex.test(data.email.trim())) {
        showError('email', 'Por favor, informe um e-mail válido.');
        isValid = false;
    }

    const phoneDigits = (data.telefone || '').replace(/\D/g, '');
    if (phoneDigits.length < 10) {
        showError('telefone', 'Por favor, informe um telefone válido com DDD.');
        isValid = false;
    }

    if (!data.interesse) {
        showError('interesse', 'Por favor, selecione uma categoria.');
        isValid = false;
    }

    if (!data.quantidade) {
        showError('quantidade', 'Por favor, informe a quantidade estimada.');
        isValid = false;
    }

    if (!isValid) {
        const firstError = document.querySelector('.input-error');
        if (firstError) {
            const headerHeight = document.querySelector('.header').offsetHeight;
            const top = firstError.getBoundingClientRect().top + window.scrollY - headerHeight - 16;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    }

    return isValid;
}

// ===== FORM SUBMISSION =====
const heroForm = document.getElementById('heroForm');
if (heroForm) {
    heroForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData(heroForm);
        const data = Object.fromEntries(formData.entries());

        if (!validateForm(data)) return;

        const submitBtn = document.getElementById('submitBtn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;

        const templateParams = {
            nome:       data.nome.trim(),
            email:      data.email.trim(),
            telefone:   data.telefone,
            empresa:    data.empresa.trim() || 'Não informada',
            interesse:  data.interesse,
            quantidade: data.quantidade,
        };

        try {
            await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
        } catch (err) {
            console.error('EmailJS error:', err);
            // Segue para a página de obrigado mesmo se o e-mail falhar
            // para não bloquear o lead — configure um fallback no EmailJS dashboard
        }

        window.location.href = 'obrigado.html';
    });

    // Remove erro ao corrigir o campo
    heroForm.querySelectorAll('input, select').forEach(field => {
        field.addEventListener('input', () => {
            field.classList.remove('input-error');
            const errorEl = document.getElementById(`erro-${field.name}`);
            if (errorEl) errorEl.textContent = '';
        });
        field.addEventListener('change', () => {
            field.classList.remove('input-error');
            const errorEl = document.getElementById(`erro-${field.name}`);
            if (errorEl) errorEl.textContent = '';
        });
    });
}

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (target) {
            e.preventDefault();
            const headerHeight = document.querySelector('.header').offsetHeight;
            const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;
            window.scrollTo({ top: targetPosition, behavior: 'smooth' });
        }
    });
});

// ===== SCROLL ANIMATIONS =====
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.product-card, .diff-card, .step, .testimonial-card, .about-content, .about-image').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

const animStyle = document.createElement('style');
animStyle.textContent = '.animate-in { opacity: 1 !important; transform: translateY(0) !important; }';
document.head.appendChild(animStyle);

// ===== HEADER SHADOW ON SCROLL =====
const header = document.querySelector('.header');
window.addEventListener('scroll', () => {
    header.style.boxShadow = window.scrollY > 10
        ? '0 4px 16px rgba(0,0,0,0.1)'
        : '0 1px 3px rgba(0,0,0,0.08)';
}, { passive: true });
