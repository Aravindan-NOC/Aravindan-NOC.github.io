// Theme toggle (Executive Navy + Light vs Full Dark)
const rootEl = document.documentElement;
const themeToggle = document.getElementById('themeToggle');

const applyTheme = (theme) => {
    rootEl.setAttribute('data-theme', theme);
    if (themeToggle) {
        themeToggle.textContent = theme === 'dark' ? 'Executive Light' : 'Full Dark';
    }
};

const savedTheme = localStorage.getItem('portfolio_theme_v4');
if (savedTheme === 'executive' || savedTheme === 'dark') {
    applyTheme(savedTheme);
} else {
    applyTheme('dark');
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const next = rootEl.getAttribute('data-theme') === 'dark' ? 'executive' : 'dark';
        applyTheme(next);
        localStorage.setItem('portfolio_theme_v4', next);
    });
}

// Mobile navigation toggle
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.querySelector('.nav-links');

if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            menuToggle.setAttribute('aria-expanded', 'false');
        });
    });
}

// Interactive topology diagram node inspector
const topoNodes = document.querySelectorAll('.topo-node');
const topoInspector = document.getElementById('topoInspector');

const selectTopoNode = (node) => {
    if (!topoInspector || !node) return;
    topoNodes.forEach((n) => n.classList.toggle('active', n === node));
    const info = node.dataset.info;
    if (info) {
        topoInspector.textContent = info;
    }
};

topoNodes.forEach((node) => {
    node.addEventListener('click', () => selectTopoNode(node));
    node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectTopoNode(node);
        }
    });
});

// Technical capability domain filter
const filterBtns = document.querySelectorAll('.filter-btn');
const capCards = document.querySelectorAll('.cap-card');

filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.toggle('active', b === btn));

        capCards.forEach((card) => {
            const categories = (card.dataset.category || '').split(' ');
            const show = filter === 'all' || categories.includes(filter);
            card.classList.toggle('hidden', !show);
        });
    });
});

// One-click copy for phone and email
document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
        const text = btn.dataset.copy;
        if (!text) return;
        try {
            await navigator.clipboard.writeText(text);
            const original = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => {
                btn.textContent = original;
            }, 1500);
        } catch {
            btn.textContent = 'Error';
        }
    });
});

// Scroll-spy active nav & Back-to-Top visibility
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
const backToTop = document.getElementById('backToTop');
const trackedSections = Array.from(navAnchors)
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

