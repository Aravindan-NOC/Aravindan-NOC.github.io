// Theme toggle (Cyber Command Dark vs Executive Light)
const rootEl = document.documentElement;
const themeToggle = document.getElementById('themeToggle');

const applyTheme = (theme) => {
    rootEl.setAttribute('data-theme', theme);
    if (themeToggle) {
        themeToggle.textContent = theme === 'dark' ? 'Light Mode' : 'Cyber Dark';
    }
};

const savedTheme = localStorage.getItem('portfolio_theme_v5');
applyTheme(savedTheme === 'executive' ? 'executive' : 'dark');

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const next = rootEl.getAttribute('data-theme') === 'dark' ? 'executive' : 'dark';
        applyTheme(next);
        localStorage.setItem('portfolio_theme_v5', next);
    });
}

// Mobile nav
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.querySelector('.nav-links');
if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
    navLinks.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
            navLinks.classList.remove('open');
            menuToggle.setAttribute('aria-expanded', 'false');
        });
    });
}

// Global Packet & VPN Telemetry Map Canvas (amber/orange glowing world nodes + live arcs)
const globeCanvas = document.getElementById('globeMapCanvas');
if (globeCanvas) {
    const gctx = globeCanvas.getContext('2d');
    const hubs = [
        { name: 'CHENNAI HQ', x: 0.71, y: 0.54, primary: true },
        { name: 'SINGAPORE', x: 0.79, y: 0.62 },
        { name: 'TOKYO', x: 0.86, y: 0.36 },
        { name: 'DUBAI', x: 0.62, y: 0.45 },
        { name: 'FRANKFURT', x: 0.51, y: 0.28 },
        { name: 'LONDON', x: 0.47, y: 0.25 },
        { name: 'US-EAST', x: 0.25, y: 0.34 },
        { name: 'US-WEST', x: 0.14, y: 0.36 },
        { name: 'SYDNEY', x: 0.87, y: 0.79 },
        { name: 'SAO PAULO', x: 0.32, y: 0.74 }
    ];
    const routes = [
        [0, 1], [0, 3], [0, 4], [1, 2], [1, 8], [3, 4], [4, 5], [5, 6], [6, 7], [6, 9], [0, 2]
    ];
    let landDots = [];
    // Approximate stylized continent clusters (normalized 0..1)
    const clusters = [
        [0.08, 0.26, 0.14, 0.11], [0.18, 0.37, 0.09, 0.12], // N. America
        [0.27, 0.62, 0.08, 0.17], // S. America
        [0.46, 0.27, 0.11, 0.08], // Europe
        [0.48, 0.50, 0.10, 0.18], // Africa
        [0.62, 0.34, 0.18, 0.16], // Asia
        [0.71, 0.52, 0.06, 0.10], // India
        [0.83, 0.75, 0.09, 0.09]  // Australia
    ];
    for (const [cx, cy, rx, ry] of clusters) {
        for (let i = 0; i < 42; i++) {
            const angle = Math.random() * Math.PI * 2;
            const r = Math.sqrt(Math.random());
            landDots.push({
                x: cx + Math.cos(angle) * rx * r,
                y: cy + Math.sin(angle) * ry * r,
                s: Math.random() * 1.6 + 0.9,
                a: Math.random() * 0.45 + 0.28
            });
        }
    }

    let gw = 0;
    let gh = 0;
    let tick = 0;
    const resizeGlobe = () => {
        gw = globeCanvas.width = globeCanvas.offsetWidth;
        gh = globeCanvas.height = globeCanvas.offsetHeight;
    };
    window.addEventListener('resize', resizeGlobe);
    resizeGlobe();

    const drawGlobe = () => {
        tick += 0.012;
        gctx.clearRect(0, 0, gw, gh);

        // Subtle grid
        gctx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
        gctx.lineWidth = 1;
        for (let gx = 0; gx < gw; gx += 36) {
            gctx.beginPath(); gctx.moveTo(gx, 0); gctx.lineTo(gx, gh); gctx.stroke();
        }
        for (let gy = 0; gy < gh; gy += 36) {
            gctx.beginPath(); gctx.moveTo(0, gy); gctx.lineTo(gw, gy); gctx.stroke();
        }

        // Refined slate-blue continent dots
        for (const d of landDots) {
            gctx.beginPath();
            gctx.arc(d.x * gw, d.y * gh, d.s, 0, Math.PI * 2);
            gctx.fillStyle = `rgba(96, 165, 250, ${d.a * 0.72})`;
            gctx.fill();
        }

        // Animated arcs & moving packets (enterprise blue + emerald)
        routes.forEach(([i, j], idx) => {
            const a = hubs[i];
            const b = hubs[j];
            const ax = a.x * gw, ay = a.y * gh;
            const bx = b.x * gw, by = b.y * gh;
            const mx = (ax + bx) / 2;
            const my = (ay + by) / 2 - Math.hypot(bx - ax, by - ay) * 0.18;

            gctx.beginPath();
            gctx.moveTo(ax, ay);
            gctx.quadraticCurveTo(mx, my, bx, by);
            gctx.strokeStyle = idx % 2 === 0 ? 'rgba(96, 165, 250, 0.42)' : 'rgba(52, 211, 153, 0.35)';
            gctx.lineWidth = 1.15;
            gctx.stroke();

            // Moving packet dot along quadratic curve
            const t = (tick * (0.55 + (idx % 3) * 0.18) + idx * 0.21) % 1;
            const inv = 1 - t;
            const px = inv * inv * ax + 2 * inv * t * mx + t * t * bx;
            const py = inv * inv * ay + 2 * inv * t * my + t * t * by;
            gctx.beginPath();
            gctx.arc(px, py, 2.6, 0, Math.PI * 2);
            gctx.fillStyle = idx % 2 === 0 ? '#93c5fd' : '#6ee7b7';
            gctx.fill();
        });

        // Hub nodes
        hubs.forEach((h) => {
            const hx = h.x * gw, hy = h.y * gh;
            if (h.primary) {
                const r = 7 + Math.sin(tick * 5) * 3;
                gctx.beginPath();
                gctx.arc(hx, hy, r, 0, Math.PI * 2);
                gctx.strokeStyle = 'rgba(52, 211, 153, 0.72)';
                gctx.lineWidth = 1.4;
                gctx.stroke();
            }
            gctx.beginPath();
            gctx.arc(hx, hy, h.primary ? 4.2 : 2.8, 0, Math.PI * 2);
            gctx.fillStyle = h.primary ? '#34d399' : '#60a5fa';
            gctx.fill();

            gctx.font = '600 9px "JetBrains Mono", monospace';
            gctx.fillStyle = h.primary ? '#a7f3d0' : '#cbd5e1';
            gctx.fillText(h.name, hx + 7, hy + 3);
        });

        requestAnimationFrame(drawGlobe);
    };
    drawGlobe();
}

