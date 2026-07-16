document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initScrollEffects();
  initCursorGlow();
  initTypingAnimation();
  initCounters();
  initSkillBars();
  initContactForm();
  initGitHub();
  initRevealAnimations();
});

/* ===== Navigation ===== */
function initNavigation() {
  const header = document.getElementById('header');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav__link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
    updateActiveLink();
  });

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('open');
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navMenu.classList.remove('open');
    });
  });

  function updateActiveLink() {
    const scrollPos = window.scrollY + 100;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }
}

/* ===== Scroll Effects ===== */
function initScrollEffects() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

/* ===== Cursor Glow ===== */
function initCursorGlow() {
  const glow = document.querySelector('.cursor-glow');
  if (!glow || window.matchMedia('(pointer: coarse)').matches) return;

  document.addEventListener('mousemove', (e) => {
    glow.style.left = `${e.clientX}px`;
    glow.style.top = `${e.clientY}px`;
  });
}

/* ===== Typing Animation ===== */
function initTypingAnimation() {
  const el = document.getElementById('typingText');
  if (!el) return;

  const roles = [
    'DevOps Engineer',
    'Cloud Enthusiast',
    'Automation Specialist',
    'CI/CD Practitioner',
    'Infrastructure Builder'
  ];

  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function type() {
    const current = roles[roleIndex];

    if (isDeleting) {
      el.textContent = current.substring(0, charIndex - 1);
      charIndex--;
    } else {
      el.textContent = current.substring(0, charIndex + 1);
      charIndex++;
    }

    let delay = isDeleting ? 40 : 80;

    if (!isDeleting && charIndex === current.length) {
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 500;
    }

    setTimeout(type, delay);
  }

  type();
}

/* ===== Animated Counters ===== */
function initCounters() {
  const counters = document.querySelectorAll('.hero__stat-number');
  let animated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        counters.forEach(counter => animateCounter(counter));
      }
    });
  }, { threshold: 0.5 });

  const heroStats = document.querySelector('.hero__stats');
  if (heroStats) observer.observe(heroStats);
}

function animateCounter(el) {
  const target = parseFloat(el.dataset.count);
  const isDecimal = el.dataset.decimal === 'true';
  const duration = 1500;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = target * eased;

    el.textContent = isDecimal ? current.toFixed(1) : Math.floor(current);

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = isDecimal ? target.toFixed(1) : target;
    }
  }

  requestAnimationFrame(update);
}

/* ===== Skill Bars ===== */
function initSkillBars() {
  const bars = document.querySelectorAll('.skill-bar');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const level = entry.target.dataset.level;
        const fill = entry.target.querySelector('.skill-bar__fill');
        fill.style.width = `${level}%`;
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(bar => observer.observe(bar));
}

/* ===== GitHub Integration ===== */
async function initGitHub() {
  const username = 'Surya4848';
  const reposContainer = document.getElementById('githubReposList');
  const repoCountEl = document.getElementById('githubRepoCount');
  const followersEl = document.getElementById('githubFollowers');

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`),
      fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`)
    ]);

    if (userRes.ok) {
      const user = await userRes.json();
      if (repoCountEl) repoCountEl.textContent = user.public_repos;
      if (followersEl) followersEl.textContent = user.followers;
    }

    if (reposRes.ok) {
      const repos = await reposRes.json();
      renderRepos(repos, reposContainer);
    } else {
      showGitHubFallback(reposContainer);
    }
  } catch {
    showGitHubFallback(reposContainer);
  }
}

function renderRepos(repos, container) {
  if (!container || !repos.length) {
    showGitHubFallback(container);
    return;
  }

  container.innerHTML = repos.map(repo => `
    <article class="repo-card">
      <h4><a href="${repo.html_url}" target="_blank" rel="noopener noreferrer">${repo.name}</a></h4>
      <p>${repo.description || 'No description available.'}</p>
      <div class="repo-card__meta">
        ${repo.language ? `<span><span class="repo-card__lang"></span> ${repo.language}</span>` : ''}
        <span>★ ${repo.stargazers_count}</span>
        <span>⑂ ${repo.forks_count}</span>
      </div>
    </article>
  `).join('');
}

function showGitHubFallback(container) {
  if (!container) return;
  container.innerHTML = `
    <div class="github__loading">
      Visit <a href="https://github.com/Surya4848" target="_blank" rel="noopener noreferrer" style="color: var(--accent-light)">github.com/Surya4848</a> to see my repositories.
    </div>
  `;
}

/* ===== Contact Form ===== */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const subject = form.subject.value.trim();
    const message = form.message.value.trim();

    if (!name || !email || !subject || !message) {
      showStatus('Please fill in all fields.', 'error');
      return;
    }

    if (!isValidEmail(email)) {
      showStatus('Please enter a valid email address.', 'error');
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.querySelector('span').textContent;
    btn.querySelector('span').textContent = 'Sending...';
    btn.disabled = true;

    setTimeout(() => {
      showStatus('Message sent successfully! I\'ll get back to you soon.', 'success');
      form.reset();
      btn.querySelector('span').textContent = originalText;
      btn.disabled = false;
    }, 1500);
  });

  function showStatus(msg, type) {
    status.textContent = msg;
    status.className = `form__status ${type}`;
    setTimeout(() => {
      status.textContent = '';
      status.className = 'form__status';
    }, 5000);
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}

/* ===== Reveal on Scroll ===== */
function initRevealAnimations() {
  const elements = document.querySelectorAll(
    '.section__header, .about__grid > *, .skill-category, .project-card, .timeline__item, .cert-card, .github__profile, .repo-card, .contact__grid > *'
  );

  elements.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, i * 60);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
}