const onScroll = () => {
    const scrollPos = window.scrollY + 130;
    let activeId = '';

    trackedSections.forEach((sec) => {
        if (sec.offsetTop <= scrollPos) {
            activeId = sec.id;
        }
    });

    navAnchors.forEach((a) => {
        a.classList.toggle('active', a.getAttribute('href') === `#${activeId}`);
    });

    if (backToTop) {
        backToTop.classList.toggle('visible', window.scrollY > 420);
    }

    const scrollProgress = document.getElementById('scrollProgress');
    if (scrollProgress) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
        scrollProgress.style.width = `${pct}%`;
    }
};

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (backToTop) {
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// Cinematic Scroll Reveal
const revealTargets = document.querySelectorAll('.metrics-card, .cap-card, .step-card, .exp-card, .case-card, .cred-card, .contact-panel');
if ('IntersectionObserver' in window) {
    revealTargets.forEach((el) => el.classList.add('reveal'));
    const revealObs = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    revealTargets.forEach((el) => revealObs.observe(el));
}

// Interactive Hero Network Mesh Canvas
const netCanvas = document.getElementById('netCanvas');
if (netCanvas) {
    const ctx = netCanvas.getContext('2d');
    const heroEl = netCanvas.parentElement;
    let width = 0;
    let height = 0;
    let nodes = [];
    const mouse = { x: null, y: null };

    const resize = () => {
        width = netCanvas.width = heroEl.offsetWidth;
        height = netCanvas.height = heroEl.offsetHeight;
        const count = Math.min(52, Math.max(24, Math.floor((width * height) / 18000)));
        nodes = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.45,
            vy: (Math.random() - 0.5) * 0.45,
            r: Math.random() * 1.8 + 1.2
        }));
    };

    heroEl.addEventListener('mousemove', (e) => {
        const rect = heroEl.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    heroEl.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    const draw = () => {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            a.x += a.vx;
            a.y += a.vy;
            if (a.x < 0 || a.x > width) a.vx *= -1;
            if (a.y < 0 || a.y > height) a.vy *= -1;

            ctx.beginPath();
            ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
            ctx.fill();

            for (let j = i + 1; j < nodes.length; j++) {
                const b = nodes[j];
                const dx = a.x - b.x;
                const dy = a.y - b.y;
                const dist = Math.hypot(dx, dy);
                if (dist < 135) {
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 135) * 0.22})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }

            if (mouse.x !== null) {
                const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
                if (md < 160) {
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - md / 160) * 0.35})`;
                    ctx.lineWidth = 1.1;
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize);
    resize();
    draw();
}

// Mouse-tracking Spotlight Glow on Cards
document.querySelectorAll('.cap-card, .step-card, .exp-card, .case-card, .cred-card, .c-tile, .terminal-window').forEach((card) => {
    card.classList.add('spotlight-card');
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
});

// Interactive NOC / SOC CLI Terminal
const termOutput = document.getElementById('terminalOutput');
const termForm = document.getElementById('terminalForm');
const termInput = document.getElementById('terminalInput');

const termCommands = {
    help: 'Available commands: <span class="term-hl">whoami</span>, <span class="term-hl">show ip route</span>, <span class="term-hl">certs</span>, <span class="term-hl">contact</span>, <span class="term-hl">clear</span>',
    whoami: 'V Aravindan | B.E. CSE (Cyber Security) 2024–2028 | CGPA: 8.14/10\nRoles: Junior Network Engineer (L1 NOC) & Junior Network Security Engineer (L1 SOC)\nInternships: Infogro Technology (CCNA Intern) & DLK Software Solutions',
    'show ip route': 'O    10.10.20.0/24 [110/2] via 192.168.1.2, 00:14:22, GigabitEthernet0/0 (HQ-CORE)\nC    192.168.1.0/30 is directly connected, GigabitEthernet0/0\nS*   0.0.0.0/0 [1/0] via 203.0.113.1 (IPsec-VPN-Tunnel-AES256-SHA)',
    certs: '• Fortinet: FCF & FCA (Certified Associate)\n• Huawei: HCIA - Networking Fundamentals\n• Cisco NetAcad: Networking Basics & Cyber Security\n• Cisco CCNA (200-301): In Progress (Target: 2027)',
    contact: 'Phone: +91 8015856792 | Email: aravindanv27@gmail.com\nGitHub: github.com/Aravindan-NOC | Location: Chennai (Open to Relocation)'
};

const runTerminalCmd = (raw) => {
    if (!termOutput) return;
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') {
        termOutput.innerHTML = '';
        return;
    }
    const line = document.createElement('div');
    line.className = 'term-line';
    line.innerHTML = `<span class="term-prompt">aravindan@noc:~$</span> ${raw.replace(/</g, '&lt;')}`;
    termOutput.appendChild(line);

    const out = document.createElement('div');
    out.className = 'term-out';
    out.innerHTML = termCommands[cmd] || `Command not found: ${raw.replace(/</g, '&lt;')}. Type <span class="term-hl">help</span>.`;
    termOutput.appendChild(out);
    termOutput.scrollTop = termOutput.scrollHeight;
};

document.querySelectorAll('.term-chip').forEach((chip) => {
    chip.addEventListener('click', () => runTerminalCmd(chip.dataset.cmd || ''));
});

if (termForm && termInput) {
    termForm.addEventListener('submit', (e) => {
        e.preventDefault();
        runTerminalCmd(termInput.value);
        termInput.value = '';
    });
}

// In-Page Resume Preview Modal
const resumeModal = document.getElementById('resumeModal');
const resumeModalFrame = document.getElementById('resumeModalFrame');
const resumeModalTitle = document.getElementById('resumeModalTitle');
const resumeModalDownload = document.getElementById('resumeModalDownload');
const resumeModalClose = document.getElementById('resumeModalClose');
const resumeModalBackdrop = document.getElementById('resumeModalBackdrop');

const closeResumeModal = () => {
    if (!resumeModal) return;
    resumeModal.classList.remove('open');
    resumeModal.setAttribute('aria-hidden', 'true');
    if (resumeModalFrame) resumeModalFrame.src = 'about:blank';
};

document.querySelectorAll('.resume-preview-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        const pdf = btn.dataset.pdf;
        const title = btn.dataset.title || 'Resume Preview';
        if (!resumeModal || !pdf) return;
        if (resumeModalTitle) resumeModalTitle.textContent = title;
        if (resumeModalDownload) resumeModalDownload.href = pdf;
        if (resumeModalFrame) resumeModalFrame.src = pdf;
        resumeModal.classList.add('open');
        resumeModal.setAttribute('aria-hidden', 'false');
    });
});

if (resumeModalClose) resumeModalClose.addEventListener('click', closeResumeModal);
if (resumeModalBackdrop) resumeModalBackdrop.addEventListener('click', closeResumeModal);
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeResumeModal();
});
