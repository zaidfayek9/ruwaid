import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FileCard } from '@instinct/files';
import './fonts.css';
import handImg from './photos/hand.png';
import { Make } from './Try';
import type { MadePiece } from './Try';
import { Intro } from './Intro';
import sweaterCream from './photos/sweater-cream.webp';
import sweaterPink from './photos/sweater-pink.webp';
import sweaterGreen from './photos/sweater-green.webp';
import sweaterBurgundy from './photos/sweater-burgundy.webp';
import sweaterCamel from './photos/sweater-camel.webp';
import sweaterCharcoal from './photos/sweater-charcoal.webp';
import trousersCream from './photos/trousers-cream.webp';
import trousersStone from './photos/trousers-stone.webp';
import trousersOlive from './photos/trousers-olive.webp';
import trousersNavy from './photos/trousers-navy.webp';
import trousersBlack from './photos/trousers-black.webp';
import trousersTaupe from './photos/trousers-taupe.webp';
import denimbagDlight from './photos/denimbag-dlight.webp';
import denimbagDblue from './photos/denimbag-dblue.webp';
import denimbagDindigo from './photos/denimbag-dindigo.webp';
import denimbagDblack from './photos/denimbag-dblack.webp';
import denimbagDgrey from './photos/denimbag-dgrey.webp';
import denimbagTurquoise from './photos/denimbag-turquoise.webp';
import canvasCream from './photos/canvas-cream.webp';
import canvasPink from './photos/canvas-pink.webp';
import canvasGreen from './photos/canvas-green.webp';
import canvasBurgundy from './photos/canvas-burgundy.webp';
import canvasCamel from './photos/canvas-camel.webp';
import canvasCharcoal from './photos/canvas-charcoal.webp';
import canvasTurquoise from './photos/canvas-turquoise.webp';
import jeansDlight from './photos/jeans-dlight.webp';
import jeansDblue from './photos/jeans-dblue.webp';
import jeansDindigo from './photos/jeans-dindigo.webp';
import jeansDblack from './photos/jeans-dblack.webp';
import jeansDgrey from './photos/jeans-dgrey.webp';
import jeansTurquoise from './photos/jeans-turquoise.webp';
import toteTurquoise from './photos/tote-turquoise.webp';
import crossbodyTurquoise from './photos/crossbody-turquoise.webp';
import smallTurquoise from './photos/small-turquoise.webp';
import toteCream from './photos/tote-cream.webp';
import totePink from './photos/tote-pink.webp';
import toteGreen from './photos/tote-green.webp';
import toteBurgundy from './photos/tote-burgundy.webp';
import toteCamel from './photos/tote-camel.webp';
import toteCharcoal from './photos/tote-charcoal.webp';
import crossbodyCream from './photos/crossbody-cream.webp';
import crossbodyPink from './photos/crossbody-pink.webp';
import crossbodyGreen from './photos/crossbody-green.webp';
import crossbodyBurgundy from './photos/crossbody-burgundy.webp';
import crossbodyCamel from './photos/crossbody-camel.webp';
import crossbodyCharcoal from './photos/crossbody-charcoal.webp';
import smallCream from './photos/small-cream.webp';
import smallPink from './photos/small-pink.webp';
import smallGreen from './photos/small-green.webp';
import smallBurgundy from './photos/small-burgundy.webp';
import smallCamel from './photos/small-camel.webp';
import smallCharcoal from './photos/small-charcoal.webp';
import pantsCream from './photos/pants-cream.webp';
import pantsPink from './photos/pants-pink.webp';
import pantsGreen from './photos/pants-green.webp';
import pantsBurgundy from './photos/pants-burgundy.webp';
import pantsCamel from './photos/pants-camel.webp';
import pantsCharcoal from './photos/pants-charcoal.webp';

const COLORS = [
    { id: 'cream', name: 'Cream', hex: '#EFE6D2' },
    { id: 'pink', name: 'Rose pink', hex: '#E2A8B4' },
    { id: 'green', name: 'Sage green', hex: '#6E7B63' },
    { id: 'burgundy', name: 'Burgundy', hex: '#7A2E3A' },
    { id: 'camel', name: 'Camel', hex: '#B98A5E' },
    { id: 'charcoal', name: 'Charcoal', hex: '#4A4A4E' },
];
const FLOWERS = [
    { id: 'lotus', name: 'Lotus' },
    { id: 'rose', name: 'Damask rose' },
    { id: 'jasmine', name: 'Jasmine' },
    { id: 'carnation', name: 'Carnation' },
];
const PLACEMENTS = [
    { id: 'chest', name: 'Centre chest', phrase: 'on the chest' },
    { id: 'lshoulder', name: 'Left shoulder', phrase: 'on the left shoulder' },
    { id: 'rshoulder', name: 'Right shoulder', phrase: 'on the right shoulder' },
    { id: 'hem', name: 'Near the hem', phrase: 'near the hem' },
];
const placementById = (id: string) => PLACEMENTS.find(p => p.id === id) || PLACEMENTS[0];
const SIZES = [
    { id: 'small', name: 'Small', scale: 0.65 },
    { id: 'medium', name: 'Medium', scale: 1 },
    { id: 'large', name: 'Large', scale: 1.35 },
    { id: 'full', name: 'Full', scale: 1.7 },
];
// "Draw it": the drawing itself is the design, so it lands centred on the piece at a fixed generous size (no picker).
const DRAW_PLACE = 'chest';
const DRAW_SIZE = 'large';
const sizeById = (id: string) => SIZES.find(z => z.id === id) || SIZES[1];
const colorById = (id: string) => COLORS.find(c => c.id === id) || COLORS[0];
const flowerById = (id: string) => FLOWERS.find(f => f.id === id) || FLOWERS[0];

// ---------- stitch geometry ----------
type Seg = { d: string; stroke: string; w: number; tf?: string; ax: number; ay: number; role?: 'petal' | 'center' | 'leaf' };
const rot = (x: number, y: number, cx: number, cy: number, deg: number): [number, number] => {
    const a = deg * Math.PI / 180, dx = x - cx, dy = y - cy;
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};
const petal = (cx: number, cy: number, tipY: number, halfW: number) =>
    `M${cx} ${cy} C ${cx - halfW} ${cy - (cy - tipY) * 0.32} ${cx - halfW} ${tipY + (cy - tipY) * 0.22} ${cx} ${tipY} C ${cx + halfW} ${tipY + (cy - tipY) * 0.22} ${cx + halfW} ${cy - (cy - tipY) * 0.32} ${cx} ${cy}`;
const ring = (cx: number, cy: number, r: number) =>
    `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
const zig = (cx: number, cy: number, r: number, teeth: number, amp: number) => {
    let d = '';
    for (let i = 0; i <= teeth; i++) {
        const a = i / teeth * 2 * Math.PI - Math.PI / 2;
        const rr = r + (i % 2 ? amp : -amp);
        const x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a);
        d += (i ? ` L${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return d + ' Z';
};
function stitchSegments(flowerId: string): Seg[] {
    const segs: Seg[] = [];
    if (flowerId === 'lotus') {
        [-50, -25, 0, 25, 50].forEach(a => {
            const [tx, ty] = rot(100, 48, 100, 108, a);
            segs.push({ d: petal(100, 108, 48, 16), stroke: '#E8A0B4', w: 7, role: 'petal', tf: `rotate(${a} 100 108)`, ax: tx, ay: ty });
        });
        [-18, 0, 18].forEach(a => {
            const [tx, ty] = rot(100, 66, 100, 108, a);
            segs.push({ d: petal(100, 108, 66, 11), stroke: '#D97E9B', w: 6, role: 'petal', tf: `rotate(${a} 100 108)`, ax: tx, ay: ty });
        });
        segs.push({ d: ring(100, 108, 6.5), stroke: '#E9C46A', w: 5, role: 'center', ax: 93.5, ay: 108 });
    } else if (flowerId === 'rose') {
        [8, 15, 22, 29, 36].forEach((r, i) => segs.push({ d: ring(100, 100, r), stroke: i % 2 ? '#E08AA0' : '#C65D7B', w: 5, role: 'petal', ax: 100 - r, ay: 100 }));
        [30, 330].forEach(a => {
            const [tx, ty] = rot(100, 148, 100, 100, a);
            segs.push({ d: petal(100, 100, 148, 10), stroke: '#7FA36B', w: 5, role: 'leaf', tf: `rotate(${a} 100 100)`, ax: tx, ay: ty });
        });
    } else if (flowerId === 'jasmine') {
        [0, 72, 144, 216, 288].forEach(a => {
            const [tx, ty] = rot(100, 56, 100, 100, a);
            segs.push({ d: petal(100, 100, 56, 13), stroke: '#FFFFFF', w: 7, role: 'petal', tf: `rotate(${a} 100 100)`, ax: tx, ay: ty });
        });
        segs.push({ d: ring(100, 100, 5.5), stroke: '#E9C46A', w: 5, role: 'center', ax: 94.5, ay: 100 });
        [30, 330].forEach(a => {
            const [tx, ty] = rot(100, 148, 100, 100, a);
            segs.push({ d: petal(100, 100, 148, 10), stroke: '#7FA36B', w: 5, role: 'leaf', tf: `rotate(${a} 100 100)`, ax: tx, ay: ty });
        });
    } else {
        segs.push({ d: zig(100, 100, 34, 14, 7), stroke: '#E08AA0', w: 6, role: 'petal', ax: 100, ay: 100 - 41 });
        segs.push({ d: zig(100, 100, 20, 10, 5), stroke: '#C65D7B', w: 5, role: 'petal', ax: 100, ay: 100 - 25 });
        segs.push({ d: ring(100, 100, 5.5), stroke: '#E9C46A', w: 5, role: 'center', ax: 94.5, ay: 100 });
        [30, 330].forEach(a => {
            const [tx, ty] = rot(100, 148, 100, 100, a);
            segs.push({ d: petal(100, 100, 148, 10), stroke: '#7FA36B', w: 5, role: 'leaf', tf: `rotate(${a} 100 100)`, ax: tx, ay: ty });
        });
    }
    return segs;
}

// ---------- stitch styles & threads ----------
const STITCH_STYLES = [
    { id: 'running', name: 'Running', dash: '0.055 0.035', card: '0.07 0.05' },
    { id: 'satin', name: 'Satin', dash: '', card: '' },
    { id: 'chain', name: 'Chain', dash: '0.09 0.045', card: '0.11 0.06' },
    { id: 'seed', name: 'Seed', dash: '0.012 0.055', card: '0.015 0.07' },
];
const THREADS = [
    { id: 'rose', name: 'Rose', hex: '#D97E9B' },
    { id: 'coral', name: 'Coral', hex: '#E8736A' },
    { id: 'gold', name: 'Gold', hex: '#E9C46A' },
    { id: 'sky', name: 'Sky', hex: '#7FA8C9' },
    { id: 'lilac', name: 'Lilac', hex: '#9B7FB8' },
    { id: 'white', name: 'White', hex: '#FFFFFF' },
    { id: 'black', name: 'Black', hex: '#1E1B1F' },
];
function styleDash(styleId: string): string {
    return (STITCH_STYLES.find(s => s.id === styleId) || STITCH_STYLES[0]).dash;
}
function applyThread(segs: Seg[], threadId: string): Seg[] {
    const hex = (THREADS.find(t => t.id === threadId) || THREADS[0]).hex;
    return segs.map(s => s.role === 'petal' ? { ...s, stroke: hex } : s);
}

// ---------- sound ----------
let actx: AudioContext | null = null;
function ensureAudio() {
    try {
        if (!actx) actx = new (window.AudioContext || (window as any).webkitAudioContext)();
        if (actx.state === 'suspended') actx.resume();
    } catch (e) { /* no audio */ }
}
// unlock audio on the first touch anywhere (in-app browsers keep it suspended otherwise)
function unlockAudio() {
    ensureAudio();
    try {
        if (actx) { const b = actx.createBuffer(1, 1, 22050), s = actx.createBufferSource(); s.buffer = b; s.connect(actx.destination); s.start(0); }
    } catch (e) { /* ignore */ }
}
if (typeof document !== 'undefined') {
    ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, unlockAudio, { passive: true, capture: true }));
}
let wavUrl = '';
function fallbackClick() {
    try {
        if (!wavUrl) {
            const sr = 8000, n = 400, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
            const w = (o: number, t: string) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
            w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
            v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
            for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2) * 14000, true);
            wavUrl = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
        }
        const a = new Audio(wavUrl); a.volume = 0.6; const pr = a.play(); if (pr && pr.catch) pr.catch(() => { });
    } catch (e) { /* ignore */ }
}
function stitchClick() {
    if (!actx) ensureAudio();
    if (!actx || actx.state !== 'running') { if (actx) actx.resume && actx.resume(); fallbackClick(); return; }
    try {
        const dur = 0.05, sr = actx.sampleRate;
        const buf = actx.createBuffer(1, Math.floor(sr * dur), sr);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
        const src = actx.createBufferSource(); src.buffer = buf;
        const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500 + Math.random() * 600; bp.Q.value = 5;
        const g = actx.createGain(); g.gain.value = 0.55;
        src.connect(bp); bp.connect(g); g.connect(actx.destination); src.start();
    } catch (e) { /* ignore */ }
}

function hangSound() {
    if (!actx) return;
    try {
        const t0 = actx.currentTime;
        // wooden knock: lowpass noise burst
        const dur = 0.09, sr = actx.sampleRate;
        const buf = actx.createBuffer(1, Math.floor(sr * dur), sr);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.4);
        const src = actx.createBufferSource(); src.buffer = buf;
        const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
        const g = actx.createGain(); g.gain.value = 0.7;
        src.connect(lp); lp.connect(g); g.connect(actx.destination); src.start(t0);
        // body thump: quick low sine decay
        const o = actx.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(210, t0); o.frequency.exponentialRampToValueAtTime(70, t0 + 0.16);
        const g2 = actx.createGain();
        g2.gain.setValueAtTime(0.5, t0); g2.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
        o.connect(g2); g2.connect(actx.destination); o.start(t0); o.stop(t0 + 0.2);
        // metal tick of the hook
        const o2 = actx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 2600;
        const g3 = actx.createGain();
        g3.gain.setValueAtTime(0.12, t0 + 0.05); g3.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
        o2.connect(g3); g3.connect(actx.destination); o2.start(t0 + 0.05); o2.stop(t0 + 0.13);
    } catch (e) { /* ignore */ }
}

