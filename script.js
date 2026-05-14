// "No" button runs away when hovered/touched/clicked
const noMessages = [
    "No",
    "wait — really?",
    "monkey, please 🙈",
    "you can't catch me",
    "reconsider? 👾",
    "i'll be a sad alien",
    "don't do this 💔",
    "one last chance",
    "pretty please",
    "okay i give up — say yes ❤️"
];

let runCount = 0;
const noBtn = document.getElementById('noButton');
const yesBtn = document.querySelector('.yes-button');
const subtitle = document.getElementById('subtitle');

const subtitleStages = [
    'a whole universe and i\'d still pick you, monkey',
    'you\'re running but i\'m still here 👾',
    'just say yes, monkey 🙈',
    'this is your final boss battle',
    'your alien is begging now ❤️'
];

let lastMove = 0;

function moveNoButton(e) {
    if (!noBtn) return;

    const now = Date.now();
    if (now - lastMove < 180) return;
    lastMove = now;

    if (!noBtn.classList.contains('runaway')) {
        const rect = noBtn.getBoundingClientRect();
        noBtn.classList.add('runaway');
        noBtn.style.left = `${rect.left}px`;
        noBtn.style.top = `${rect.top}px`;
    }

    const btnW = noBtn.offsetWidth;
    const btnH = noBtn.offsetHeight;
    const margin = 24;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Cursor position (fallback to viewport center if missing)
    const mx = (e && typeof e.clientX === 'number') ? e.clientX : vw / 2;
    const my = (e && typeof e.clientY === 'number') ? e.clientY : vh / 2;

    const yesRect = yesBtn ? yesBtn.getBoundingClientRect() : null;

    // Sample candidate positions, pick the one farthest from the cursor that doesn't overlap Yes
    let best = { x: vw / 2 - btnW / 2, y: vh / 2 - btnH / 2 };
    let bestScore = -Infinity;
    for (let i = 0; i < 14; i++) {
        const cx = margin + Math.random() * Math.max(0, vw - btnW - margin * 2);
        const cy = margin + Math.random() * Math.max(0, vh - btnH - margin * 2);
        const dx = cx + btnW / 2 - mx;
        const dy = cy + btnH / 2 - my;
        const distFromCursor = Math.hypot(dx, dy);

        let overlapsYes = false;
        if (yesRect) {
            overlapsYes =
                cx < yesRect.right + 30 &&
                cx + btnW > yesRect.left - 30 &&
                cy < yesRect.bottom + 30 &&
                cy + btnH > yesRect.top - 30;
        }

        const score = distFromCursor - (overlapsYes ? 1e6 : 0);
        if (score > bestScore) {
            bestScore = score;
            best = { x: cx, y: cy };
        }
    }

    // Hard clamp inside viewport
    const finalX = Math.max(margin, Math.min(vw - btnW - margin, best.x));
    const finalY = Math.max(margin, Math.min(vh - btnH - margin, best.y));

    noBtn.style.left = `${finalX}px`;
    noBtn.style.top = `${finalY}px`;
    noBtn.textContent = noMessages[runCount % noMessages.length];
    runCount++;

    if (yesBtn) {
        const scale = Math.min(1 + runCount * 0.10, 1.9);
        yesBtn.style.transform = `scale(${scale})`;
    }

    if (subtitle) {
        const idx = Math.min(Math.floor(runCount / 2), subtitleStages.length - 1);
        if (subtitle.dataset.stage !== String(idx)) {
            subtitle.dataset.stage = String(idx);
            subtitle.style.opacity = '0';
            setTimeout(() => {
                subtitle.textContent = subtitleStages[idx];
                subtitle.style.opacity = '1';
            }, 200);
        }
    }
}

if (noBtn) {
    noBtn.addEventListener('mouseenter', moveNoButton);
    noBtn.addEventListener('mousemove', moveNoButton);
    noBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const t = e.touches[0];
        moveNoButton(t ? { clientX: t.clientX, clientY: t.clientY } : undefined);
    }, { passive: false });
    noBtn.addEventListener('click', (e) => {
        e.preventDefault();
        moveNoButton(e);
    });
}

// Re-clamp on resize so it can't get stuck off-screen if the window shrinks
window.addEventListener('resize', () => {
    if (!noBtn || !noBtn.classList.contains('runaway')) return;
    const btnW = noBtn.offsetWidth;
    const btnH = noBtn.offsetHeight;
    const margin = 24;
    const x = parseFloat(noBtn.style.left) || 0;
    const y = parseFloat(noBtn.style.top) || 0;
    noBtn.style.left = `${Math.max(margin, Math.min(window.innerWidth - btnW - margin, x))}px`;
    noBtn.style.top  = `${Math.max(margin, Math.min(window.innerHeight - btnH - margin, y))}px`;
});

function handleYesClick() {
    sessionStorage.setItem('cameFromYes', '1');
    document.body.classList.add('transitioning');
    setTimeout(() => {
        window.location.href = 'yes_page.html';
    }, 900);
}

window.handleYesClick = handleYesClick;
