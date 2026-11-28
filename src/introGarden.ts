// Ruwaid intro engine — written from scratch for Ruwaid.
// The word is "embroidered" letter by letter, then vines grow out of the
// letter strokes, curl around them with tendrils, sprout leaves and open into
// Ruwaid tulips. Petals and leaves carry a dashed running stitch, like thread.

type Pt = { x: number; y: number };
type Leaf = { at: number; side: 1 | -1; size: number; shade: string };
type Curl = { at: number; side: 1 | -1; r: number };
type Vine = {
    pts: Pt[];          // the vine's path, one point every STEP px
    start: number;      // seconds when it starts growing
    dur: number;        // seconds to grow fully
    front: boolean;     // drawn in front of or behind the letters
    leaves: Leaf[];
    curls: Curl[];
    flower: { kind: 'tulip' | 'bud'; size: number; color: string; dark: string };
    side?: { at: number; dir: 1 | -1; size: number; color: string; dark: string };
    phase: number;      // sway phase
};

export type IntroOptions = { word?: string; reduced?: boolean };

const C = {
    bg: '#133A2A',
    letter: '#F6F1E7',
    stem: '#7FD18B',
    leaf: '#7FD18B',
    leafDark: '#5DB874',
    stitch: '#F6F1E7',
};
const FLOWERS = [
    { color: '#FFB7C5', dark: '#F28FA5' },
    { color: '#E8736A', dark: '#C95A52' },
    { color: '#FFD9E0', dark: '#F5B8C6' },
];
const STEP = 4;               // px between vine points
const LETTER_GAP = 0.26;      // seconds between letters
const VINE_DUR = 1.9;

function seeded(seed: number) {
    return () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
    };
}
const ease = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
const pop = (t: number) => {          // slight overshoot, for leaves and petals
    t = Math.min(Math.max(t, 0), 1);
    return 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
};