// Code-drawn classic wooden hanger (no photo): metal hook, shaped wooden
// shoulders, lighter crossbar panel that carries the carved name.
function HangerArt({ className, felt = '#E8736A' }: { className?: string; felt?: string }) {
    const st = felt.toUpperCase() === '#EFE6D2' ? '#3A2E35' : '#FAF5EC';
    return (
        <svg className={className} viewBox="0 0 400 300" role="img" aria-label="Felt hanger">
            <defs>
                <linearGradient id="rwmetalh" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#c7ccd2" />
                    <stop offset="50%" stopColor="#8f959c" />
                    <stop offset="100%" stopColor="#b9bfc6" />
                </linearGradient>
            </defs>
            <path d="M200,96 C199,76 201,60 211,52 C221,44 235,47 236,59 C237,68 231,74 222,73" fill="none" stroke="url(#rwmetalh)" strokeWidth={7} strokeLinecap="round" />
            <g filter="url(#rwfelt)">
                <path d="M200,104 C148,112 84,148 66,218" fill="none" stroke={felt} strokeWidth={27} strokeLinecap="round" />
                <path d="M200,104 C252,112 316,148 334,218" fill="none" stroke={felt} strokeWidth={27} strokeLinecap="round" />
                <path d="M70,234 L330,234" fill="none" stroke={felt} strokeWidth={25} strokeLinecap="round" />
            </g>
            <path d="M200,98 C150,107 92,141 74,207" fill="none" stroke={st} strokeWidth={2.4} strokeLinecap="round" strokeDasharray="0.1 8" />
            <path d="M200,98 C250,107 308,141 326,207" fill="none" stroke={st} strokeWidth={2.4} strokeLinecap="round" strokeDasharray="0.1 8" />
            <path d="M82,234 L318,234" fill="none" stroke={st} strokeWidth={2.2} strokeLinecap="round" strokeDasharray="0.1 8" />
        </svg>
    );
}

// Felt bag holder in the same style as the hanger: a stitched felt name bar on a wall nail, with a felt hook the bag hangs from.
function HookArt({ className, felt = '#E8736A' }: { className?: string; felt?: string }) {
    const st = felt.toUpperCase() === '#EFE6D2' ? '#3A2E35' : '#FAF5EC';
    return (
        <svg className={className} viewBox="0 0 400 300" role="img" aria-label="Felt bag hook">
            <defs>
                <linearGradient id="rwmetalk" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#c7ccd2" />
                    <stop offset="50%" stopColor="#8f959c" />
                    <stop offset="100%" stopColor="#b9bfc6" />
                </linearGradient>
            </defs>
            <path d="M200,100 C199,80 201,64 211,56 C221,48 235,51 236,63 C237,72 231,78 222,77" fill="none" stroke="url(#rwmetalk)" strokeWidth={7} strokeLinecap="round" />
            <g filter="url(#rwfelt)">
                <rect x="0" y="0" width="400" height="300" fill="none" />
                <path d="M76,132 L324,132" fill="none" stroke={felt} strokeWidth={58} strokeLinecap="round" />
                <path d="M166,150 L166,214 C166,266 236,270 238,224" fill="none" stroke={felt} strokeWidth={20} strokeLinecap="round" />
            </g>
            <path d="M84,110 L316,110 M84,154 L316,154" fill="none" stroke={st} strokeWidth={2.2} strokeLinecap="round" strokeDasharray="0.1 8" />
            <path d="M166,158 L166,214 C166,252 226,256 229,224" fill="none" stroke={st} strokeWidth={2} strokeLinecap="round" strokeDasharray="0.1 7" />
        </svg>
    );
}