// Background ambient mesh
const netCanvas = document.getElementById('netCanvas');
if (netCanvas) {
    const ctx = netCanvas.getContext('2d');
    let w = 0, h = 0, pts = [];
    const resizeBg = () => {
        w = netCanvas.width = window.innerWidth;
        h = netCanvas.height = window.innerHeight;
        pts = Array.from({ length: 34 }, () => ({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.28,
            vy: (Math.random() - 0.5) * 0.28
        }));
    };
    window.addEventListener('resize', resizeBg);
    resizeBg();
    const drawBg = () => {
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < pts.length; i++) {
            const p = pts[i];
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0 || p.x > w) p.vx *= -1;
            if (p.y < 0 || p.y > h) p.vy *= -1;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
            ctx.fill();
            for (let j = i + 1; j < pts.length; j++) {
                const q = pts[j];
                const d = Math.hypot(p.x - q.x, p.y - q.y);
                if (d < 150) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(q.x, q.y);
                    ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - d / 150) * 0.12})`;
                    ctx.stroke();
                }
            }
        }
        requestAnimationFrame(drawBg);
    };
    drawBg();
}

// Topology inspector buttons
const topoNodes = document.querySelectorAll('.topo-node');
const topoInspector = document.getElementById('topoInspector');
topoNodes.forEach((node) => {
    node.addEventListener('click', () => {
        topoNodes.forEach((n) => n.classList.toggle('active', n === node));
        if (topoInspector && node.dataset.info) {
            topoInspector.textContent = node.dataset.info;
        }
    });
});

// Capability filter
const filterBtns = document.querySelectorAll('.filter-btn');
const capCards = document.querySelectorAll('.cap-card');
filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        capCards.forEach((card) => {
            const cats = (card.dataset.category || '').split(' ');
            card.classList.toggle('hidden', filter !== 'all' && !cats.includes(filter));
        });
    });
});

// Copy buttons
document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
        const text = btn.dataset.copy;
        if (!text) return;
        try {
            await navigator.clipboard.writeText(text);
            const orig = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = orig; }, 1400);
        } catch {
            btn.textContent = 'Error';
        }
    });
});

// Interactive NOC / SOC CLI
const termOutput = document.getElementById('terminalOutput');
const termForm = document.getElementById('terminalForm');
const termInput = document.getElementById('terminalInput');
const termCommands = {
    help: 'Commands: <span class="term-hl">whoami</span>, <span class="term-hl">show ip route</span>, <span class="term-hl">certs</span>, <span class="term-hl">contact</span>, <span class="term-hl">clear</span>',
    whoami: 'V Aravindan | B.E. CSE (Cyber Security) 2024–2028 | CGPA: 8.14/10\nTargets: Junior Network Engineer (L1 NOC) & Network Security (L1 SOC)\nInternships: Infogro Technology (CCNA Intern) & DLK Software Solutions',
    'show ip route': 'O    10.10.20.0/24 [110/2] via 192.168.1.2, Gig0/0 (HQ-CORE)\nC    192.168.1.0/30 is directly connected, Gig0/0\nS*   0.0.0.0/0 [1/0] via 203.0.113.1 (IPsec-AES256-Tunnel)',
    certs: '• Fortinet: FCF & FCA (Certified Associate)\n• Huawei: HCIA - Networking Fundamentals\n• Cisco NetAcad: Networking Basics & Cyber Security\n• Cisco CCNA (200-301): In Progress (Target: 2027)',
    contact: 'Phone: +91 8015856792 | Email: aravindanv27@gmail.com\nGitHub: github.com/Aravindan-NOC | Location: Chennai (Open to Relocation)'
};
const runTerm = (raw) => {
    if (!termOutput) return;
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    if (cmd === 'clear') { termOutput.innerHTML = ''; return; }
    const l = document.createElement('div');
    l.className = 'term-line';
    l.innerHTML = `<span class="term-prompt">aravindan@noc:~$</span> ${raw.replace(/</g, '&lt;')}`;
    termOutput.appendChild(l);
    const o = document.createElement('div');
    o.className = 'term-out';
    o.innerHTML = termCommands[cmd] || `Unknown command: ${raw.replace(/</g, '&lt;')}. Type <span class="term-hl">help</span>.`;
    termOutput.appendChild(o);
    termOutput.scrollTop = termOutput.scrollHeight;
};
document.querySelectorAll('.term-chip').forEach((c) => c.addEventListener('click', () => runTerm(c.dataset.cmd || '')));
if (termForm && termInput) {
    termForm.addEventListener('submit', (e) => {
        e.preventDefault();
        runTerm(termInput.value);
        termInput.value = '';
    });
}

// Resume preview modal
const resumeModal = document.getElementById('resumeModal');
const resumeFrame = document.getElementById('resumeModalFrame');
const resumeTitle = document.getElementById('resumeModalTitle');
const resumeDl = document.getElementById('resumeModalDownload');
const closeModal = () => {
    if (!resumeModal) return;
    resumeModal.classList.remove('open');
    resumeModal.setAttribute('aria-hidden', 'true');
    if (resumeFrame) resumeFrame.src = 'about:blank';
};
document.querySelectorAll('.resume-preview-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        if (!resumeModal || !btn.dataset.pdf) return;
        if (resumeTitle) resumeTitle.textContent = btn.dataset.title || 'Resume Preview';
        if (resumeDl) resumeDl.href = btn.dataset.pdf;
        if (resumeFrame) resumeFrame.src = btn.dataset.pdf;
        resumeModal.classList.add('open');
        resumeModal.setAttribute('aria-hidden', 'false');
    });
});
document.getElementById('resumeModalClose')?.addEventListener('click', closeModal);
document.getElementById('resumeModalBackdrop')?.addEventListener('click', closeModal);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

// Scroll progress, spy & back-to-top
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
const sections = Array.from(navAnchors).map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const backToTop = document.getElementById('backToTop');
const scrollProgress = document.getElementById('scrollProgress');
const onScroll = () => {
    const pos = window.scrollY + 130;
    let active = '';
    sections.forEach((s) => { if (s.offsetTop <= pos) active = s.id; });
    navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${active}`));
    if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 400);
    if (scrollProgress) {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        scrollProgress.style.width = `${h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0}%`;
    }
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Spotlight glow
document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
});