export function startIntro(canvas: HTMLCanvasElement, opts: IntroOptions = {}) {
    const word = opts.word ?? 'Ruwaid';
    const ctx = canvas.getContext('2d')!;
    const rnd = seeded(23);
    let W = 0, H = 0, dpr = 1;
    let fontSize = 0, letters: { ch: string; x: number; t: number }[] = [];
    let baseline = 0;
    let vines: Vine[] = [];
    let raf = 0;
    const t0 = performance.now();

    const font = () => `700 ${fontSize}px "Playfair Display", Georgia, serif`;

    function layout() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = canvas.clientWidth; H = canvas.clientHeight;
        canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        fontSize = Math.min(W * 0.19, H * 0.32, 200);
        ctx.font = font();
        const total = ctx.measureText(word).width;
        let x = (W - total) / 2;
        baseline = H / 2 + fontSize * 0.32;
        letters = [...word].map((ch, i) => {
            const l = { ch, x, t: 0.2 + i * LETTER_GAP };
            x += ctx.measureText(ch).width;
            return l;
        });
        plant();
    }

    // pixels that belong to one letter, so vines start on the ink itself
    function inkPoints(i: number): Pt[] {
        const l = letters[i];
        const off = document.createElement('canvas');
        off.width = W; off.height = H;
        const o = off.getContext('2d')!;
        o.font = font(); o.fillStyle = '#000';
        o.fillText(l.ch, l.x, baseline);
        const w = Math.ceil(o.measureText(l.ch).width) + 4;
        const top = Math.max(0, Math.floor(baseline - fontSize));
        const data = o.getImageData(Math.floor(l.x), top, w, Math.ceil(fontSize * 1.2)).data;
        const pts: Pt[] = [];
        for (let y = 0; y < fontSize * 1.2; y += 3)
            for (let x = 0; x < w; x += 3)
                if (data[(y * w + x) * 4 + 3] > 160) pts.push({ x: Math.floor(l.x) + x, y: top + y });
        return pts;
    }

    function growPath(from: Pt, angle: number, length: number): Pt[] {
        const pts: Pt[] = [from];
        let a = angle, x = from.x, y = from.y;
        const wobble = 0.05 + rnd() * 0.06, freq = 0.06 + rnd() * 0.08, ph = rnd() * 6.28;
        const curl = (rnd() - 0.5) * 0.02;
        const n = Math.floor(length / STEP);
        for (let i = 1; i < n; i++) {
            a += Math.sin(i * freq + ph) * wobble + curl;
            // keep vines on screen: steer back toward the middle near the edges
            const m = fontSize * 0.25;
            if (x < m || x > W - m || y < H * 0.12 || y > H * 0.8) {
                const back = Math.atan2(H / 2 - y, W / 2 - x);
                a += Math.sin(back - a) * 0.22;
            }
            x += Math.cos(a) * STEP; y += Math.sin(a) * STEP;
            pts.push({ x, y });
        }
        return pts;
    }

    function plant() {
        vines = [];
        const mid = baseline - fontSize * 0.35;
        letters.forEach((l, i) => {
            const ink = inkPoints(i);
            if (!ink.length) return;
            const count = 2;
            for (let k = 0; k < count; k++) {
                const p = ink[Math.floor(rnd() * ink.length)];
                const up = k % 2 === 0 ? p.y < mid + fontSize * 0.2 : rnd() > 0.65;
                let angle = up ? -Math.PI / 2 : Math.PI / 2;
                angle += (rnd() - 0.5) * 1.6;
                if (i === 0 && k === 1) angle = Math.PI + (rnd() - 0.5) * 0.6;           // first letter reaches left
                if (i === letters.length - 1 && k === 1) angle = (rnd() - 0.5) * 0.6;    // last letter reaches right
                const length = fontSize * (0.7 + rnd() * 0.75);
                const pts = growPath(p, angle, length);
                const leaves: Leaf[] = [];
                let side: 1 | -1 = rnd() > 0.5 ? 1 : -1;
                for (let d = 18 + rnd() * 10; d < pts.length * STEP - 24; d += 30 + rnd() * 22) {
                    leaves.push({ at: d / (pts.length * STEP), side, size: fontSize * (0.13 + rnd() * 0.06), shade: rnd() > 0.5 ? C.leaf : C.leafDark });
                    side = (side * -1) as 1 | -1;
                }
                const curls: Curl[] = [];
                if (rnd() > 0.35) curls.push({ at: 0.35 + rnd() * 0.4, side: rnd() > 0.5 ? 1 : -1, r: fontSize * (0.05 + rnd() * 0.04) });
                const f = FLOWERS[Math.floor(rnd() * FLOWERS.length)];
                const f2 = FLOWERS[Math.floor(rnd() * FLOWERS.length)];
                const side2 = rnd() > 0.45 ? { at: 0.5 + rnd() * 0.2, dir: (rnd() > 0.5 ? 1 : -1) as 1 | -1, size: fontSize * (0.15 + rnd() * 0.05), ...f2 } : undefined;
                vines.push({
                    pts,
                    start: l.t + 0.15 + k * 0.25 + rnd() * 0.2,
                    dur: VINE_DUR * (0.8 + rnd() * 0.4),
                    front: rnd() > 0.45,
                    leaves, curls, side: side2,
                    flower: { kind: rnd() > 0.2 ? 'tulip' : 'bud', size: fontSize * (0.24 + rnd() * 0.1), ...f },
                    phase: rnd() * 6.28,
                });
            }
        });
    }

    // the path with a gentle sway that grows toward the tip
    function swayed(v: Vine, t: number): Pt[] {
        const n = v.pts.length, base = v.pts[0];
        const amp = 0.035 * Math.sin(t * 0.9 + v.phase);
        return v.pts.map((p, i) => {
            const k = Math.pow(i / n, 1.6) * amp;
            const dx = p.x - base.x, dy = p.y - base.y;
            return { x: base.x + dx * Math.cos(k) - dy * Math.sin(k), y: base.y + dx * Math.sin(k) + dy * Math.cos(k) };
        });
    }

    function tangent(pts: Pt[], i: number) {
        const a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)];
        return Math.atan2(b.y - a.y, b.x - a.x);
    }

    function petal(w: number, h: number) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-w, -h * 0.25, -w * 0.85, -h, 0, -h);
        ctx.bezierCurveTo(w * 0.85, -h, w, -h * 0.25, 0, 0);
        ctx.closePath();
    }

    function stitch(draw: () => void, width = 1.2) {
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = width; ctx.strokeStyle = C.stitch; ctx.globalAlpha *= 0.85;
        draw(); ctx.stroke();
        ctx.restore();
    }

    function drawLeaf(p: Pt, angle: number, size: number, shade: string, s: number) {
        if (s <= 0) return;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(angle); ctx.scale(s, s);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(size * 0.5, -size * 0.42, size * 1.15, 0);
        ctx.quadraticCurveTo(size * 0.5, size * 0.42, 0, 0);
        ctx.fillStyle = shade; ctx.fill();
        stitch(() => { ctx.beginPath(); ctx.moveTo(size * 0.12, 0); ctx.lineTo(size * 0.95, 0); }, 1);
        ctx.restore();
    }

    function drawCurl(p: Pt, angle: number, c: Curl, g: number) {
        if (g <= 0) return;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(angle + c.side * 0.8);
        ctx.beginPath(); ctx.moveTo(0, 0);
        const steps = Math.max(2, Math.floor(48 * g));
        for (let i = 1; i <= steps; i++) {
            const u = (i / 48);
            const th = u * 1.7 * Math.PI * 2;
            const r = c.r * (1 - 0.7 * u);
            ctx.lineTo(r * Math.sin(th), c.side * (r * Math.cos(th) - c.r));
        }
        ctx.strokeStyle = C.stem; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.stroke();
        ctx.restore();
    }

    function drawFlower(p: Pt, angle: number, v: Vine, open: number) {
        if (open <= 0) return;
        const { size, color, dark, kind } = v.flower;
        const s = kind === 'bud' ? size * 0.6 : size;
        const spread = kind === 'bud' ? 0.05 : 0.08 + 0.32 * ease(open);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(angle + Math.PI / 2);
        const k = pop(open);
        ctx.scale(k, k);
        // sepal
        ctx.fillStyle = C.leafDark;
        ctx.beginPath(); ctx.ellipse(0, -s * 0.05, s * 0.18, s * 0.12, 0, 0, Math.PI * 2); ctx.fill();
        // side petals
        for (const dir of [-1, 1]) {
            ctx.save(); ctx.rotate(dir * spread);
            petal(s * 0.42, s * 1.05); ctx.fillStyle = dark; ctx.fill();
            ctx.restore();
        }
        // front petal
        petal(s * 0.5, s * 1.15); ctx.fillStyle = color; ctx.fill();
        if (kind === 'tulip') stitch(() => {
            ctx.beginPath();
            ctx.moveTo(0, -s * 0.18);
            ctx.bezierCurveTo(-s * 0.3, -s * 0.35, -s * 0.28, -s * 0.85, 0, -s * 0.95);
            ctx.moveTo(0, -s * 0.18);
            ctx.bezierCurveTo(s * 0.3, -s * 0.35, s * 0.28, -s * 0.85, 0, -s * 0.95);
        });
        ctx.restore();
    }

    function drawVine(v: Vine, t: number) {
        const g = ease((t - v.start) / v.dur);
        if (g <= 0) return;
        const pts = swayed(v, t);
        const n = Math.max(2, Math.floor(pts.length * g));
        // stem, tapering from base to tip
        ctx.strokeStyle = C.stem; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const chunks = 6;
        for (let c = 0; c < chunks; c++) {
            const a = Math.floor((c / chunks) * (n - 1)), b = Math.floor(((c + 1) / chunks) * (n - 1));
            if (b <= a) continue;
            ctx.beginPath(); ctx.moveTo(pts[a].x, pts[a].y);
            for (let i = a + 1; i <= b; i++) ctx.lineTo(pts[i].x, pts[i].y);
            ctx.lineWidth = Math.max(1.3, fontSize * 0.022 * (1 - c / chunks * 0.6));
            ctx.stroke();
        }
        for (const c of v.curls) {
            if (g < c.at) continue;
            const i = Math.floor(c.at * (pts.length - 1));
            drawCurl(pts[i], tangent(pts, i), c, ease((g - c.at) / 0.25));
        }
        for (const l of v.leaves) {
            if (g < l.at) continue;
            const i = Math.floor(l.at * (pts.length - 1));
            drawLeaf(pts[i], tangent(pts, i) + l.side * 0.95, l.size, l.shade, pop((g - l.at) / 0.18));
        }
        if (v.side && g > v.side.at) {
            const i = Math.floor(v.side.at * (pts.length - 1));
            const a = tangent(pts, i) + v.side.dir * 0.9;
            const len = v.side.size * 0.9 * ease((g - v.side.at) / 0.2);
            const tw = { x: pts[i].x + Math.cos(a) * len, y: pts[i].y + Math.sin(a) * len };
            ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(tw.x, tw.y);
            ctx.lineWidth = 1.6; ctx.strokeStyle = C.stem; ctx.stroke();
            drawFlower(tw, a, { ...v, flower: { kind: 'tulip', ...v.side } }, (g - v.side.at - 0.12) / 0.3);
        }
        const tip = pts[n - 1];
        drawFlower(tip, tangent(pts, n - 1), v, (t - v.start - v.dur * 0.85) / 0.6);
    }

    function drawLetters(t: number) {
        ctx.font = font(); ctx.fillStyle = C.letter;
        for (const l of letters) {
            const k = ease((t - l.t) / 0.45);
            if (k <= 0) continue;
            ctx.save();
            ctx.globalAlpha *= k;
            ctx.fillText(l.ch, l.x, baseline + (1 - k) * fontSize * 0.08);
            ctx.restore();
        }
    }

    function frame(t: number) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
        for (const v of vines) if (!v.front) drawVine(v, t);
        drawLetters(t);
        for (const v of vines) if (v.front) drawVine(v, t);
    }

    function loop(now: number) {
        frame((now - t0) / 1000);
        raf = requestAnimationFrame(loop);
    }

    const onResize = () => { layout(); if (opts.reduced) frame(99); };
    let ready = false;
    const begin = () => {
        if (ready) return; ready = true;
        layout();
        if (opts.reduced) frame(99);
        else raf = requestAnimationFrame(loop);
        window.addEventListener('resize', onResize);
    };
    if (document.fonts && document.fonts.load) document.fonts.load('700 100px "Playfair Display"').then(begin, begin);
    else begin();

    return function stop() {
        ready = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', onResize);
    };
}