// ---------- engrave ----------
const LAYERS = ['rim', 'char', 'burn', 'glow'] as const;
function Engrave({ name, onName, onContinue, felt = '#E8736A', darkThread = false, holder = false }: { name: string; onName: (s: string) => void; onContinue: () => void; felt?: string; darkThread?: boolean; holder?: boolean }) {
    const stageRef = useRef<HTMLDivElement>(null);
    const nameRef = useRef<HTMLDivElement>(null);
    const rimRef = useRef<HTMLDivElement>(null);
    const charRef = useRef<HTMLDivElement>(null);
    const burnRef = useRef<HTMLDivElement>(null);
    const glowRef = useRef<HTMLDivElement>(null);
    const dotRef = useRef<HTMLDivElement>(null);
    const handRef = useRef<SVGSVGElement>(null);
    const born = useRef<Record<number, number>>({});
    const prefill = useRef(true);
    const layerRefs = { rim: rimRef, char: charRef, burn: burnRef, glow: glowRef };
    const isAr = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(name);
    const letters = isAr ? [name] : [...name];
    const n = letters.length;

    useEffect(() => {
        const now = performance.now();
        for (let i = 0; i < n; i++) if (born.current[i] === undefined) born.current[i] = prefill.current ? now - 10000 : now;
        Object.keys(born.current).forEach(k => { if (+k >= n) delete born.current[+k]; });
        prefill.current = false;
    }, [n]);

    useLayoutEffect(() => {
        const stage = stageRef.current, burnEl = burnRef.current, nameEl = nameRef.current;
        if (!stage || !burnEl || !nameEl) return;
        const sc = stage.clientWidth / 390;
        let fs = 34 * sc;
        nameEl.style.fontSize = fs + 'px';
        if (n > 0) {
            const tw = burnEl.offsetWidth;
            const maxW = 215 * sc;
            if (tw > maxW) { fs = fs * maxW / tw; nameEl.style.fontSize = fs + 'px'; }
            const spans = burnEl.children;
            const L = spans[0] as HTMLElement, R = spans[n - 1] as HTMLElement;
            const left = L.offsetLeft, right = R.offsetLeft + R.offsetWidth;
            const mid = (left + right) / 2, halfW = Math.max(1, (right - left) / 2);
            for (let i = 0; i < n; i++) {
                const s0 = spans[i] as HTMLElement;
                const cx = s0.offsetLeft + s0.offsetWidth / 2;
                const dx = (cx - mid) / halfW;
                const dy = 0, rr = 0;
                (['rim', 'char', 'burn', 'glow'] as const).forEach(k => {
                    const sp = layerRefs[k].current!.children[i] as HTMLElement;
                    if (sp) sp.style.transform = `translateY(${dy.toFixed(1)}px) rotate(${rr.toFixed(1)}deg)`;
                });
                s0.dataset.dy = String(dy);
            }
        }
    });

    useEffect(() => {
        let raf = 0;
        const loop = () => {
            raf = requestAnimationFrame(loop);
            const stage = stageRef.current, burnEl = burnRef.current, nameEl = nameRef.current, dot = dotRef.current, hand = handRef.current;
            if (!stage || !burnEl || !nameEl || !dot || !hand) return;
            const now = performance.now();
            const sc = stage.clientWidth / 390;
            const fs = parseFloat(nameEl.style.fontSize || '46') || 46;
            let dotI = -1, dotQ = 0;
            for (let i = 0; i < n; i++) {
                const b = born.current[i];
                if (b === undefined) continue;
                const qq = Math.min(1, Math.max(0, (now - b) / 500));
                if (qq < 1) { dotI = i; dotQ = qq; }
                const e = qq * 100, done = qq >= 1;
                const m = `linear-gradient(to right, black ${e}%, transparent ${e + 2}%)`;
                (['rim', 'char', 'burn'] as const).forEach(k => {
                    const sp = layerRefs[k].current!.children[i] as HTMLElement | undefined;
                    if (!sp) return;
                    if (done) { sp.style.webkitMaskImage = 'none'; sp.style.maskImage = 'none'; }
                    else { sp.style.webkitMaskImage = m; sp.style.maskImage = m; sp.style.webkitMaskClip = 'no-clip'; (sp.style as any).maskClip = 'no-clip'; }
                });
                const g = glowRef.current!.children[i] as HTMLElement | undefined;
                if (g) {
                    if (done || qq <= 0) g.style.opacity = '0';
                    else {
                        const g0 = Math.max(0, e - 16);
                        g.style.webkitMaskImage = `linear-gradient(to right, transparent ${g0}%, black ${e - 8}%, black ${e + 2}%, transparent ${e + 7}%)`;
                        g.style.maskImage = g.style.webkitMaskImage;
                        g.style.webkitMaskClip = 'no-clip'; (g.style as any).maskClip = 'no-clip';
                        g.style.opacity = String(Math.min(1, qq * 6));
                    }
                }
            }
            let hx = -1, hy = -1, dotOn = false;
            if (dotI >= 0 && burnEl.children[dotI]) {
                const sp = burnEl.children[dotI] as HTMLElement;
                const fx = sp.offsetLeft + dotQ * sp.offsetWidth;
                const dy = parseFloat(sp.dataset.dy || '0');
                hx = nameEl.offsetLeft + fx; hy = nameEl.offsetTop + 0.717 * fs + dy;
                dotOn = true;
                dot.style.opacity = String(Math.min(1, dotQ * 8));
            } else if (n > 0 && burnEl.children[n - 1]) {
                const sp = burnEl.children[n - 1] as HTMLElement;
                const dy = parseFloat(sp.dataset.dy || '0');
                hx = nameEl.offsetLeft + sp.offsetLeft + sp.offsetWidth * 0.9;
                hy = nameEl.offsetTop + 0.717 * fs + dy;
                dot.style.opacity = '0';
            } else {
                dot.style.opacity = '0';
            }
            dot.style.width = dot.style.height = (26 * sc) + 'px';
            if (hx >= 0) {
                dot.style.left = hx + 'px'; dot.style.top = hy + 'px';
                const hh = 130 * sc;
                hand.style.height = hh + 'px';
                hand.style.left = (hx - 0.1603 * hh) + 'px';
                hand.style.top = (hy - 0.9553 * hh) + 'px';
                hand.style.opacity = '1';
            }
            hand.style.opacity = n > 0 ? (hx >= 0 ? '1' : '0') : '0';
            if (!dotOn && n > 0) { /* hand rests on last letter */ }
        };
        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
    }, [n]);

    // Continue is explicit now: Enter or the button. Auto-advancing on a timer
    // yanked the page away while people were still typing (reported on laptop).
    // No <form>: the viewer iframe is sandboxed without allow-forms, so native
    // form submission (Enter / submit button) is silently blocked there.
    const goContinue = () => { if (name.trim().length >= 2) { hangSound(); onContinue(); } };

    return <div className="rw-engrcol">
        <div className={'rw-stage rw-hangin' + (holder ? ' rw-holder' : '')} ref={stageRef} style={{ ['--thrc' as any]: darkThread ? '#3A2E35' : '#F8F1E4' }}>
        {holder ? <HookArt className="rw-hangerart" felt={felt} /> : <HangerArt className="rw-hangerart" felt={felt} />}
        <div className="rw-name" ref={nameRef} style={{ direction: isAr ? 'rtl' : 'ltr' }}>
            <div className="rw-stack">
                <div className="rw-lay rw-rim" ref={rimRef}>{letters.map((c, i) => <span key={i}>{c}</span>)}</div>
                <div className="rw-lay rw-char" ref={charRef}>{letters.map((c, i) => <span key={i}>{c}</span>)}</div>
                <div className="rw-lay rw-burnl" ref={burnRef}>{letters.map((c, i) => <span key={i}>{c}</span>)}</div>
                <div className="rw-lay rw-glow" ref={glowRef}>{letters.map((c, i) => <span key={i}>{c}</span>)}</div>
                <div className="rw-dot" ref={dotRef} />
            </div>
        </div>
        <svg className="rw-hand" ref={handRef} viewBox="0 0 100 140" style={{ opacity: 0 }} aria-hidden="true">
            <g filter="url(#rwfelt)">
                <path d="M50,138 C40,138 30,133 25,123 L10,86 C7,79 11,71 19,69 L22,68 L20,58 C18,50 24,43 32,44 L34,44 L36,36 C38,28 46,25 52,30 L54,31 L58,24 C62,17 71,17 75,24 L77,26 L82,21 C88,16 96,19 97,27 L99,60 C100,68 96,76 89,79 L78,84 L72,119 C70,130 61,138 50,138 Z" fill="#E8736A" />
            </g>
            <path d="M50,132 C42,132 34,128 30,120 L16,85 C14,80 17,75 22,74 M27,63 L25,57 C24,52 28,48 32,49 M39,60 L41,39 C42,34 47,32 50,36 M59,55 L63,29 C64,24 70,23 72,28 M79,52 L85,28 C87,23 93,24 93,29" fill="none" stroke="#FAF5EC" strokeWidth={2.4} strokeLinecap="round" strokeDasharray="0.1 7" />
        </svg>
        </div>
        <div className="rw-typebelow">
            <input
                className="rw-typebar"
                value={name}
                autoFocus
                maxLength={14}
                placeholder="Type her name..."
                aria-label="Type her name"
                onChange={e => onName(e.target.value.replace(/[^A-Za-z\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF '\-]/g, '').slice(0, 14))}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); goContinue(); } }}
            />
            <button type="button" className="rw-btn" disabled={name.trim().length < 2} style={{ marginTop: 10 }} onClick={goContinue}>Continue</button>
        </div>
    </div>;
}

// ---------- designs (note 44: more than one embroidery on the sweater) ----------
type Design = {
    kind: 'flower' | 'drawn' | 'upload' | 'garment';
    flowerId: string;
    styleId: string;
    threadId: string;
    placementId: string;
    sizeId: string;
    segs?: Seg[];
};
function designSegments(d: Design): Seg[] {
    if (d.kind === 'flower') return applyThread(stitchSegments(d.flowerId), d.threadId);
    return d.segs || [];
}
function designLabel(d: Design): string {
    return d.kind === 'flower' ? flowerById(d.flowerId).name.toLowerCase() : d.kind === 'drawn' ? 'drawing of your own' : d.kind === 'garment' ? 'drawing' : 'drawing you uploaded';
}
function DesignArt({ d, item = 'sweater' }: { d: Design; item?: Item }) {
    const segs = designSegments(d);
    const dash = styleDash(d.styleId);
    return <div className={'rw-flowerbox rw-place-' + d.placementId} style={{ ...placeStyle(item, d.placementId), '--sz': sizeById(d.sizeId).scale } as React.CSSProperties}>
        <svg viewBox={d.kind === 'garment' ? '0 0 200 203' : '0 0 200 200'}>
            <g filter="url(#rwstitchfx)">
            {segs.map((s, i) => <path key={i} d={s.d} transform={s.tf} fill="none" stroke={s.stroke} strokeWidth={s.w} strokeLinecap="round" pathLength={1} strokeDasharray={dash || undefined} />)}
            </g>
        </svg>
    </div>;
}

// Turn a smoothed freehand drawing into stitch segments the needle can follow.
function pathToSegs(pts: { x: number; y: number }[], threadId: string): Seg[] {
    const hex = (THREADS.find(t => t.id === threadId) || THREADS[0]).hex;
    const segs: Seg[] = [];
    let start = 0, len = 0;
    for (let i = 1; i < pts.length; i++) {
        len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        if (len >= 26 || i === pts.length - 1) {
            const d = pts.slice(start, i + 1).map((q, k) => (k ? 'L' : 'M') + q.x.toFixed(1) + ',' + q.y.toFixed(1)).join(' ');
            segs.push({ d, stroke: hex, w: 4.2, ax: pts[start].x, ay: pts[start].y });
            start = i; len = 0;
        }
    }
    return segs;
}

// Convert an uploaded drawing into rows of short stitch dashes. Approximation:
// works best for dark lines on light paper; light areas drop out, dark runs
// become horizontal stitch rows in the chosen thread color.
async function imageToStitches(file: File, threadId: string): Promise<Seg[]> {
    const hex = (THREADS.find(t => t.id === threadId) || THREADS[0]).hex;
    const url = URL.createObjectURL(file);
    try {
        const img = await new Promise<HTMLImageElement>((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });
        const N = 56;
        const cv = document.createElement('canvas'); cv.width = N; cv.height = N;
        const cx = cv.getContext('2d')!;
        cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, N, N);
        const s = Math.min(N / img.width, N / img.height);
        cx.drawImage(img, (N - img.width * s) / 2, (N - img.height * s) / 2, img.width * s, img.height * s);
        const data = cx.getImageData(0, 0, N, N).data;
        const dark = (x: number, y: number) => { const o = (y * N + x) * 4; return data[o] * .3 + data[o + 1] * .59 + data[o + 2] * .11 < 130 && data[o + 3] > 60; };
        const segs: Seg[] = [];
        const k = 200 / N;
        for (let y = 0; y < N; y += 2) {
            let x = 0;
            while (x < N) {
                while (x < N && !dark(x, y)) x++;
                let x2 = x;
                while (x2 < N && dark(x2, y)) x2++;
                if (x2 - x >= 1) segs.push({ d: `M${(x * k).toFixed(1)},${(y * k).toFixed(1)} L${(x2 * k).toFixed(1)},${(y * k).toFixed(1)}`, stroke: hex, w: 5, ax: x * k, ay: y * k });
                x = x2 + 1;
            }
        }
        return segs.slice(0, 420);
    } finally { URL.revokeObjectURL(url); }
}

// ---------- Your Area (notes 45, 46, 48) ----------
function YourArea({ item, kind, bagId, pantsId, colorId, palette, onKind, onBag, onPants, onColor, threadId, sizeId, placementId, sweaterHex, onThread, onSize, onPlacement, onStitch }: {
    kind: Kind; bagId: Item; pantsId: Item; colorId: string; palette: { id: string; name: string; hex: string }[];
    onKind: (k: Kind) => void; onBag: (b: Item) => void; onPants: (b: Item) => void; onColor: (c: string) => void;
    item: Item; threadId: string; sizeId: string; placementId: string; sweaterHex: string;
    onThread: (v: string) => void; onSize: (v: string) => void; onPlacement: (v: string) => void;
    onStitch: (d: Design) => void;
}) {
    const [mode, setMode] = useState<'draw' | 'upload' | 'garment'>('draw');
    // draw-on-the-sweater state: strokes live in a ref and the live path is
    // updated directly in the DOM, so touch drawing never re-renders (smooth).
    const gStrokes = useRef<{ x: number; y: number }[][]>([]);
    const gCur = useRef<{ x: number; y: number }[] | null>(null);
    const gPathRef = useRef<SVGPathElement>(null);
    const gPadRef = useRef<HTMLDivElement>(null);
    const gMask = useRef<{ d: Uint8ClampedArray; w: number; h: number } | null>(null);
    const [gCount, setGCount] = useState(0);
    const [auto, setAuto] = useState(true);
    const [pts, setPts] = useState<{ x: number; y: number }[]>([]);
    const drawingRef = useRef(false);
    const [committed, setCommitted] = useState(false);
    const [upSegs, setUpSegs] = useState<Seg[] | null>(null);
    const [upErr, setUpErr] = useState('');
    const boxRef = useRef<HTMLDivElement>(null);
    const hex = (THREADS.find(t => t.id === threadId) || THREADS[0]).hex;

    const smooth = (p: { x: number; y: number }[]) => p.map((q, i, arr) => {
        const a = arr[Math.max(0, i - 1)], b = arr[Math.min(arr.length - 1, i + 1)];
        return { x: (a.x + q.x + b.x) / 3, y: (a.y + q.y + b.y) / 3 };
    });
    const toD = (p: { x: number; y: number }[]) => p.map((q, i) => (i ? 'L' : 'M') + q.x.toFixed(1) + ',' + q.y.toFixed(1)).join(' ');
    const addXY = (cx: number, cy: number) => {
        const r = boxRef.current!.getBoundingClientRect();
        const x = (cx - r.left) / r.width * 200, y = (cy - r.top) / r.height * 200;
        if (x < -4 || y < -4 || x > 204 || y > 204) return;
        setPts(prev => {
            const l = prev[prev.length - 1];
            if (l && Math.hypot(x - l.x, y - l.y) < 2.2) return prev;
            return [...prev, { x, y }];
        });
    };
    const addPoint = (e: React.PointerEvent) => addXY(e.clientX, e.clientY);
    const dBegin = (cx: number, cy: number) => { drawingRef.current = true; setCommitted(false); setPts([]); addXY(cx, cy); };
    const dMove = (cx: number, cy: number) => { if (drawingRef.current) addXY(cx, cy); };
    const dEnd = () => { drawingRef.current = false; };

    const gSmooth = smooth;
    const gRepaint = () => {
        const el = gPathRef.current; if (!el) return;
        const all = gCur.current ? [...gStrokes.current, gCur.current] : gStrokes.current;
        el.setAttribute('d', all.map(st => st.length > 1 ? toD(st) : st.length === 1 ? `M${st[0].x.toFixed(1)},${st[0].y.toFixed(1)} l0.1,0` : '').join(' '));
    };
    const onSweaterLoad = (img: HTMLImageElement) => {
        try {
            const cv = document.createElement('canvas'); cv.width = 100; cv.height = 102;
            const cx = cv.getContext('2d')!; cx.drawImage(img, 0, 0, 100, 102);
            gMask.current = { d: cx.getImageData(0, 0, 100, 102).data, w: 100, h: 102 };
        } catch { gMask.current = null; }
    };
    const gOnGarment = (x: number, y: number) => {
        const m = gMask.current; if (!m) return true;
        const ix = Math.min(m.w - 1, Math.max(0, Math.round(x / 200 * m.w))), iy = Math.min(m.h - 1, Math.max(0, Math.round(y / 203 * m.h)));
        return m.d[(iy * m.w + ix) * 4 + 3] > 40;
    };
    const gPoint = (e: React.PointerEvent) => {
        const r = gPadRef.current!.getBoundingClientRect();
        return { x: (e.clientX - r.left) / r.width * 200, y: (e.clientY - r.top) / r.height * 203 };
    };
    const gPointXY = (cx: number, cy: number) => {
        const r = gPadRef.current!.getBoundingClientRect();
        return { x: (cx - r.left) / r.width * 200, y: (cy - r.top) / r.height * 203 };
    };
    const gBeginXY = (cx: number, cy: number) => { const q = gPointXY(cx, cy); gCur.current = gOnGarment(q.x, q.y) ? [q] : []; gRepaint(); };
    const gMoveXY = (cx: number, cy: number) => {
        const cur = gCur.current; if (!cur) return;
        const q = gPointXY(cx, cy); if (!gOnGarment(q.x, q.y)) return;
        const l = cur[cur.length - 1]; if (l && Math.hypot(q.x - l.x, q.y - l.y) < 2.2) return;
        cur.push(q); gRepaint();
    };
    const gEnd = () => { const c = gCur.current; gCur.current = null; if (c && c.length > 1) { gStrokes.current.push(gSmooth(c)); setGCount(gStrokes.current.length); } gRepaint(); };
    const hnd = useRef<Record<string, (...a: number[]) => void>>({});
    hnd.current = { dBegin, dMove, dEnd, gBeginXY, gMoveXY, gEnd };
    useEffect(() => {
        // Touch is handled with raw touch events: pointer events get cancelled the moment an in-app browser
        // starts to pan the page, which left a dot instead of a line. Touch events keep arriving.
        const stop = (ev: Event) => { if (ev.cancelable) ev.preventDefault(); };
        const wire = (el: HTMLElement | null, b: string, m: string, e: string) => {
            if (!el) return () => { /* none */ };
            const ts = (ev: TouchEvent) => { stop(ev); const t = ev.changedTouches[0]; if (t) hnd.current[b](t.clientX, t.clientY); };
            const tm = (ev: TouchEvent) => { stop(ev); for (let i = 0; i < ev.changedTouches.length; i++) { const t = ev.changedTouches[i]; hnd.current[m](t.clientX, t.clientY); } };
            const te = (ev: TouchEvent) => { stop(ev); hnd.current[e](); };
            el.addEventListener('touchstart', ts, { passive: false }); el.addEventListener('touchmove', tm, { passive: false });
            el.addEventListener('touchend', te, { passive: false }); el.addEventListener('touchcancel', te, { passive: false });
            el.addEventListener('contextmenu', stop);
            return () => { el.removeEventListener('touchstart', ts); el.removeEventListener('touchmove', tm); el.removeEventListener('touchend', te); el.removeEventListener('touchcancel', te); el.removeEventListener('contextmenu', stop); };
        };
        const u1 = wire(boxRef.current, 'dBegin', 'dMove', 'dEnd');
        const u2 = wire(gPadRef.current, 'gBeginXY', 'gMoveXY', 'gEnd');
        return () => { u1(); u2(); };
    }, [mode]);
    const gMove = (e: React.PointerEvent) => {
        if (e.pointerType === 'touch') return;
        const cur = gCur.current; if (!cur) return;
        const evs = (e.nativeEvent as PointerEvent).getCoalescedEvents ? (e.nativeEvent as PointerEvent).getCoalescedEvents() : [];
        const list = evs.length ? evs : [e.nativeEvent as PointerEvent];
        const r = gPadRef.current!.getBoundingClientRect();
        let changed = false;
        for (const ev of list) {
            const x = (ev.clientX - r.left) / r.width * 200, y = (ev.clientY - r.top) / r.height * 203;
            if (!gOnGarment(x, y)) continue;
            const l = cur[cur.length - 1];
            if (l && Math.hypot(x - l.x, y - l.y) < 2.2) continue;
            cur.push({ x, y }); changed = true;
        }
        if (changed) gRepaint();
    };
    const drawnD = pts.length > 1 ? toD(smooth(pts)) : '';
    const readyDraw = pts.length > 4;
    const readyUp = !!upSegs && upSegs.length > 0;
    const pieceWord = item === 'sweater' ? 'sweater' : item === 'pants' || item === 'jeans' || item === 'trousers' ? 'pants' : 'bag';
    const pieceName = item === 'sweater' ? 'Sweater' : item === 'pants' ? 'Knit pants' : item === 'jeans' ? 'Jeans' : item === 'trousers' ? 'Cloth trousers' : item === 'denimbag' ? 'Denim bag' : item === 'tote' ? 'Knit tote' : item === 'crossbody' ? 'Knit crossbody' : item === 'small' ? 'Small knit bag' : 'Canvas tote';
    const liveSegs = mode === 'draw' && readyDraw ? pathToSegs(smooth(pts), threadId) : mode === 'upload' && upSegs && upSegs.length ? upSegs : null;
    const liveDesign: Design | null = liveSegs ? { kind: mode === 'draw' ? 'drawn' : 'upload', flowerId: '', styleId: mode === 'draw' ? 'running' : 'satin', threadId, placementId: mode === 'draw' ? DRAW_PLACE : placementId, sizeId: mode === 'draw' ? DRAW_SIZE : sizeId, segs: liveSegs } : null;
    const ready = mode === 'draw' ? readyDraw : mode === 'garment' ? gCount > 0 : readyUp;

    const threadPicker = <>
        <p className="rw-p rw-picklabel">Thread color</p>
        <div className="rw-swatches">
            {THREADS.map(t => <button key={t.id} className={'rw-swatch' + (t.id === threadId ? ' here' : '')} style={{ background: t.hex }} aria-label={t.name} title={t.name} onClick={() => onThread(t.id)} />)}
        </div>
    </>;
    const pickers = <>
        {threadPicker}
        {mode !== 'draw' && <PlaceSize item={item} hex={sweaterHex} placementId={placementId} sizeId={sizeId} onPlace={onPlacement} onSize={onSize} />}
    </>;

    const subsL = kind === 'bag' ? BAGS : kind === 'pants' ? PANTS : null;
    const [choosing, setChoosing] = useState(false);
    const kindName = (KINDS.find(k => k.id === kind) || KINDS[0]).name;
    const switcher = <div className="rw-switcher">
        {choosing ? <>
            <p className="rw-p rw-picklabel">Pick a type</p>
            <div className="rw-modetabs">
                {KINDS.map(k => <button key={k.id} className={'rw-stylecard rw-mini' + (k.id === kind ? ' here' : '')} onClick={() => { if (k.id !== kind) onKind(k.id); setChoosing(false); }}>{k.name}</button>)}
            </div>
        </> : <>
            <div className="rw-typebar2">
                <button type="button" className="rw-backchip" onClick={() => setChoosing(true)} aria-label="Change type of piece">‹ Change type</button>
                <b>{kindName}</b>
            </div>
            {subsL && <div className={'rw-modetabs rw-subtabs' + (subsL.length === 4 ? ' rw-sub4' : '')}>
                {subsL.map(b => <button key={b.id} className={'rw-stylecard rw-mini' + (b.id === item ? ' here' : '')} onClick={() => (kind === 'bag' ? onBag : onPants)(b.id)}>{b.name}</button>)}
            </div>}
        </>}
        <div className="rw-swatches">
            {palette.map(c => <button key={c.id} className={'rw-swatch' + (c.id === colorId ? ' here' : '')} style={{ background: c.hex }} aria-label={c.name} title={c.name} onClick={() => onColor(c.id)} />)}
        </div>
    </div>;

    return <>
        {switcher}
        <div className="rw-yourpiece">
            <div className={'rw-stitchstage rw-yourpiecestage' + (item !== 'sweater' ? ' rw-photoprod' : '')}>
                <ProductArt item={item} hex={sweaterHex} />
                {liveDesign && <DesignArt d={liveDesign} item={item} />}
            </div>
            <span>Your piece: <b>{pieceName}</b>{liveDesign ? <><br />Your drawing, live, on the {pieceWord}</> : null}</span>
        </div>
        <div className="rw-modetabs">
            <button className={'rw-stylecard rw-mini' + (mode === 'draw' ? ' here' : '')} onClick={() => setMode('draw')}>Draw it</button>
            <button className={'rw-stylecard rw-mini' + (mode === 'garment' ? ' here' : '')} onClick={() => setMode('garment')}>{'Draw on the ' + pieceWord}</button>
            <button className={'rw-stylecard rw-mini' + (mode === 'upload' ? ' here' : '')} onClick={() => setMode('upload')}>Upload a drawing</button>
        </div>
        {mode === 'garment' ? <>
            <div ref={gPadRef} className="rw-garmentpad"
                onPointerDown={(e) => { if (e.pointerType === 'touch') return; try { (e.currentTarget as Element).setPointerCapture(e.pointerId); } catch { /* noop */ } const q = gPoint(e); gCur.current = gOnGarment(q.x, q.y) ? [q] : []; gRepaint(); }}
                onPointerMove={gMove}
                onPointerUp={(e) => { if (e.pointerType === 'touch') return; const c = gCur.current; gCur.current = null; if (c && c.length > 1) { gStrokes.current.push(gSmooth(c)); setGCount(gStrokes.current.length); } gRepaint(); }}
                onPointerCancel={(e) => { if (e.pointerType === 'touch') return; gCur.current = null; gRepaint(); }}>
                <ProductArt item={item} hex={sweaterHex} onLoadImg={onSweaterLoad} />
                <svg viewBox="0 0 200 203" className="rw-garmentsvg">
                    <path ref={gPathRef} d="" fill="none" stroke={hex} strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="7 5" />
                </svg>
                {!gCount && <span className="rw-drawhint rw-garmenthint">{item === 'sweater' ? 'Draw right on the sweater, sleeves too' : 'Draw right on the ' + pieceWord}</span>}
            </div>
            <div className="rw-drawtools">
                <button className="rw-btn rw-mini rw-ghostbtn" disabled={!gCount} onClick={() => { gStrokes.current.pop(); setGCount(gStrokes.current.length); gRepaint(); }}>Undo</button>
                <button className="rw-btn rw-mini rw-ghostbtn" disabled={!gCount} onClick={() => { gStrokes.current = []; setGCount(0); gRepaint(); }}>Clear</button>
            </div>
            <p className="rw-p">Move your finger or mouse over the {pieceWord} and draw where you want it. Lift to start a new line. Every line is stitched exactly where you drew it.</p>
            {threadPicker}
        </> : mode === 'draw' ? <>
            <div ref={boxRef} className="rw-drawpad"
                onPointerDown={(e) => { if (e.pointerType === 'touch') return; try { (e.currentTarget as Element).setPointerCapture(e.pointerId); } catch { /* noop */ } drawingRef.current = true; setCommitted(false); setPts([]); addPoint(e); }}
                onPointerMove={(e) => { if (e.pointerType !== 'touch' && drawingRef.current) addPoint(e); }}
                onPointerUp={(e) => { if (e.pointerType !== 'touch') drawingRef.current = false; }}
                onPointerCancel={(e) => { if (e.pointerType !== 'touch') drawingRef.current = false; }}>
                <svg viewBox="0 0 200 200">
                    {drawnD && (auto || committed
                        ? <path d={drawnD} fill="none" stroke={hex} strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="7 5" />
                        : <path d={drawnD} fill="none" stroke="#a89b90" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />)}
                </svg>
                {!pts.length && <span className="rw-drawhint">Draw here with your finger or mouse</span>}
            </div>
            <div className="rw-drawtools">
                <button className={'rw-stylecard rw-mini' + (auto ? ' here' : '')} onClick={() => setAuto(a => !a)}>Auto live: {auto ? 'ON' : 'OFF'}</button>
                {!auto && <button className="rw-btn rw-mini" disabled={!readyDraw} onClick={() => setCommitted(true)}>Stitch it</button>}
                <button className="rw-btn rw-mini rw-ghostbtn" onClick={() => { setPts([]); setCommitted(false); }}>Clear</button>
            </div>
            <p className="rw-p">{auto ? 'Your line is stitched in thread as you draw, and we smooth it gently.' : 'Draw first; nothing is stitched until you press Stitch it.'}</p>
        </> : <>
            <div className="rw-drawtools">
                <label className="rw-btn rw-mini rw-uploadbtn">Choose an image
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => {
                        const f = e.target.files && e.target.files[0];
                        if (!f) return;
                        setUpErr(''); setUpSegs(null);
                        imageToStitches(f, threadId).then(sg => { if (!sg.length) setUpErr('Could not find dark lines in that image. Try a drawing with dark lines on light paper.'); else setUpSegs(sg); }).catch(() => setUpErr('Could not read that image.'));
                    }} />
                </label>
            </div>
            {upSegs && <div className="rw-uppreview"><svg viewBox="0 0 200 200">
                {upSegs.map((s, i) => <path key={i} d={s.d} fill="none" stroke={hex} strokeWidth={s.w} strokeLinecap="round" />)}
            </svg></div>}
            {upErr && <p className="rw-p">{upErr}</p>}
            <p className="rw-p">We read the dark lines of your drawing and lay them down as rows of stitching. Dark lines on light paper work best.</p>
        </>}
        {mode !== 'garment' && pickers}
        <button type="button" className={'rw-btn rw-big' + (mode === 'upload' ? ' rw-sticky' : '')} disabled={!ready} onClick={() => {
            ensureAudio();
            if (mode === 'garment') onStitch({ kind: 'garment', flowerId: '', styleId: 'running', threadId, placementId: 'garment', sizeId: 'medium', segs: gStrokes.current.flatMap(st => pathToSegs(st, threadId)) });
            else if (mode === 'draw') onStitch({ kind: 'drawn', flowerId: '', styleId: 'running', threadId, placementId: DRAW_PLACE, sizeId: DRAW_SIZE, segs: pathToSegs(smooth(pts), threadId) });
            else onStitch({ kind: 'upload', flowerId: '', styleId: 'satin', threadId, placementId, sizeId, segs: upSegs || [] });
        }}>{'Stitch it on the ' + pieceWord}</button>
    </>;
}

// ---------- stitch step ----------
function Stitch({ item = 'sweater', hex, design, prior, muted, onMute, onDone }: { item?: Item; hex: string; design: Design; prior: Design[]; muted: boolean; onMute: () => void; onDone: () => void }) {
    const segs = designSegments(design);
    const dash = styleDash(design.styleId);
    // flowers stitch at a stately pace; many-segment custom art stitches faster
    const segDur = design.kind === 'upload' ? 26 : (design.kind === 'drawn' || design.kind === 'garment') ? 110 : 460;
    const [idx, setIdx] = useState(0);
    const [prog, setProg] = useState(0);
    const done = idx >= segs.length;
    const mutedRef = useRef(muted);
    mutedRef.current = muted;
    const pathRefs = useRef<(SVGPathElement | null)[]>([]);
    const [np, setNp] = useState<{ x: number; y: number; a: number } | null>(null);

    useEffect(() => {
        if (done) return;
        let raf = 0;
        const t0 = performance.now();
        const DUR = segDur;
        const tick = (t: number) => {
            const p = Math.min(1, (t - t0) / DUR);
            setProg(p);
            const el = pathRefs.current[idx];
            if (el) {
                const L = el.getTotalLength();
                const pt = el.getPointAtLength(p * L);
                const pt2 = el.getPointAtLength(Math.min(L, p * L + 1.5));
                setNp({ x: pt.x, y: pt.y, a: Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI });
            }
            if (p < 1) {
                raf = requestAnimationFrame(tick);
            } else {
                if (!mutedRef.current && (segDur > 100 || idx % 4 === 0)) stitchClick();
                setIdx(v => v + 1);
                setProg(0);
            }
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [idx, done]);

    const cur = segs[Math.min(idx, segs.length - 1)];
    return <div className="rw-stitchwrap">
        <button className="rw-mute" onClick={onMute}>{muted ? 'Unmute' : 'Mute'}</button>
        <div className={'rw-stitchstage' + (item !== 'sweater' ? ' rw-photoprod' : '')}>
            <ProductArt item={item} hex={hex} />
            {prior.map((d, i) => <DesignArt key={i} d={d} item={item} />)}
            <div className={'rw-flowerbox rw-place-' + design.placementId} style={{ ...placeStyle(item, design.placementId), '--sz': sizeById(design.sizeId).scale } as React.CSSProperties}>
                <svg viewBox={design.kind === 'garment' ? '0 0 200 203' : '0 0 200 200'}>
                    <g filter="url(#rwstitchfx)">
                    {segs.map((sg, i) => {
                        const cls = i < idx ? 'done' : i === idx ? 'active' : 'todo';
                        return <g key={i} transform={sg.tf}>
                            <path
                                ref={el => { pathRefs.current[i] = el; }}
                                d={sg.d} fill="none" stroke={sg.stroke} strokeWidth={sg.w} strokeLinecap="round"
                                pathLength={1}
                                strokeDasharray={cls === 'done' ? dash : cls === 'active' ? `${prog} 1` : '0 1'}
                                className={'rw-seg2 ' + cls}
                            />
                            {i === idx && np && !done && <g className="rw-needleG" transform={`translate(${np.x} ${np.y}) rotate(${np.a}) scale(1.6)`}>
                                <path d="M0,-1.7 L-30,-0.7 Q-34.5,0 -30,0.7 L0,1.7 Q2.6,0 0,-1.7 Z" fill="#d7dce1" stroke="#969ca3" strokeWidth={0.5} />
                                <ellipse cx={-5} cy={0} rx={1.7} ry={1.05} fill="none" stroke="#7f858c" strokeWidth={0.7} />
                                <path className="rw-needle-thread" d="M-5,0 C-17,-12 -25,-8 -33,-21" fill="none" stroke={cur.stroke} strokeWidth={1.7} strokeLinecap="round" />
                            </g>}
                        </g>;
                    })}
                    </g>
                </svg>
            </div>
        </div>
        <div className="rw-stitchbar">
            {done
                ? <button className="rw-btn" onClick={onDone}>Finish</button>
                : <div className="rw-stitchlabel">Stitching the {designLabel(design)}... {idx} of {segs.length}</div>}
        </div>
    </div>;
}

// ---------- app ----------
const STEPS = ['intro', 'home', 'about', 'area', 'product', 'engrave', 'make', 'sweater', 'flower', 'stitch', 'done'];
const IS_SSR = typeof window === 'undefined';

// Shared SVG filter defs, mounted once so every stage can use them.
function RwDefs() {
    return <svg aria-hidden width={0} height={0} style={{ position: 'absolute' }}>
        <defs>
            <pattern id="rwknit" width="9" height="8" patternUnits="userSpaceOnUse">
                <path d="M1,1 L4.5,6.5 L8,1" fill="none" stroke="#000" strokeOpacity=".11" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" transform="translate(.9 .9)" />
                <path d="M1,1 L4.5,6.5 L8,1" fill="none" stroke="#fff" strokeOpacity=".17" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </pattern>
            <pattern id="rwribs" width="6" height="8" patternUnits="userSpaceOnUse">
                <path d="M1.5,0 L1.5,8" stroke="#000" strokeOpacity=".2" strokeWidth="1.8" />
                <path d="M4.5,0 L4.5,8" stroke="#fff" strokeOpacity=".22" strokeWidth="1.8" />
            </pattern>
            <linearGradient id="rwshade" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity=".16" />
                <stop offset=".55" stopColor="#000" stopOpacity="0" />
                <stop offset="1" stopColor="#000" stopOpacity=".2" />
            </linearGradient>
            <filter id="rwfelt" x="-15%" y="-15%" width="130%" height="130%">
                <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves={3} seed={7} result="warp" />
                <feDisplacementMap in="SourceGraphic" in2="warp" scale={4.5} result="shape" />
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={11} result="fibers" />
                <feColorMatrix in="fibers" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.22 0.22 0.22 0 0" result="speck" />
                <feComposite in="speck" in2="shape" operator="in" result="grain" />
                <feMerge><feMergeNode in="shape" /><feMergeNode in="grain" /></feMerge>
            </filter>
            <filter id="rwstitchfx" x="-20%" y="-20%" width="140%" height="140%">
                <feTurbulence type="fractalNoise" baseFrequency="0.045 0.12" numOctaves={2} seed={4} result="w" />
                <feDisplacementMap in="SourceGraphic" in2="w" scale={7} result="warped" />
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} result="fib" />
                <feColorMatrix in="fib" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.26 0.26 0.26 0 0" result="spk" />
                <feComposite in="spk" in2="warped" operator="in" result="grain" />
                <feMerge><feMergeNode in="warped" /><feMergeNode in="grain" /></feMerge>
            </filter>
        </defs>
    </svg>;
}

// ---------- photo sweater (real knit photo, color graded in code) ----------
// Real photo of a knitted sweater (free Unsplash photo, cropped to remove its
// hanger), recolored live per mood with a CSS color grade. Embroidery stays
// code-drawn on top.
const SWEATER_PHOTOS: Record<string, string> = {
    cream: sweaterCream,
    pink: sweaterPink,
    green: sweaterGreen,
    burgundy: sweaterBurgundy,
    camel: sweaterCamel,
    charcoal: sweaterCharcoal,
};
// Colour swaps never blank the piece: the new photo is loaded and decoded first, the old
// one stays on screen, then it fades out over the new one.
function FadeImg({ src, className, alt, onLoadImg }: { src: string; className?: string; alt: string; onLoadImg?: (img: HTMLImageElement) => void }) {
    const [cur, setCur] = useState(src);
    const [ghost, setGhost] = useState<string | null>(null);
    const curRef = useRef(src);
    useEffect(() => {
        if (src === curRef.current) return;
        let dead = false;
        const im = new Image();
        im.src = src;
        const go = () => {
            if (dead) return;
            setGhost(curRef.current); curRef.current = src; setCur(src);
            window.setTimeout(() => { if (!dead) setGhost(null); }, 450);
        };
        (im.decode ? im.decode() : Promise.resolve()).then(go, go);
        return () => { dead = true; };
    }, [src]);
    return <>
        <img className={className} src={cur} alt={alt} draggable={false} onLoad={onLoadImg ? (e) => onLoadImg(e.currentTarget) : undefined} />
        {ghost && <img key={ghost} className={(className || '') + ' rw-ghost'} src={ghost} alt="" aria-hidden="true" draggable={false} />}
    </>;
}
function preloadAll(item: Item) {
    const m = item === 'sweater' ? SWEATER_PHOTOS : PRODUCT_PHOTOS[item];
    Object.values(m || {}).forEach(u => { const i = new Image(); i.src = u as string; });
}
function SweaterArt({ hex, onLoadImg }: { hex: string; onLoadImg?: (img: HTMLImageElement) => void }) {
    const id = (COLORS.find(c => c.hex === hex) || COLORS[0]).id;
    return <FadeImg className="rw-sweaterart" src={SWEATER_PHOTOS[id] || sweaterCream} alt="Knitted Ruwaid sweater" onLoadImg={onLoadImg} />;
}


// ---------- products: sweater, bags, pants (knit / tricot) ----------
// Sweater uses real knit photos. Bags and pants are drawn in code (no photos
// were available for free): flat knit silhouettes with a stitched-V texture,
// colored live from the same palette.
type Item = 'sweater' | 'tote' | 'crossbody' | 'small' | 'canvas' | 'denimbag' | 'pants' | 'jeans' | 'trousers';
type Kind = 'sweater' | 'bag' | 'pants';
const KINDS: { id: Kind; name: string }[] = [{ id: 'sweater', name: 'Sweater' }, { id: 'bag', name: 'Bag' }, { id: 'pants', name: 'Pants' }];
const BAGS: { id: Item; name: string }[] = [{ id: 'tote', name: 'Knit tote' }, { id: 'small', name: 'Small bag' }, { id: 'canvas', name: 'Canvas tote' }, { id: 'denimbag', name: 'Denim bag' }];
const PANTS: { id: Item; name: string }[] = [{ id: 'pants', name: 'Knit pants' }, { id: 'jeans', name: 'Jeans' }, { id: 'trousers', name: 'Trousers' }];
const DENIM = [
    { id: 'dlight', name: 'Light wash', hex: '#9DB8D3' },
    { id: 'dblue', name: 'Blue denim', hex: '#6C8FB8' },
    { id: 'dindigo', name: 'Indigo', hex: '#34507A' },
    { id: 'dblack', name: 'Black denim', hex: '#2E2E32' },
    { id: 'dgrey', name: 'Grey denim', hex: '#8B9096' },
    { id: 'turquoise', name: 'Turquoise', hex: '#2FA8A8' },
];
const BAG_COLORS = [...COLORS, { id: 'turquoise', name: 'Turquoise', hex: '#2BA6A0' }];
const TROUSER_COLORS = [
    { id: 'cream', name: 'Cream', hex: '#EFE6D2' },
    { id: 'stone', name: 'Stone', hex: '#CDBFA6' },
    { id: 'olive', name: 'Olive', hex: '#7A7F5A' },
    { id: 'navy', name: 'Navy', hex: '#2F3B52' },
    { id: 'black', name: 'Black', hex: '#2B2B2E' },
    { id: 'taupe', name: 'Taupe', hex: '#8C7B6B' },
];
const paletteFor = (item: Item) => item === 'jeans' || item === 'denimbag' ? DENIM : item === 'trousers' ? TROUSER_COLORS : (item === 'tote' || item === 'crossbody' || item === 'small' || item === 'canvas') ? BAG_COLORS : COLORS;
type Place = { id: string; name: string; phrase: string; box?: [number, number, number] };
const PLACES: Record<Item, Place[]> = {
    sweater: PLACEMENTS,
    tote: [
        { id: 'chest', name: 'Centre front', phrase: 'on the centre front', box: [37, 52, 26] },
        { id: 'lshoulder', name: 'Upper left', phrase: 'on the upper left', box: [22, 46, 20] },
        { id: 'rshoulder', name: 'Upper right', phrase: 'on the upper right', box: [58, 46, 20] },
        { id: 'hem', name: 'Near the bottom', phrase: 'near the bottom', box: [41, 74, 18] },
    ],
    crossbody: [
        { id: 'chest', name: 'Centre front', phrase: 'on the centre front', box: [41, 76, 18] },
        { id: 'lshoulder', name: 'Front left', phrase: 'on the front left', box: [29, 70, 14] },
        { id: 'rshoulder', name: 'Front right', phrase: 'on the front right', box: [57, 70, 14] },
        { id: 'hem', name: 'On the flap', phrase: 'on the flap', box: [41, 60, 18] },
    ],
    small: [
        { id: 'chest', name: 'Centre front', phrase: 'on the centre front', box: [47, 40, 22] },
        { id: 'lshoulder', name: 'Left side', phrase: 'on the left side', box: [27, 40, 18] },
        { id: 'rshoulder', name: 'Right side', phrase: 'on the right side', box: [71, 40, 18] },
    ],
    canvas: [
        { id: 'chest', name: 'Centre front', phrase: 'on the centre front', box: [36, 55, 28] },
        { id: 'lshoulder', name: 'Upper left', phrase: 'on the upper left', box: [25, 45, 20] },
        { id: 'rshoulder', name: 'Upper right', phrase: 'on the upper right', box: [55, 45, 20] },
        { id: 'hem', name: 'Near the bottom', phrase: 'near the bottom', box: [41, 76, 18] },
    ],
    denimbag: [
        { id: 'chest', name: 'Centre front', phrase: 'on the centre front', box: [37, 60, 26] },
        { id: 'lshoulder', name: 'Upper left', phrase: 'on the upper left', box: [26, 52, 18] },
        { id: 'rshoulder', name: 'Upper right', phrase: 'on the upper right', box: [56, 52, 18] },
        { id: 'hem', name: 'Near the bottom', phrase: 'near the bottom', box: [41, 80, 18] },
    ],
    trousers: [
        { id: 'chest', name: 'Left thigh', phrase: 'on the left thigh', box: [32, 28, 14] },
        { id: 'lshoulder', name: 'Right thigh', phrase: 'on the right thigh', box: [54, 28, 14] },
        { id: 'rshoulder', name: 'Left knee', phrase: 'on the left knee', box: [30, 58, 14] },
        { id: 'hem', name: 'Right knee', phrase: 'on the right knee', box: [56, 58, 14] },
    ],
    jeans: [
        { id: 'chest', name: 'Left thigh', phrase: 'on the left thigh', box: [31, 28, 16] },
        { id: 'lshoulder', name: 'Right thigh', phrase: 'on the right thigh', box: [53, 28, 16] },
        { id: 'rshoulder', name: 'Left knee', phrase: 'on the left knee', box: [31, 52, 15] },
        { id: 'hem', name: 'Right knee', phrase: 'on the right knee', box: [54, 52, 15] },
    ],
    pants: [
        { id: 'chest', name: 'Left thigh', phrase: 'on the left thigh', box: [30, 26, 15] },
        { id: 'lshoulder', name: 'Right thigh', phrase: 'on the right thigh', box: [55, 26, 15] },
        { id: 'rshoulder', name: 'Left knee', phrase: 'on the left knee', box: [30, 56, 15] },
        { id: 'hem', name: 'Right knee', phrase: 'on the right knee', box: [55, 56, 15] },
    ],
};
const placesFor = (item: Item) => PLACES[item];
const placeById = (item: Item, id: string) => placesFor(item).find(p => p.id === id) || placesFor(item)[0];
const placeStyle = (item: Item, id: string): React.CSSProperties | undefined => {
    if (id === 'garment') return { left: 0, top: 0, width: '100%' };
    const b = placeById(item, id).box;
    return b ? { left: b[0] + '%', top: b[1] + '%', width: b[2] + '%' } : undefined;
};
const itemNoun = (item: Item) => item === 'tote' ? 'knit tote bag' : item === 'crossbody' ? 'knit crossbody bag' : item === 'small' ? 'small knit bag' : item === 'canvas' ? 'canvas tote bag' : item === 'denimbag' ? 'denim bag' : item === 'trousers' ? 'cloth trousers' : item === 'jeans' ? 'jeans' : item === 'pants' ? 'knit pants' : 'sweater';
const PRODUCT_PHOTOS: Record<string, Record<string, string>> = {
    tote: { turquoise: toteTurquoise, cream: toteCream, pink: totePink, green: toteGreen, burgundy: toteBurgundy, camel: toteCamel, charcoal: toteCharcoal },
    crossbody: { turquoise: crossbodyTurquoise, cream: crossbodyCream, pink: crossbodyPink, green: crossbodyGreen, burgundy: crossbodyBurgundy, camel: crossbodyCamel, charcoal: crossbodyCharcoal },
    small: { turquoise: smallTurquoise, cream: smallCream, pink: smallPink, green: smallGreen, burgundy: smallBurgundy, camel: smallCamel, charcoal: smallCharcoal },
    canvas: { cream: canvasCream, pink: canvasPink, green: canvasGreen, burgundy: canvasBurgundy, camel: canvasCamel, charcoal: canvasCharcoal, turquoise: canvasTurquoise },
    trousers: { cream: trousersCream, stone: trousersStone, olive: trousersOlive, navy: trousersNavy, black: trousersBlack, taupe: trousersTaupe },
    denimbag: { dlight: denimbagDlight, dblue: denimbagDblue, dindigo: denimbagDindigo, dblack: denimbagDblack, dgrey: denimbagDgrey, turquoise: denimbagTurquoise },
    jeans: { dlight: jeansDlight, dblue: jeansDblue, dindigo: jeansDindigo, dblack: jeansDblack, dgrey: jeansDgrey, turquoise: jeansTurquoise },
    pants: { cream: pantsCream, pink: pantsPink, green: pantsGreen, burgundy: pantsBurgundy, camel: pantsCamel, charcoal: pantsCharcoal },
};
// Bags and pants are photo-quality product images (AI-generated, cut out and
// recolored per mood exactly like the sweater photo).
function ProductArt({ item, hex, className = 'rw-sweaterart', onLoadImg }: { item: Item; hex: string; className?: string; hang?: boolean; onLoadImg?: (img: HTMLImageElement) => void }) {
    if (item === 'sweater') return <SweaterArt hex={hex} onLoadImg={onLoadImg} />;
    const id = (paletteFor(item).find(c => c.hex === hex) || paletteFor(item)[0]).id;
    return <FadeImg className={className} src={PRODUCT_PHOTOS[item][id]} alt={'Ruwaid ' + itemNoun(item)} onLoadImg={onLoadImg} />;
}
function ProductIcon({ item, placeId }: { item: Item; placeId: string }) {
    const b = placeById(item, placeId).box;
    if (item === 'sweater' || !b) return null;
    return <div className="rw-pricon">
        <img src={PRODUCT_PHOTOS[item][paletteFor(item)[0].id]} alt="" draggable={false} />
        <i style={{ left: (b[0] + b[2] / 2) + '%', top: (b[1] + b[2] / 2 * 1000 / 1015) + '%', width: Math.max(14, b[2] * 0.9) + '%' }} />
    </div>;
}

// One compact control: tap a spot on the piece itself, pick a size with small chips.
function PlaceSize({ item, hex, placementId, sizeId, onPlace, onSize }: { item: Item; hex: string; placementId: string; sizeId: string; onPlace: (id: string) => void; onSize: (id: string) => void }) {
    const places = placesFor(item);
    const cur = places.find(p => p.id === placementId) || places[0];
    return <div className="rw-placesize">
        <div className={'rw-stitchstage rw-pspot' + (item !== 'sweater' ? ' rw-photoprod' : '')}>
            <ProductArt item={item} hex={hex} />
            {places.map(pl => <button key={pl.id} type="button" aria-label={pl.name} title={pl.name}
                className={'rw-flowerbox rw-spot rw-place-' + pl.id + (pl.id === cur.id ? ' here' : '')}
                style={{ ...placeStyle(item, pl.id), '--sz': pl.id === cur.id ? sizeById(sizeId).scale : 0.55 } as React.CSSProperties}
                onClick={() => onPlace(pl.id)} />)}
        </div>
        <div className="rw-pscol">
            <p className="rw-p rw-picklabel">Tap a spot</p>
            <p className="rw-pscap">{cur.name}</p>
            <p className="rw-p rw-picklabel">Size</p>
            <div className="rw-chips">
                {SIZES.map(z => <button key={z.id} type="button" className={'rw-chip' + (z.id === sizeId ? ' here' : '')} onClick={() => onSize(z.id)}>{z.name}</button>)}
            </div>
        </div>
    </div>;
}

function PlacePicker({ item, placementId, onPick }: { item: Item; placementId: string; onPick: (id: string) => void }) {
    return <div className="rw-stylegrid">
        {placesFor(item).map(pl => <button key={pl.id} className={'rw-stylecard' + (pl.id === placementId ? ' here' : '')} onClick={() => onPick(pl.id)}>
            {item === 'sweater'
                ? <svg viewBox="0 0 60 76" aria-hidden="true">
                    <path d="M22,8 L14,12 C8,16 6,22 8,30 L10,68 L50,68 L52,30 C54,22 52,16 46,12 L38,8 C36,14 24,14 22,8 Z" fill="none" stroke="#3A2E35" strokeWidth="2.4" strokeLinejoin="round" />
                    <circle cx={pl.id === 'chest' ? 30 : pl.id === 'lshoulder' ? 15 : pl.id === 'rshoulder' ? 45 : 30} cy={pl.id === 'hem' ? 56 : pl.id === 'chest' ? 34 : 22} r="4.5" fill="#E8736A" />
                </svg>
                : <ProductIcon item={item} placeId={pl.id} />}
            <span>{pl.name}</span>
        </button>)}
    </div>;
}

// First step of the journey: what are we making?
function ProductStep({ kind, bag, pants, onKind, onBag, onPants, onContinue, only, title = 'What shall we make?', cta = 'Continue' }: { kind: Kind; bag: Item; pants: Item; onKind: (k: Kind) => void; onBag: (b: Item) => void; onPants: (b: Item) => void; onContinue: () => void; only?: Kind[]; title?: string; cta?: string }) {
    const [picked, setPicked] = useState(false);
    const [subChosen, setSubChosen] = useState(false);
    const thumbSrc = (it: Item) => it === 'sweater' ? SWEATER_PHOTOS.pink : PRODUCT_PHOTOS[it][it === 'jeans' ? 'dblue' : it === 'trousers' ? 'stone' : BAG_ITEMS.includes(it as string) ? 'turquoise' : 'pink'];
    const kindThumb = (k: Kind): Item => k === 'sweater' ? 'sweater' : k === 'bag' ? 'tote' : 'pants';
    const subs = kind === 'bag' ? BAGS : kind === 'pants' ? PANTS : null;
    const cur = kind === 'bag' ? bag : pants;
    const ready = picked && (!subs || subChosen);
    return <div className="rw-prodstep">
        <h1 className="rw-h1">{title}</h1>
        <div className="rw-prodgrid">
            {KINDS.filter(k => !only || only.includes(k.id)).map(k => <button key={k.id} className={'rw-flowercard rw-prodcard' + (picked && k.id === kind ? ' here' : '')} onClick={() => { setPicked(true); if (k.id !== kind) setSubChosen(false); onKind(k.id); }}>
                <img className="rw-prodart" src={thumbSrc(kindThumb(k.id))} alt="" draggable={false} />
                <span>{k.name}</span>
            </button>)}
        </div>
        {picked && subs && <>
            <p className="rw-p rw-picklabel">{kind === 'bag' ? 'Pick her bag' : 'Pick her pants'}</p>
            <div className="rw-prodgrid rw-prodgrid2">
                {subs.map(b => <button key={b.id} className={'rw-flowercard rw-prodcard' + (subChosen && b.id === cur ? ' here' : '')} onClick={() => { setSubChosen(true); (kind === 'bag' ? onBag : onPants)(b.id); }}>
                    <img className="rw-prodart" src={thumbSrc(b.id)} alt="" draggable={false} />
                    <span>{b.name}</span>
                </button>)}
            </div>
        </>}
        <button type="button" className="rw-btn rw-big" disabled={!ready} style={{ marginTop: 16 }} onClick={onContinue}>{cta}</button>
    </div>;
}

// ---------- vector flower (embroidered-look paths) ----------
function FlowerArt({ id }: { id: string }) {
    return <svg viewBox="0 0 200 200" className="rw-flowerart">{stitchSegments(id).map((sg, i) => <path key={i} d={sg.d} transform={sg.tf} fill="none" stroke={sg.stroke} strokeWidth={sg.w} strokeLinecap="round" pathLength={1} strokeDasharray="0.06 0.04" />)}</svg>;
}

// Sweater thrown onto the carved hanger: hanger photo + burned name stay
// visible on top, the vector sweater drops in and hangs below the panel.
const BAG_ITEMS = ['tote', 'crossbody', 'small', 'canvas', 'denimbag'];
function HangingSweater({ item = 'sweater', hex, name, felt = '#E8736A', darkThread = false }: { item?: Item; hex: string; name: string; felt?: string; darkThread?: boolean }) {
    useEffect(() => { preloadAll(item); }, [item]);
    return <div className={'rw-hangstage' + (item !== 'sweater' ? ' rw-compact' : '') + (BAG_ITEMS.includes(item as string) ? ' rw-bagstage' : '')}>
        {BAG_ITEMS.includes(item as string) ? <HookArt className="rw-hangerart2" felt={felt} /> : <HangerArt className="rw-hangerart2" felt={felt} />}
        <div className="rw-namestatic" style={{ color: darkThread ? '#F8F1E4' : '#3A2E35' }}>{name}</div>
        <div className={'rw-throwsweater rw-throw-' + item}><ProductArt item={item} hex={hex} hang /></div>
    </div>;
}

// Code-drawn wordmark: Playfair Bold "Ruwaid" with a small coral felt tulip
// dotting the (dotless) i. Crisp vector instead of the old PNG.
function LogoWord() {
    return (
        <span className="rw-logoword" role="img" aria-label="Ruwaid">Ruwa<span className="rw-logoi">ı<svg viewBox="0 0 20 22" aria-hidden="true"><path d="M10,21 C3.5,19 1.5,8 4.5,3 L7,7.5 L10,1.5 L13,7.5 L15.5,3 C18.5,8 16.5,19 10,21 Z" fill="#E8736A" /></svg></span>d</span>
    );
}

// Leafy felt vines that cover the stand on the home screen, growing from the
// base upward as if out of the stand itself (Zaid, voice 27816072). Per his
// drawing (27915449) they are 5 long wavy vines running the full width of the
// stand, left leg to right leg, crossing the open middle and over the hangers.
// On tap the vase (mouth-down at rest) flips upright FIRST, then each vine is
// sucked toward the vase: a mask erases it along its own length from the far
// end into the mouth, and a tidy green plant grows out of the vase as they
// arrive (voices 27913914 + 27916821).
// Wavy creepers (Zaid notes 57-63 + msg 28978538): three flowing wavy vines
// resting spread across the stand (his drawing 27915449), big leaves, fully on
// the stand from page load (57). They do NOT angle toward the vase at rest.
// On tap the vase (resting on its side, 59) turns upright, then each vine —
// one by one, like a living creature (61) — contracts INTO the vase mouth:
// the stem's own path morphs point-by-point into the mouth (CSS `d`
// transition, 62) while its leaves dive in after it, nearest first, and the
// little plant grows at the same time (63). Second tap reverses it all.
type Pt = [number, number];
// catmull-rom spline -> smooth cubic path through every waypoint
const catmull = (pts: Pt[]): string => {
    const p: Pt[] = [pts[0], ...pts, pts[pts.length - 1]];
    let d = `M${p[1][0]},${p[1][1]}`;
    for (let i = 0; i < p.length - 3; i++) {
        const c1x = p[i + 1][0] + (p[i + 2][0] - p[i][0]) / 6, c1y = p[i + 1][1] + (p[i + 2][1] - p[i][1]) / 6;
        const c2x = p[i + 2][0] - (p[i + 3][0] - p[i + 1][0]) / 6, c2y = p[i + 2][1] - (p[i + 3][1] - p[i + 1][1]) / 6;
        d += ` C${Math.round(c1x)},${Math.round(c1y)} ${Math.round(c2x)},${Math.round(c2y)} ${p[i + 2][0]},${p[i + 2][1]}`;
    }
    return d;
};
// point + tangent at parameter t along the same spline (for leaf placement)
const crPoint = (pts: Pt[], t: number): { x: number; y: number; a: number } => {
    const m = pts.length;
    const ft = Math.min(m - 1.0001, Math.max(0, t * (m - 1)));
    const i = Math.floor(ft), u = ft - i;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[Math.min(m - 1, i + 1)], p3 = pts[Math.min(m - 1, i + 2)];
    const u2 = u * u, u3 = u2 * u;
    const x = 0.5 * (2 * p1[0] + (p2[0] - p0[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * u3);
    const y = 0.5 * (2 * p1[1] + (p2[1] - p0[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * u3);
    const dx = 0.5 * ((p2[0] - p0[0]) + 2 * (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u + 3 * (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * u2);
    const dy = 0.5 * ((p2[1] - p0[1]) + 2 * (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u + 3 * (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * u2);
    return { x, y, a: Math.atan2(dy, dx) * 180 / Math.PI };
};
// just inside the vase lip once it tips toward the stand
const VINE_MOUTH = { x: 796, y: 544 };
const easeInOut = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// The whole stem TRAVELS to the mouth like a darting snake (voice 28999861):
// head (vase-side end) moves first, each waypoint follows with a growing lag,
// and a sine wiggle runs through the body and dies as each point arrives.
const vinePtsAt = (rest: Pt[], q: number): Pt[] => {
    const m = rest.length;
    return rest.map((pt, j) => {
        const headness = j / (m - 1);
        const start = (1 - headness) * 0.5;
        const sc = Math.min(1, Math.max(0, (q - start) / (1 - start)));
        const e = easeInOut(sc);
        const dx = VINE_MOUTH.x - pt[0], dy = VINE_MOUTH.y - pt[1];
        const len = Math.hypot(dx, dy) || 1;
        const wig = Math.sin(q * 13 + j * 2.1) * 8 * (1 - e) * Math.min(1, q * 5);
        return [Math.round(pt[0] + dx * e + (-dy / len) * wig), Math.round(pt[1] + dy * e + (dx / len) * wig)] as Pt;
    });
};
type VineLeaf = { t: number; x: number; y: number; r: number; s: number };
const vineLeaves = (pts: Pt[], n: number): VineLeaf[] =>
    Array.from({ length: n }, (_, i) => {
        const t = 0.04 + 0.93 * (i / (n - 1));
        const { x, y, a } = crPoint(pts, t);
        return { t, x: Math.round(x), y: Math.round(y), r: Math.round(a + (i % 2 ? 52 : -52) + Math.sin(i * 2.1) * 12), s: +(1.75 + (i % 3) * 0.3).toFixed(2) };
    });
// leaf rides its stem point, then tumbles into the mouth, vase-side first
const leafAt = (cur: Pt[], lf: VineLeaf, q: number) => {
    const ride = crPoint(cur, lf.t);
    const start = 0.15 + (1 - lf.t) * 0.55;
    const d = Math.min(1, Math.max(0, (q - start) / (1 - start)));
    const e = easeInOut(d);
    return {
        x: ride.x + (VINE_MOUTH.x - ride.x) * e,
        y: ride.y + (VINE_MOUTH.y - ride.y) * e,
        rot: lf.r + e * 190,
        sc: lf.s * (1 - 0.85 * e),
    };
};
const mkVine = (pts: Pt[], n: number) => ({ pts, stem: catmull(pts), leaves: vineLeaves(pts, n) });
// FOUR graduated wavy vines stacked top-to-bottom, spanning past the stand
// legs, rounded humps, sloping gently down left-to-right (drawing 29019970)
const VINES: { pts: Pt[]; stem: string; leaves: VineLeaf[] }[] = [
    mkVine([[198, 129], [250, 168], [319, 138], [391, 183], [460, 195], [520, 226], [595, 220], [662, 295], [746, 370]], 11),
    mkVine([[198, 220], [250, 265], [310, 304], [370, 274], [439, 304], [505, 316], [580, 328], [650, 400], [710, 460]], 11),
    mkVine([[174, 370], [241, 394], [310, 376], [379, 430], [460, 460], [541, 484], [625, 496], [686, 544], [731, 580]], 10),
    mkVine([[174, 505], [250, 526], [325, 544], [391, 580], [475, 556], [550, 595], [610, 625], [662, 640]], 9),
];
// slow one-by-one pull after the vase rights itself + ~2s beat
const VINE_START = [0.5, 1.05, 1.6, 2.15];
const VINE_DUR = 1.1;

// Code-drawn felt craft stand: ink felt A-frame rail with dotted hand stitches
// + felt hangers (coral/cream/sage), drawn in with stroke animation, hangers drop in one by one.
function StandArt() {
    const hangers = [
        { cx: 300, rot: -3, d: '.70s', c: '#E8736A', st: '#FAF5EC' },
        { cx: 430, rot: 2, d: '.85s', c: '#EFE6D2', st: '#3A2E35' },
        { cx: 560, rot: -1.5, d: '1s', c: '#6E7B63', st: '#FAF5EC' },
    ];
    const FELT = '#3A2E35';
    const bars: [string, string][] = [
        ['M200,100 L146,600', '0s'], ['M200,100 L254,600', '.08s'],
        ['M660,100 L606,600', '.12s'], ['M660,100 L714,600', '.2s'],
        ['M200,100 L660,100', '.3s'],
        ['M126,600 L274,600', '.42s'], ['M586,600 L734,600', '.42s'],
        ['M176,500 L684,500', '.5s'],
        ['M40,560 L170,560', '.58s'],
    ];
    const sweaters = [
        { x: 265, y: 474, w: 110, c: '#EFE6D2', st: '#3A2E35' },
        { x: 270, y: 448, w: 100, c: '#E8736A', st: '#FAF5EC' },
        { x: 275, y: 422, w: 90, c: '#6E7B63', st: '#FAF5EC' },
    ];
    const books = [
        { x: 56, y: 488, w: 20, h: 72, c: '#E8736A', st: '#FAF5EC', r: 0 },
        { x: 80, y: 480, w: 18, h: 80, c: '#EFE6D2', st: '#3A2E35', r: 0 },
        { x: 102, y: 494, w: 22, h: 66, c: '#6E7B63', st: '#FAF5EC', r: 0 },
        { x: 128, y: 484, w: 18, h: 76, c: '#E9C46A', st: '#3A2E35', r: -9 },
    ];
    return (
        <svg className="rw-standart" viewBox="0 0 860 680" role="img" aria-label="A felt craft stand with felt hangers, folded sweaters, books and flowers">
            <path d="M430,60 C554,60 656,168 656,310 C656,452 564,560 430,560 C296,560 204,452 204,310 C204,168 306,60 430,60 Z" fill="#F5DBD3" opacity="0.55" filter="url(#rwfelt)" />
            <g className="metal">
                {bars.map(([d, dl]) => (
                    <path key={d} pathLength={1} style={{ animationDelay: dl }} d={d} stroke={FELT} strokeWidth={19} strokeLinecap="round" fill="none" filter="url(#rwfelt)" />
                ))}
            </g>
            {bars.map(([d, dl]) => (
                <path key={'st' + d} d={d} stroke="#FAF5EC" strokeWidth={2.6} strokeLinecap="round" fill="none" strokeDasharray="0.1 8" className="rw-stitch" style={{ animationDelay: dl }} />
            ))}
            {hangers.map(h => (
                <g key={h.cx} transform={`rotate(${h.rot} ${h.cx} 100)`}>
                    <g className="rw-hg" style={{ animationDelay: h.d }}>
                        <path d={`M${h.cx},118 C${h.cx - 2},104 ${h.cx - 2},92 ${h.cx + 2},82 C${h.cx + 6},72 ${h.cx + 18},70 ${h.cx + 20},80`} stroke="#9aa0a6" strokeWidth={6} strokeLinecap="round" fill="none" />
                        <g filter="url(#rwfelt)">
                            <path d={`M${h.cx - 64},178 L${h.cx},114 L${h.cx + 64},178`} stroke={h.c} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                            <path d={`M${h.cx - 58},192 L${h.cx + 58},192`} stroke={h.c} strokeWidth={13} strokeLinecap="round" fill="none" />
                        </g>
                        <path d={`M${h.cx - 52},168 L${h.cx},120 L${h.cx + 52},168`} stroke={h.st} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray="0.1 8" className="rw-stitch" style={{ animationDelay: h.d }} />
                        <path d={`M${h.cx - 48},192 L${h.cx + 48},192`} stroke={h.st} strokeWidth={2.2} strokeLinecap="round" fill="none" strokeDasharray="0.1 8" className="rw-stitch" style={{ animationDelay: h.d }} />
                    </g>
                </g>
            ))}
            <g className="rw-stitch" style={{ animationDelay: '.55s' }}>
                <line x1="648" y1="100" x2="648" y2="120" stroke="#3A2E35" strokeWidth={3} />
                <rect x="634" y="120" width="28" height="38" rx="7" fill="#EFE6D2" filter="url(#rwfelt)" />
                <rect x="638" y="124" width="20" height="30" rx="4" fill="none" stroke="#3A2E35" strokeWidth={1.6} strokeDasharray="0.1 5" strokeLinecap="round" />
                <text x="648" y="147" textAnchor="middle" fontFamily="Vibes, cursive" fontSize="22" fill="#3A2E35">R</text>
            </g>
            <g filter="url(#rwfelt)" className="rw-stitch" style={{ animationDelay: '.62s' }}>
                {sweaters.map(s => (
                    <g key={s.y}>
                        <rect x={s.x} y={s.y} width={s.w} height="26" rx="10" fill={s.c} />
                        <line x1={s.x + 14} y1={s.y + 13} x2={s.x + s.w - 14} y2={s.y + 13} stroke={s.st} strokeWidth={2} strokeLinecap="round" strokeDasharray="0.1 7" />
                    </g>
                ))}
            </g>
            <g className="rw-stitch" style={{ animationDelay: '.7s' }}>
                <path d="M530,464 C522,444 516,436 510,428 M530,464 C530,442 530,430 530,420 M530,464 C538,444 544,436 550,428" stroke="#6E7B63" strokeWidth={5} strokeLinecap="round" fill="none" />
                <g filter="url(#rwfelt)">
                    <path d="M510,428 C502,426 500,414 504,408 L508,414 L510,406 L512,414 L516,408 C520,414 518,426 510,428 Z" fill="#EFE6D2" />
                    <path d="M530,420 C522,418 520,406 524,400 L528,406 L530,398 L532,406 L536,400 C540,406 538,418 530,420 Z" fill="#E8736A" />
                    <path d="M550,428 C542,426 540,414 544,408 L548,414 L550,406 L552,414 L556,408 C560,414 558,426 550,428 Z" fill="#EFE6D2" />
                    <path d="M506,500 L554,500 L546,462 L514,462 Z" fill="#E8736A" />
                </g>
                <path d="M516,492 L544,492" stroke="#FAF5EC" strokeWidth={2} strokeLinecap="round" strokeDasharray="0.1 6" />
            </g>
            <g className="rw-stitch" style={{ animationDelay: '.78s' }}>
                <circle cx="706" cy="572" r="26" fill="#EFE6D2" filter="url(#rwfelt)" />
                <path d="M684,562 C696,554 716,554 728,562 M682,574 C696,564 718,564 730,574 M686,586 C698,578 716,578 726,586" stroke="#C9B489" strokeWidth={4} strokeLinecap="round" fill="none" />
                <path d="M728,590 C748,606 770,600 776,622" stroke="#EFE6D2" strokeWidth={4} strokeLinecap="round" fill="none" />
            </g>
            <g stroke="#E8736A" strokeWidth={4} strokeLinecap="round" className="rw-stitch" style={{ animationDelay: '.85s' }}>
                <path d="M364,306 L376,318 M376,306 L364,318" />
                <path d="M484,296 L496,308 M496,296 L484,308" />
            </g>
            <g filter="url(#rwfelt)" className="rw-stitch" style={{ animationDelay: '.66s' }}>
                {books.map(b => (
                    <g key={b.x} transform={b.r ? `rotate(${b.r} ${b.x + b.w / 2} 560)` : undefined}>
                        <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="4" fill={b.c} />
                        <line x1={b.x + b.w / 2} y1={b.y + 8} x2={b.x + b.w / 2} y2={b.y + b.h - 8} stroke={b.st} strokeWidth={1.8} strokeLinecap="round" strokeDasharray="0.1 6" />
                    </g>
                ))}
            </g>
            <g className="rw-stitch" style={{ animationDelay: '.92s' }}>
                <circle cx="792" cy="176" r="9" fill="#3A2E35" filter="url(#rwfelt)" />
                <path d="M792,206 C791,198 793,190 799,184" stroke="#9aa0a6" strokeWidth={5} strokeLinecap="round" fill="none" />
                <g filter="url(#rwfelt)">
                    <path d="M758,222 L826,222" stroke="#E8736A" strokeWidth={22} strokeLinecap="round" fill="none" />
                    <path d="M792,232 L792,250 C792,266 814,268 815,254" stroke="#E8736A" strokeWidth={8} strokeLinecap="round" fill="none" />
                </g>
                <path d="M768,214 L816,214 M768,230 L816,230" stroke="#FAF5EC" strokeWidth={1.8} strokeLinecap="round" strokeDasharray="0.1 6" fill="none" />
            </g>
            {/* small felt vase the vines retract into; lies mouth-down (lip + dark
                opening on the underside) and flips upright BEFORE the plants return
                through the open mouth (notes 49/50, voice 27913914) */}
            <g className="rw-vinein" style={{ animationDelay: '.95s' }}>
            </g>
                <g className="rw-vase">
                <path d="M780,600 L832,600 L822,542 L790,542 Z" fill="#E8736A" filter="url(#rwfelt)" />
                <path d="M791,558 L821,558" stroke="#FAF5EC" strokeWidth={2} strokeLinecap="round" strokeDasharray="0.1 6" />
                <rect x="784" y="534" width="44" height="11" rx="5" fill="#C75A52" filter="url(#rwfelt)" />
                <ellipse cx="806" cy="545" rx="14" ry="4" fill="#8E3B36" />
                </g>
            {/* the plant the vines become: grows out of the open mouth once the
                first vines arrive (outside .rw-vase so it never rotates) */}
            <g className="rw-plant">
                {[
                    { st: 'M806,542 C803,524 795,510 786,498', lv: [['M786,498 C779,492 770,492 766,497 C771,503 781,503 786,498 Z', '#93A884'], ['M800,522 C793,517 784,518 781,523 C786,528 795,527 800,522 Z', '#93A884']] },
                    { st: 'M806,542 C807,522 808,506 806,486', lv: [['M806,486 C803,476 808,468 815,467 C818,475 813,484 806,486 Z', '#6E7B63']] },
                    { st: 'M806,542 C810,524 818,512 826,502', lv: [['M826,502 C832,496 841,497 845,502 C840,508 830,508 826,502 Z', '#93A884'], ['M813,524 C818,518 827,517 831,521 C827,527 818,528 813,524 Z', '#93A884']] },
                    { st: 'M806,542 C804,528 800,518 797,508 M806,542 C809,528 813,518 817,510', lv: [['M797,508 C791,503 783,504 780,509 C785,514 793,513 797,508 Z', '#6E7B63'], ['M817,510 C821,502 829,500 834,503 C832,510 823,513 817,510 Z', '#6E7B63']] },
                ].map((pc, pi) => (
                    <g key={pi} className="rw-plantpiece" data-p={pi} style={{ transform: 'scale(0)', opacity: 0 }}>
                        <path d={pc.st} stroke="#6E7B63" strokeWidth={4.5} strokeLinecap="round" fill="none" />
                        {pc.lv.map(([d, c], li) => <path key={li} d={d} fill={c} />)}
                    </g>
                ))}
            </g>
            {/* graduated wavy vines resting across the stand; a tap makes each
                stem slither INTO the tipped vase mouth one after another (JS
                rAF below), leaves riding then diving in */}
            {VINES.map((v, vi) => (
                <g key={vi} className="rw-vineg">
                    <path className="rw-stem" data-v={vi} d={v.stem} stroke="#5C6E52" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    <path className="rw-stem" data-v={vi} d={v.stem} stroke="#FAF5EC" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray="0.1 8" />
                    {v.leaves.map((lf, li) => (
                        <g key={li} className="rw-leafjs" data-v={vi} data-i={li} transform={`translate(${lf.x} ${lf.y}) rotate(${lf.r}) scale(${lf.s})`}>
                            <g className="rw-leaf" style={{ animationDelay: `${(li % 5) * .4}s` }}>
                                <path d="M0,0 C7,-9 20,-9 24,0 C20,9 7,9 0,0 Z" fill={li % 2 ? '#93A884' : '#6E7B63'} />
                                <path d="M4,0 L19,0" stroke="#FAF5EC" strokeWidth={1.2} strokeLinecap="round" strokeDasharray="0.1 4" />
                            </g>
                        </g>
                    ))}
                </g>
            ))}
        </svg>
    );
}

function preloadEverything() {
    const urls: string[] = [...Object.values(SWEATER_PHOTOS), ...Object.values(PRODUCT_PHOTOS).flatMap(m => Object.values(m))];
    let k = 0;
    const next = () => {
        const batch = urls.slice(k, k + 4); k += 4;
        if (!batch.length) return;
        Promise.all(batch.map(u => { const im = new Image(); im.src = u; return im.decode ? im.decode().catch(() => {}) : Promise.resolve(); })).then(() => window.setTimeout(next, 60));
    };
    next();
}

export function App() {
    useEffect(() => { const t = window.setTimeout(preloadEverything, 400); return () => window.clearTimeout(t); }, []);
    // Watchdog: the sandboxed viewer sometimes leaves asset requests hanging
    // (no error event, never completes). Kick any stuck img by resetting its src.
    useEffect(() => {
        const iv = setInterval(() => {
            const now = Date.now();
            document.querySelectorAll('img').forEach((el) => {
                const t = el as HTMLImageElement;
                if (t.complete && t.naturalWidth > 0) return;
                if (!t.dataset.ts) { t.dataset.ts = String(now); return; }
                const n = +(t.dataset.r || '0');
                if (now - +t.dataset.ts > 4000 && n < 6) {
                    t.dataset.r = String(n + 1);
                    t.dataset.ts = String(now);
                    const s = t.src; t.src = ''; t.src = s;
                }
            });
        }, 2000);
        return () => clearInterval(iv);
    }, []);

    const params = new URLSearchParams(IS_SSR ? '' : window.location.search);
    const s0 = params.get('step') || '';
    const [step, setStep] = useState(STEPS.includes(s0) ? s0 : 'intro');
    const colorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    useEffect(() => { if (step !== 'sweater' && colorTimer.current) { clearTimeout(colorTimer.current); colorTimer.current = null; } }, [step]);
    // Browser Back/Forward moves between steps instead of leaving the site.
    const firstStep = useRef(true);
    useEffect(() => {
        if (IS_SSR) return;
        if (firstStep.current) { firstStep.current = false; history.replaceState({ rwStep: step }, ''); return; }
        const cur = history.state && history.state.rwStep;
        if (cur === step) return;
        if (cur === 'intro') history.replaceState({ rwStep: step }, ''); // the intro is not a page to go back to
        else history.pushState({ rwStep: step }, '');
    }, [step]);
    useEffect(() => {
        if (IS_SSR) return;
        const onPop = (e: PopStateEvent) => { const t = e.state && e.state.rwStep; if (typeof t === 'string' && STEPS.includes(t)) setStep(t); };
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, []);
    const [name, setName] = useState((IS_SSR ? 'Maryam' : params.get('name') || '').slice(0, 14));
    const [colorId, setColorId] = useState('cream');
    const [hangerIdx, setHangerIdx] = useState(0);
    const [kind, setKind] = useState<Kind>('sweater');
    const [bagId, setBagId] = useState<Item>('tote');
    const [pantsId, setPantsId] = useState<Item>('pants');
    const item: Item = kind === 'bag' ? bagId : kind === 'pants' ? pantsId : 'sweater';
    const FELT_HANGERS = [{ c: '#E8736A', dark: false }, { c: '#EFE6D2', dark: true }, { c: '#6E7B63', dark: false }];
    const [flowerId, setFlowerId] = useState('lotus');
    const [stitchStyle, setStitchStyle] = useState('running');
    const [threadId, setThreadId] = useState('rose');
    const [placementId, setPlacementId] = useState('chest');
    const [sizeId, setSizeId] = useState('medium');
    const [muted, setMuted] = useState(false);
    const [vinesAway, setVinesAway] = useState(false);
    // Designs already embroidered on this sweater (note 44); `custom` is a
    // drawn/uploaded design waiting for its turn under the needle.
    const [designs, setDesigns] = useState<Design[]>([]);
    const [custom, setCustom] = useState<Design | null>(null);
    const [made, setMade] = useState<MadePiece[] | null>(null);
    // Double-firing tap/click drivers (and double-taps) must not reveal AND
    // navigate in one gesture: ignore vine interactions for a short window
    // after a reveal, and debounce background toggles.
    const vineActionAt = useRef(0);
    const lastVineToggle = useRef(0);
    // living-creature slither: drive stem paths + leaves with rAF (voice
    // 28999861 — the branch itself must dart toward the vase, not shrink)
    const vineQ = useRef<number[]>(VINES.map(() => 0));
    const slitherRaf = useRef(0);
    useEffect(() => {
        const root = document.querySelector('.rw-standstage');
        if (!root || (step !== 'home' && step !== 'about')) return;
        cancelAnimationFrame(slitherRaf.current);
        const from = [...vineQ.current];
        const target = vinesAway ? 1 : 0;
        const starts = vinesAway ? VINE_START : VINES.map((_, vi) => vi * .5);
        const stemEls = VINES.map((_, vi) => Array.from(root.querySelectorAll(`.rw-stem[data-v="${vi}"]`)));
        const leafEls = VINES.map((v, vi) => v.leaves.map((_, li) => root.querySelector(`.rw-leafjs[data-v="${vi}"][data-i="${li}"]`)));
        const pieceEls = VINES.map((_, vi) => root.querySelector(`.rw-plantpiece[data-p="${vi}"]`) as SVGElement | null);
        const t0 = performance.now();
        const tick = (now: number) => {
            const t = (now - t0) / 1000;
            let alive = false;
            VINES.forEach((v, vi) => {
                const pr = Math.min(1, Math.max(0, (t - starts[vi]) / VINE_DUR));
                const q = from[vi] + (target - from[vi]) * easeInOut(pr);
                vineQ.current[vi] = q;
                if (pr < 1) alive = true;
                const pts = vinePtsAt(v.pts, q);
                const d = catmull(pts);
                stemEls[vi].forEach(el => el.setAttribute('d', d));
                const pc = pieceEls[vi];
                if (pc) { const g = Math.min(1, Math.max(0, (q - 0.45) / 0.55)); pc.style.transform = `scale(${g.toFixed(3)})`; pc.style.opacity = String(Math.min(1, g * 2.5)); }
                v.leaves.forEach((lf, li) => {
                    const el = leafEls[vi][li];
                    if (!el) return;
                    const L = leafAt(pts, lf, q);
                    el.setAttribute('transform', `translate(${L.x.toFixed(1)} ${L.y.toFixed(1)}) rotate(${L.rot.toFixed(1)}) scale(${L.sc.toFixed(3)})`);
                });
            });
            if (alive) slitherRaf.current = requestAnimationFrame(tick);
        };
        slitherRaf.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(slitherRaf.current);
    }, [vinesAway, step]);
    const palette = paletteFor(item);
    const color = palette.find(c => c.id === colorId) || palette[0];
    const warmPool = [handImg];

    const nav = (label: string) => <div className="rw-top">
        <button className="rw-brand" onClick={() => setStep('home')}><LogoWord /></button>
        <span className="rw-steplabel">{label}</span>
    </div>;

    let body: React.ReactNode = null;
    if (step === 'intro') {
        body = <Intro onNext={() => setStep('home')} />;
    } else if (step === 'home' || step === 'about') {
        body = <div className={step === 'home' ? 'rw-page rw-page-home' : 'rw-page'}>
            <nav className="rw-nav">
                <span className="rw-brand"><LogoWord /></span>
                <span className="rw-navlinks">
                    <button className={'rw-navlink' + (step === 'home' ? ' here' : '')} onClick={() => setStep('home')}>Home</button>
                    <button className={'rw-navlink' + (step === 'about' ? ' here' : '')} onClick={() => setStep('about')}>About</button>
                    <button className="rw-navlink" onClick={() => setStep('product')}>Design</button>
                    <button className="rw-navlink" onClick={() => setStep('area')}>Your Area</button>
                </span>
            </nav>
            {step === 'home' ? <>
                <div className="rw-homebody">
                <div
                    className={'rw-standstage' + (vinesAway ? ' away' : '')}
                    onPointerEnter={(e) => { if (e.pointerType !== 'touch') setVinesAway(true); }}
                    onPointerLeave={(e) => { if (e.pointerType !== 'touch') setVinesAway(false); }}
                    onClick={(e) => { const now = Date.now(); if (now - lastVineToggle.current < 350) return; lastVineToggle.current = now; vineActionAt.current = now; /* mouse: hover already pulled the vines, so a click must not flip them back (that was the desktop lag) */ const mouse = (e.nativeEvent as PointerEvent).pointerType !== 'touch' && (e.nativeEvent as PointerEvent).pointerType === 'mouse'; setVinesAway(v => mouse ? true : !v); }}
                >
                    <StandArt />
                    {['27.15%', '42.25%', '57.35%'].map((l, i) => <button key={i} className="rw-hangerzone" style={{ left: l }} aria-label={`Pick hanger ${i + 1}`} onClick={(e) => { e.stopPropagation(); /* hangers only respond once every vine has left the stand (note 68) */ if (vinesAway && vineQ.current.every(q => q > 0.985)) { setHangerIdx(i); setStep('product'); } }} />)}
                </div>
                <p className="rw-vinehint">Tap the leaves and they slip into the vase.</p>
                <p className="rw-tagline">Wear what suits your mood.</p>
                </div>
            </> : <>
                <h1 className="rw-h1">About Ruwaid</h1>
                <p className="rw-p">Ruwaid is a small winter clothing house. Every piece starts plain: a soft sweater in a calm color, hanging on a wooden hanger on a black metal stand.</p>
                <p className="rw-p">You pick a hanger. Your name is carved into the wood, letter by letter. Then you choose the sweater's color and a flower, and the flower is embroidered on the chest, stitch by stitch.</p>
                <p className="rw-p">Wear what suits your mood.</p>
            </>}
        </div>;
    } else if (step === 'area') {
        body = <div className="rw-page">
            {nav('Your Area')}
            <YourArea key={item} item={item} kind={kind} bagId={bagId} pantsId={pantsId} colorId={color.id} palette={palette} onKind={(k) => { if (k !== kind) { setDesigns([]); setCustom(null); setPlacementId('chest'); } setKind(k); }} onBag={(b) => { if (b !== bagId) { setDesigns([]); setCustom(null); setPlacementId('chest'); } setBagId(b); }} onPants={(b) => { if (b !== pantsId) { setDesigns([]); setCustom(null); setPlacementId('chest'); } setPantsId(b); }} onColor={setColorId} threadId={threadId} sizeId={sizeId} placementId={placementId} sweaterHex={color.hex} onThread={setThreadId} onSize={setSizeId} onPlacement={setPlacementId} onStitch={(d) => { setCustom(d); setStep('stitch'); }} />
        </div>;
    } else if (step === 'product') {
        body = <div className="rw-page">
            {nav('Choose your piece')}
            <ProductStep kind={kind} bag={bagId} pants={pantsId} onPants={(b) => { if (b !== pantsId) { setDesigns([]); setCustom(null); setPlacementId('chest'); } setPantsId(b); }} onKind={(k) => { if (k !== kind) { setDesigns([]); setCustom(null); setPlacementId('chest'); } setKind(k); }} onBag={(b) => { if (b !== bagId) { setDesigns([]); setCustom(null); setPlacementId('chest'); } setBagId(b); }} onContinue={() => setStep('engrave')} />
        </div>;
    } else if (step === 'engrave') {
        body = <div className="rw-page">
            {nav('Carve her name')}
            <Engrave holder={BAG_ITEMS.includes(item as string)} name={name} onName={setName} onContinue={() => setStep('make')} felt={FELT_HANGERS[hangerIdx].c} darkThread={FELT_HANGERS[hangerIdx].dark} />
        </div>;
    } else if (step === 'make') {
        body = <div className="rw-page">
            {nav('Make it')}
            <Make start={item} colorId={color.id} name={name} felt={FELT_HANGERS[hangerIdx].c} dark={FELT_HANGERS[hangerIdx].dark} onFinish={(r) => { setMade(r); setStep('done'); }} onYourArea={() => setStep('area')} />
        </div>;
    } else if (step === 'sweater') {
        body = <div className="rw-page">
            {nav('Pick her color')}
            <HangingSweater key={name + item} item={item} hex={color.hex} name={name} felt={FELT_HANGERS[hangerIdx].c} darkThread={FELT_HANGERS[hangerIdx].dark} />
            <div className="rw-swatches">
                {palette.map(c => <button key={c.id} className={'rw-swatch' + (c.id === color.id ? ' here' : '')} style={{ background: c.hex }} aria-label={c.name} title={c.name} onClick={() => { setColorId(c.id); if (colorTimer.current) clearTimeout(colorTimer.current); const u = (item === 'sweater' ? SWEATER_PHOTOS : PRODUCT_PHOTOS[item])[c.id]; const go = () => { if (colorTimer.current) clearTimeout(colorTimer.current); colorTimer.current = setTimeout(() => setStep('flower'), 2400); }; if (u) { const im = new Image(); im.src = u; (im.decode ? im.decode() : Promise.resolve()).then(go, go); colorTimer.current = setTimeout(go, 7000); } else go(); }} />)}
            </div>
        </div>;
    } else if (step === 'flower') {
        body = <div className="rw-page">
            {nav('Pick her flower')}
            <div className="rw-flowergrid">
                {FLOWERS.map(f => <button key={f.id} className={'rw-flowercard' + (f.id === flowerId ? ' here' : '')} onClick={() => setFlowerId(f.id)}>
                    <FlowerArt id={f.id} />
                    <span>{f.name}</span>
                </button>)}
            </div>
            <p className="rw-p rw-picklabel">Stitch style</p>
            <div className="rw-stylegrid">
                {STITCH_STYLES.map(s => <button key={s.id} className={'rw-stylecard' + (s.id === stitchStyle ? ' here' : '')} onClick={() => setStitchStyle(s.id)}>
                    <svg viewBox="0 0 120 24" aria-hidden="true"><path d="M8,12 L112,12" fill="none" stroke="#3A2E35" strokeWidth={s.id === 'satin' ? 7 : 5} strokeLinecap="round" pathLength={1} strokeDasharray={s.card || undefined} /></svg>
                    <span>{s.name}</span>
                </button>)}
            </div>
            <p className="rw-p rw-picklabel">Thread color</p>
            <div className="rw-swatches">
                {THREADS.map(t => <button key={t.id} className={'rw-swatch' + (t.id === threadId ? ' here' : '')} style={{ background: t.hex }} aria-label={t.name} title={t.name} onClick={() => setThreadId(t.id)} />)}
            </div>
            <PlaceSize item={item} hex={color.hex} placementId={placementId} sizeId={sizeId} onPlace={setPlacementId} onSize={setSizeId} />
            <button type="button" className="rw-btn rw-big rw-sticky" onClick={() => { ensureAudio(); setStep('stitch'); }}>Continue</button>
            <button type="button" className="rw-linklike" onClick={() => setStep('area')}>Or draw / upload your own in Your Area</button>
        </div>;
    } else if (step === 'stitch') {
        const activeDesign: Design = custom || { kind: 'flower', flowerId, styleId: stitchStyle, threadId, placementId, sizeId };
        body = <div className="rw-page">
            {nav('Embroidering')}
            <Stitch item={item} hex={color.hex} design={activeDesign} prior={designs} muted={muted} onMute={() => setMuted(m => !m)} onDone={() => { setDesigns(ds => [...ds, activeDesign]); setCustom(null); setMade(null); setStep('done'); }} />
        </div>;
    } else if (step === 'done' && made) {
        const sentence = (m: MadePiece) => {
            const pal = paletteFor(m.item); const c = pal.find(x => x.id === m.colorId) || pal[0]; const cn = c.name.toLowerCase();
            const itemPhrase = m.item === 'pants' || m.item === 'jeans' || m.item === 'trousers' ? `A pair of ${cn} Ruwaid ${m.item === 'jeans' ? 'jeans' : m.item === 'trousers' ? 'cloth trousers' : 'knit pants'}` : m.item === 'sweater' ? `A ${cn} Ruwaid sweater` : `A ${cn} Ruwaid ${m.item === 'denimbag' && cn.includes('denim') ? 'bag' : itemNoun(m.item)}`;
            if (!m.designs.length) return itemPhrase + '.';
            const byPlace = new Map<string, string[]>();
            m.designs.forEach(d => { const ph = placeById(m.item, d.placementId).phrase; byPlace.set(ph, [...(byPlace.get(ph) || []), designLabel(d)]); });
            return `${itemPhrase} with ${[...byPlace.entries()].map(([ph, labels]) => `${labels.map(l => `a ${l}`).join(' and ')} ${ph}`).join(', and ')}.`;
        };
        const hasBag = made.some(m => BAG_ITEMS.includes(m.item as string));
        body = <div className="rw-page">
            {nav('Hers')}
            <div className={'rwx-donegrid rwx-done' + made.length}>
                {made.map((m, i) => { const pal = paletteFor(m.item); const c = pal.find(x => x.id === m.colorId) || pal[0];
                    return <div key={i} className={'rw-stitchstage' + (m.item !== 'sweater' ? ' rw-photoprod' : '')}><ProductArt item={m.item} hex={c.hex} />{m.designs.map((d, j) => <DesignArt key={j} d={d} item={m.item} />)}</div>; })}
            </div>
            <h1 className="rw-h1">{name ? `${name}, wear` : 'Wear'} what suits your mood.</h1>
            <p className="rw-p">{made.map(sentence).join(' ')}{name ? ` ${name} is carved into the ${made.some(m => !BAG_ITEMS.includes(m.item as string)) ? 'hanger' : ''}${made.some(m => !BAG_ITEMS.includes(m.item as string)) && hasBag ? ' and ' : ''}${hasBag ? 'holder' : ''}.` : ''}</p>
            <div className="rw-center">
                <button className="rw-btn" onClick={() => setStep('make')}>Back to editing</button>
                <button className="rw-btn rw-ghostbtn" onClick={() => { setName(''); setColorId('cream'); setFlowerId('lotus'); setStitchStyle('running'); setThreadId('rose'); setPlacementId('chest'); setSizeId('medium'); setDesigns([]); setCustom(null); setMade(null); setKind('sweater'); setBagId('tote'); setPantsId('pants'); setStep('home'); }}>Start again</button>
                <button className="rw-btn rw-ghostbtn" onClick={() => setStep('home')}>Home</button>
            </div>
        </div>;
    } else {
        const placed = designs.length ? designs : [{ kind: 'flower', flowerId, styleId: stitchStyle, threadId, placementId, sizeId } as Design];
        // group designs by placement so the sentence never repeats a phrase
        // ("a lotus and a drawing you uploaded on the chest", not "on the chest ... on the chest")
        const byPlace = new Map<string, string[]>();
        placed.forEach(d => {
            const ph = (d.kind === 'garment' ? { phrase: 'right where she drew it' } : placeById(item, d.placementId)).phrase;
            byPlace.set(ph, [...(byPlace.get(ph) || []), designLabel(d)]);
        });
        const cn = color.name.toLowerCase();
        const itemPhrase = item === 'pants' || item === 'jeans' || item === 'trousers' ? `A pair of ${cn} Ruwaid ${item === 'jeans' ? 'jeans' : item === 'trousers' ? 'cloth trousers' : 'knit pants'}` : item === 'sweater' ? `A ${cn} Ruwaid sweater` : `A ${cn} Ruwaid ${item === 'denimbag' && cn.includes('denim') ? 'bag' : itemNoun(item)}`;
        const what = [...byPlace.entries()].map(([ph, labels]) => `${labels.map(l => `a ${l}`).join(' and ')} ${ph}`).join(', and ');
        body = <div className="rw-page">
            {nav('Hers')}
            <div className={'rw-stitchstage' + (item !== 'sweater' ? ' rw-photoprod' : '')}>
                <ProductArt item={item} hex={color.hex} />
                {placed.map((d, i) => <DesignArt key={i} d={d} item={item} />)}
            </div>
            <h1 className="rw-h1">{name ? `${name}, wear` : 'Wear'} what suits your mood.</h1>
            <p className="rw-p">{name ? `${itemPhrase} with ${what}, and ${name} carved into its ${BAG_ITEMS.includes(item as string) ? 'holder' : 'hanger'}.` : `${itemPhrase} with ${what}.`}</p>
            <div className="rw-center">
                <button className="rw-btn" onClick={() => setStep('flower')}>Add another design</button>
                <button className="rw-btn rw-ghostbtn" onClick={() => { setName(''); setColorId('cream'); setFlowerId('lotus'); setStitchStyle('running'); setThreadId('rose'); setPlacementId('chest'); setSizeId('medium'); setDesigns([]); setCustom(null); setKind('sweater'); setBagId('tote'); setPantsId('pants'); setStep('home'); }}>Make another</button>
                <button className="rw-btn rw-ghostbtn" onClick={() => setStep('home')}>Home</button>
            </div>
        </div>;
    }

    if (IS_SSR) {
        const doneSegs = stitchSegments('lotus');
        return <FileCard><div className="rw-app">
            <RwDefs />
            <Intro onNext={() => {}} />
            <div className="rw-page">
                <nav className="rw-nav"><span className="rw-brand"><LogoWord /></span><span className="rw-navlinks"><button className="rw-navlink here">Home</button><button className="rw-navlink">About</button><button className="rw-navlink">Design</button></span></nav>
                <div className="rw-standstage"><StandArt /></div>
            </div>
            <div className="rw-page">
                <div className="rw-top"><span className="rw-brand"><LogoWord /></span><span className="rw-steplabel">Carve her name</span></div>
                <Engrave holder={BAG_ITEMS.includes(item as string)} name={name} onName={() => {}} onContinue={() => {}} />
            </div>
            <div className="rw-page">
                <div className="rw-top"><span className="rw-brand"><LogoWord /></span><span className="rw-steplabel">Pick her color</span></div>
                <div className="rw-sweaterstage"><SweaterArt hex={color.hex} /></div>
                <div className="rw-swatches">{COLORS.map(c => <button key={c.id} className="rw-swatch" style={{ background: c.hex }} aria-label={c.name} />)}</div>
            </div>
            <div className="rw-page">
                <div className="rw-top"><span className="rw-brand"><LogoWord /></span><span className="rw-steplabel">Pick her flower</span></div>
                <div className="rw-flowergrid">{FLOWERS.map(f => <button key={f.id} className="rw-flowercard"><FlowerArt id={f.id} /><span>{f.name}</span></button>)}</div>
            </div>
            <div className="rw-page">
                <div className="rw-top"><span className="rw-brand"><LogoWord /></span><span className="rw-steplabel">Hers</span></div>
                <div className="rw-stitchstage"><SweaterArt hex={color.hex} />
                    <div className="rw-flowerbox"><svg viewBox="0 0 200 200">{doneSegs.map((s, i) => <path key={i} d={s.d} transform={s.tf} fill="none" stroke={s.stroke} strokeWidth={s.w} strokeLinecap="round" strokeDasharray="4 3" />)}</svg></div>
                </div>
                <h1 className="rw-h1">{name}, wear what suits your mood.</h1>
                <p className="rw-p">A cream Ruwaid sweater with a lotus on the chest, and {name} carved into its hanger.</p>
            </div>
        </div></FileCard>;
    }
    return <FileCard><div className="rw-app">
        <RwDefs />
        <div aria-hidden style={{ position: 'absolute', width: 2, height: 2, overflow: 'hidden', opacity: 0.01, pointerEvents: 'none' }}>
            {warmPool.map((src, i) => <img key={i} src={src} alt="" />)}
        </div>
        {body}
    </div></FileCard>;
}

export { designSegments, ensureAudio, stitchClick, sizeById, pathToSegs, DesignArt, ProductArt, HangerArt, HookArt, RwDefs, FlowerArt, LogoWord, THREADS, FLOWERS, SIZES, STITCH_STYLES, BAG_ITEMS, placesFor, placeStyle, paletteFor, preloadAll, ProductStep };
export type { Item, Design, Kind };