// Scroll-Construct Motion System (staggered blur-to-crisp assembly + parallax)
const heroOperator = document.querySelector('.operator-card');
const heroRight = document.querySelector('.cmd-right-stack');
if (heroOperator) heroOperator.classList.add('reveal', 'from-left');
if (heroRight) heroRight.classList.add('reveal', 'from-right');

// Tag stagger indices
document.querySelectorAll('.cap-card').forEach((card, idx) => {
    card.style.setProperty('--d', `${(idx % 3) * 90}ms`);
    card.querySelectorAll('.tag-list li').forEach((li, liIdx) => {
        li.style.setProperty('--ti', liIdx);
    });
});

// Case spec stagger indices
document.querySelectorAll('.case-card').forEach((card, idx) => {
    card.style.setProperty('--d', `${idx * 120}ms`);
    card.classList.add(idx % 2 === 0 ? 'from-left' : 'from-right');
    card.querySelectorAll('.case-specs > div').forEach((row, rIdx) => {
        row.style.setProperty('--si', rIdx);
    });
});

// Direction-aware splits
document.querySelector('.terminal-window')?.classList.add('from-left');
document.querySelectorAll('.exp-card').forEach((el, idx) => {
    el.classList.add('from-right');
    el.style.setProperty('--d', `${idx * 110}ms`);
});
document.querySelectorAll('.cred-card').forEach((el, idx) => {
    el.style.setProperty('--d', `${(idx % 4) * 75}ms`);
});

const revealNodes = document.querySelectorAll(
    '.section-header, .cmd-card, .cap-card, .exp-card, .case-card, .cred-card, .contact-panel, .terminal-window'
);

if ('IntersectionObserver' in window) {
    revealNodes.forEach((el) => el.classList.add('reveal'));
    const io = new IntersectionObserver((entries, obs) => {
        entries.forEach((en) => {
            if (en.isIntersecting) {
                en.target.classList.add('in-view');
                obs.unobserve(en.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    revealNodes.forEach((el) => io.observe(el));

    // Immediately reveal hero cards on load with slight staggered choreography
    requestAnimationFrame(() => {
        setTimeout(() => document.querySelectorAll('.command-hero .reveal').forEach((el) => el.classList.add('in-view')), 80);
    });
} else {
    revealNodes.forEach((el) => el.classList.add('in-view'));
}

// Subtle hero depth parallax on scroll
const commandHero = document.querySelector('.command-hero');
if (commandHero && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('scroll', () => {
        const y = Math.min(window.scrollY, 600);
        if (heroOperator) heroOperator.style.transform = y > 4 ? `translate3d(0, ${y * 0.04}px, 0)` : '';
        if (heroRight) heroRight.style.transform = y > 4 ? `translate3d(0, ${y * 0.02}px, 0)` : '';
    }, { passive: true });
}