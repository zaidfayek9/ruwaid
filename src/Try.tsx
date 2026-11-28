import React, { useEffect, useRef, useState } from 'react';
import { ProductStep, designSegments, ensureAudio, stitchClick, pathToSegs, DesignArt, ProductArt, HangerArt, HookArt, RwDefs, FlowerArt, LogoWord, THREADS, FLOWERS, SIZES, STITCH_STYLES, BAG_ITEMS, placesFor, placeStyle, paletteFor, preloadAll } from './App';
import type { Item, Design, Kind } from './App';

type Pt = { x: number; y: number };
type Stroke = { pts: Pt[]; threadId: string };

const PIECES: { id: Item; name: string }[] = [
    { id: 'sweater', name: 'Sweater' }, { id: 'tote', name: 'Knit tote' }, 
    { id: 'small', name: 'Small bag' }, { id: 'canvas', name: 'Canvas tote' }, { id: 'denimbag', name: 'Denim bag' },
    { id: 'pants', name: 'Knit pants' }, { id: 'jeans', name: 'Jeans' }, { id: 'trousers', name: 'Trousers' },
];
type Tab = 'draw' | 'flower' | 'spot' | 'color';
type Cfg = { styleId: string; colorId: string; threadId: string; strokes: Stroke[]; flowerId: string; placementId: string; sizeId: string };
type Seg = { d: string; stroke: string; w: number; ax?: number; ay?: number; tf?: string };
type Play = { key: number; item: Item; what: 'draw' | 'flower' };
const kindOf = (it: Item) => (it === 'sweater' ? 'top' : BAG_ITEMS.includes(it as string) ? 'bag' : 'bottom');
const newCfg = (it: Item): Cfg => {
    const pal = paletteFor(it);
    return { styleId: 'running', colorId: (pal.find(c => c.id === 'cream') || pal[0]).id, threadId: 'rose', strokes: [], flowerId: 'none', placementId: 'chest', sizeId: 'large' };
};
const smooth = (p: Pt[]) => p.map((q, i, arr) => {
    const a = arr[Math.max(0, i - 1)], b = arr[Math.min(arr.length - 1, i + 1)];
    return { x: (a.x + q.x + b.x) / 3, y: (a.y + q.y + b.y) / 3 };
});
const toD = (p: Pt[]) => p.map((q, i) => (i ? 'L' : 'M') + q.x.toFixed(1) + ',' + q.y.toFixed(1)).join(' ');
const SWB: Record<string, [number, number, number]> = { chest: [31, 24, 38], lshoulder: [15, 11, 25], rshoulder: [60, 11, 25], hem: [37.5, 60, 25] };
const dotStyle = (item: Item, id: string): React.CSSProperties | undefined => {
    if (item !== 'sweater') return placeStyle(item, id);
    const b = SWB[id] || SWB.chest; return { left: b[0] + '%', top: b[1] + '%', width: b[2] + '%' };
};
const threadHex = (id: string) => (THREADS.find(t => t.id === id) || THREADS[0]).hex;



const flowerDesign = (cfg: Cfg): Design | null => cfg.flowerId === 'none' ? null
    : { kind: 'flower', flowerId: cfg.flowerId, styleId: cfg.styleId, threadId: cfg.threadId, placementId: cfg.placementId, sizeId: cfg.sizeId };
const drawDesign = (cfg: Cfg, live?: Pt[] | null): Design | null => {
    const segs: Seg[] = cfg.strokes.flatMap(st => pathToSegs(st.pts, st.threadId));
    if (live && live.length > 1) segs.push(...pathToSegs(smooth(live), cfg.threadId));
    return segs.length ? { kind: 'drawn', flowerId: '', styleId: 'running', threadId: cfg.threadId, placementId: cfg.placementId, sizeId: cfg.sizeId, segs } : null;
};

// The needle stitching a design, with the stitch sound.
function StitchPlay({ item, design, muted, onEnd }: { item: Item; design: Design; muted: boolean; onEnd: () => void }) {
    const segs = designSegments(design) as Seg[];
    const segDur = design.kind === 'drawn' || design.kind === 'garment' ? 110 : design.kind === 'upload' ? 26 : 460;
    const [idx, setIdx] = useState(0);
    const [np, setNp] = useState<{ x: number; y: number; a: number } | null>(null);
    const [prog, setProg] = useState(0);
    const mutedRef = useRef(muted); mutedRef.current = muted;
    const refs = useRef<(SVGPathElement | null)[]>([]);
    const done = idx >= segs.length;
    useEffect(() => { if (done) onEnd(); }, [done]);
    useEffect(() => {
        if (done) return;
        let raf = 0; const t0 = performance.now();
        const tick = (t: number) => {
            const p = Math.min(1, (t - t0) / segDur); setProg(p);
            const el = refs.current[idx];
            if (el) { const L = el.getTotalLength(); const a = el.getPointAtLength(p * L), b = el.getPointAtLength(Math.min(L, p * L + 1.5)); setNp({ x: a.x, y: a.y, a: Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI }); }
            if (p < 1) raf = requestAnimationFrame(tick);
            else { if (!mutedRef.current && (segDur > 100 || idx % 4 === 0)) stitchClick(); setIdx(v => v + 1); setProg(0); }
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [idx, done]);
    const cur = segs[Math.min(idx, segs.length - 1)];
    const sz = SIZES.find(z => z.id === design.sizeId) || SIZES[1];
    return <div className="rwx-flower rwx-play"><div className={'rw-flowerbox rw-place-' + design.placementId} style={{ ...placeStyle(item, design.placementId), '--sz': sz.scale } as React.CSSProperties}>
        <svg viewBox="0 0 200 200">
            <g filter="url(#rwstitchfx)">
                {segs.map((sg, i) => {
                    const cls = i < idx ? 'done' : i === idx ? 'active' : 'todo';
                    return <g key={i} transform={sg.tf}>
                        <path ref={el => { refs.current[i] = el; }} d={sg.d} fill="none" stroke={sg.stroke} strokeWidth={sg.w} strokeLinecap="round" pathLength={1}
                            strokeDasharray={cls === 'done' ? '7 5' : cls === 'active' ? `${prog} 1` : '0 1'} className={'rw-seg2 ' + cls} />
                        {i === idx && np && !done && <g className="rw-needleG" transform={`translate(${np.x} ${np.y}) rotate(${np.a}) scale(1.6)`}>
                            <path d="M0,-1.7 L-30,-0.7 Q-34.5,0 -30,0.7 L0,1.7 Q2.6,0 0,-1.7 Z" fill="#d7dce1" stroke="#969ca3" strokeWidth={0.5} />
                            <ellipse cx={-5} cy={0} rx={1.7} ry={1.05} fill="none" stroke="#7f858c" strokeWidth={0.7} />
                            <path className="rw-needle-thread" d="M-5,0 C-17,-12 -25,-8 -33,-21" fill="none" stroke={cur.stroke} strokeWidth={1.7} strokeLinecap="round" />
                        </g>}
                    </g>;
                })}
            </g>
        </svg>
    </div></div>;
}

// The piece on its hanger (or hook). It only shows the result: the drawing from the drawing box, the flower, the colour.
function Scene({ item, cfg, live, spots, onSpot, play, muted, className, felt, dark, name }: { item: Item; cfg: Cfg; live?: Pt[] | null; spots?: boolean; onSpot?: (id: string) => void; play?: Play | null; muted?: boolean; className?: string; felt?: string; dark?: boolean; name?: string }) {
    const palette = paletteFor(item);
    const color = palette.find(c => c.id === cfg.colorId) || palette[0];
    const bag = BAG_ITEMS.includes(item as string);
    const fd = flowerDesign(cfg), dd = drawDesign(cfg, live);
    const lastKey = useRef(play ? play.key : 0);
    const [playing, setPlaying] = useState<'draw' | 'flower' | null>(null);
    useEffect(() => { if (play && play.item === item && play.key !== lastKey.current) { lastKey.current = play.key; setPlaying(play.what); } }, [play && play.key]);
    const pl = playing === 'draw' && dd ? 'draw' : playing === 'flower' && fd ? 'flower' : null;
    return <div className={'rw-hangstage rwx-stage' + (item !== 'sweater' ? ' rw-compact' : '') + (bag ? ' rw-bagstage' : '') + (spots ? ' rwx-still' : '') + (className ? ' ' + className : '')}>
        {bag ? <HookArt className="rw-hangerart2" felt={felt} /> : <HangerArt className="rw-hangerart2" felt={felt} />}
        {name ? <div className="rw-namestatic" style={{ color: dark ? '#F8F1E4' : '#3A2E35' }}>{name}</div> : null}
        <div className={'rw-throwsweater rw-throw-' + item}>
            <ProductArt item={item} hex={color.hex} hang />
            {fd && pl !== 'flower' && <div className="rwx-flower"><DesignArt d={fd} item={item} /></div>}
            {dd && pl !== 'draw' && <div className="rwx-flower"><DesignArt d={dd} item={item} /></div>}
            {pl && <StitchPlay key={pl} item={item} design={(pl === 'draw' ? dd : fd) as Design} muted={!!muted} onEnd={() => setPlaying(null)} />}
            {spots && !pl && placesFor(item).map(p => <button key={p.id} type="button" aria-label={p.name} title={p.name}
                className={'rwx-spot' + (p.id === cfg.placementId ? ' here' : '')} style={dotStyle(item, p.id)} onClick={() => onSpot && onSpot(p.id)} />)}
        </div>
    </div>;
}

// The separate drawing box: always here, same place, same size. Finger or mouse; the line is thread as you draw.
function DrawBox({ strokes, live, threadId, onLive, onStroke }: { strokes: Stroke[]; live: Pt[] | null; threadId: string; onLive: (p: Pt[] | null) => void; onStroke: (s: Stroke) => void }) {
    const boxRef = useRef<HTMLDivElement>(null);
    const cur = useRef<Pt[] | null>(null);
    const hnd = useRef<Record<string, (x: number, y: number) => void>>({});
    const pt = (cx: number, cy: number): Pt => { const r = boxRef.current!.getBoundingClientRect(); return { x: (cx - r.left) / r.width * 200, y: (cy - r.top) / r.height * 200 }; };
    hnd.current = {
        begin: (x, y) => { ensureAudio(); cur.current = [pt(x, y)]; onLive(cur.current.slice()); },
        move: (x, y) => { const c = cur.current; if (!c) return; const q = pt(x, y); if (q.x < -4 || q.y < -4 || q.x > 204 || q.y > 204) return; const l = c[c.length - 1]; if (l && Math.hypot(q.x - l.x, q.y - l.y) < 2.2) return; c.push(q); onLive(c.slice()); },
        end: () => { const c = cur.current; cur.current = null; if (c && c.length > 1) onStroke({ pts: smooth(c), threadId }); onLive(null); },
    };
    useEffect(() => {
        const el = boxRef.current; if (!el) return;
        const stop = (ev: Event) => { if (ev.cancelable) ev.preventDefault(); };
        const ts = (ev: TouchEvent) => { stop(ev); const t = ev.changedTouches[0]; if (t) hnd.current.begin(t.clientX, t.clientY); };
        const tm = (ev: TouchEvent) => { stop(ev); for (let i = 0; i < ev.changedTouches.length; i++) { const t = ev.changedTouches[i]; hnd.current.move(t.clientX, t.clientY); } };
        const te = (ev: TouchEvent) => { stop(ev); hnd.current.end(0, 0); };
        el.addEventListener('touchstart', ts, { passive: false }); el.addEventListener('touchmove', tm, { passive: false });
        el.addEventListener('touchend', te, { passive: false }); el.addEventListener('touchcancel', te, { passive: false });
        el.addEventListener('contextmenu', stop);
        return () => { el.removeEventListener('touchstart', ts); el.removeEventListener('touchmove', tm); el.removeEventListener('touchend', te); el.removeEventListener('touchcancel', te); el.removeEventListener('contextmenu', stop); };
    }, []);
    return <div ref={boxRef} className="rw-drawpad rwx-box"
        onPointerDown={e => { if (e.pointerType === 'touch') return; try { (e.currentTarget as Element).setPointerCapture(e.pointerId); } catch { /* noop */ } hnd.current.begin(e.clientX, e.clientY); }}
        onPointerMove={e => { if (e.pointerType !== 'touch') hnd.current.move(e.clientX, e.clientY); }}
        onPointerUp={e => { if (e.pointerType !== 'touch') hnd.current.end(0, 0); }}
        onPointerCancel={e => { if (e.pointerType !== 'touch') { cur.current = null; onLive(null); } }}>
        <svg viewBox="0 0 200 200">
            {strokes.map((st, i) => <path key={i} d={toD(st.pts)} fill="none" stroke={threadHex(st.threadId)} strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="7 5" />)}
            {live && live.length > 1 && <path d={toD(smooth(live))} fill="none" stroke={threadHex(threadId)} strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="7 5" />}
        </svg>
    </div>;
}

// One compact screen: the drawing box, the piece showing the result, and tabs for colour, flower, spot and size.
// "+" adds another piece (pants, bag) and "See outfit" shows them together, each with its own stitching.

const MOOD_WORDS = ['Calm', 'Tender', 'Fresh', 'Deep', 'Warm', 'Quiet', 'Bright', 'Soft'];
const MOOD_THREADS = ['rose', 'white', 'gold', 'rose', 'white', 'coral', 'white', 'rose'];
const lumaOf = (hex: string) => { const n = parseInt(hex.replace('#', ''), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
function MoodTag({ c, k, here, onPick }: { c: { id: string; name: string; hex: string }; k: number; here: boolean; onPick: () => void }) {
    const dark = lumaOf(c.hex) < 0.5; const ink = dark ? '#FAF5EC' : '#3A2E35';
    const th = (THREADS.find(t => t.id === MOOD_THREADS[k % MOOD_THREADS.length]) || THREADS[0]).hex;
    const w = MOOD_WORDS[k % MOOD_WORDS.length];
    return <button type="button" className={'rwt-tag' + (here ? ' here' : '')} onClick={onPick} aria-label={w + ', ' + c.name} aria-pressed={here}>
        <span className="rwt-string" />
        <svg viewBox="0 0 64 84" className="rwt-tagsvg" aria-hidden="true">
            <g filter="url(#rwfelt)"><path d="M18,6 L46,6 L58,20 L58,74 Q58,80 52,80 L12,80 Q6,80 6,74 L6,20 Z" style={{ fill: c.hex }} /></g>
            <path d="M18,11 L45,11 L53,21 L53,73 L11,73 L11,21 Z" fill="none" style={{ stroke: ink }} strokeOpacity=".7" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="0.1 5" />
            <circle cx="32" cy="16" r="3.6" fill="#F5F0EA" stroke="#8f959c" strokeWidth="1.2" />
            <circle cx="32" cy="66" r="5.5" style={{ fill: th }} stroke="#FAF5EC" strokeWidth="1.5" />
        </svg>
        <span className="rwt-word" style={{ color: ink }}>{w}</span>
    </button>;
}

export type MadePiece = { item: Item; colorId: string; designs: Design[] };
export function Make({ start, colorId, name, felt, dark, onFinish, onYourArea }: { start: Item; colorId: string; name: string; felt: string; dark: boolean; onFinish: (r: MadePiece[]) => void; onYourArea: () => void }) {
    const [item, setItem] = useState<Item>(start);
    const [outfit, setOutfit] = useState<Item[]>([start]);
    const [cfgs, setCfgs] = useState<Record<string, Cfg>>(() => { const c = newCfg(start); return { [start]: paletteFor(start).some(p => p.id === colorId) ? { ...c, colorId } : c }; });
    const [tab, setTab] = useState<Tab>('flower');
    const [adding, setAdding] = useState(false);
    const [addKind, setAddKind] = useState<Kind>('bag');
    const [addBag, setAddBag] = useState<Item>('tote');
    const [addPants, setAddPants] = useState<Item>('pants');
    const [view, setView] = useState<'edit' | 'outfit'>('edit');
    const [muted, setMuted] = useState(false);
    const [play, setPlay] = useState<Play | null>(null);
    const [live, setLive] = useState<Pt[] | null>(null);
    const go = (what: 'draw' | 'flower') => setPlay(p => ({ key: (p ? p.key : 0) + 1, item, what }));
    const cfg = cfgs[item] || newCfg(item);
    const palette = paletteFor(item);
    const color = palette.find(c => c.id === cfg.colorId) || palette[0];
    const patch = (p: Partial<Cfg>) => setCfgs(m => ({ ...m, [item]: { ...(m[item] || newCfg(item)), ...p } }));
    useEffect(() => { preloadAll(item); }, [item]);
    const takenKinds = outfit.map(kindOf);
    const canAdd = takenKinds.length < 3;
    const KIND_NAME: Record<string, string> = { top: 'Sweater', bottom: 'Pants', bag: 'Bag' };
    const kindName2 = (k: string): Kind => (k === 'top' ? 'sweater' : k === 'bag' ? 'bag' : 'pants');
    const missing: Kind[] = ['top', 'bag', 'bottom'].filter(k => !takenKinds.includes(k)).map(kindName2);
    const cur = kindName2(kindOf(item));
    const addOnly: Kind[] = cur !== 'sweater' ? [...missing, cur] : missing;
    const pickPiece = (it: Item) => {
        setOutfit(o => [...o.filter(x => kindOf(x) !== kindOf(it)), it]);
        setCfgs(m => m[it] ? m : { ...m, [it]: newCfg(it) });
        setItem(it); setAdding(false); setView('edit'); setTab('flower'); setLive(null);
    };
    const order = (o: Item[]) => [...o].sort((a, b) => ['top', 'bottom', 'bag'].indexOf(kindOf(a)) - ['top', 'bottom', 'bag'].indexOf(kindOf(b)));
    const names = (it: Item) => (PIECES.find(p => p.id === it) || PIECES[0]).name;
    const finish = () => onFinish(order(outfit).map(it => { const c = cfgs[it] || newCfg(it); return { item: it, colorId: c.colorId, designs: [flowerDesign(c), drawDesign(c)].filter(Boolean) as Design[] }; }));
    const places = placesFor(item);
    const hasDraw = cfg.strokes.length > 0;
    return <div className="rw-app rwx rwx-emb">
        <RwDefs />
        <div className="rwx-head"><b className="rwx-cur">{view === 'edit' ? names(item) : 'Your outfit'}</b>
            <span className="rwx-headr"><button type="button" className="rwx-mute" aria-label={muted ? 'Sound off' : 'Sound on'} onClick={() => { ensureAudio(); setMuted(m => !m); }}>{muted ? 'Sound off' : 'Sound on'}</button>
                <button type="button" className="rwx-viewbtn" onClick={finish}>Finish</button></span>
        </div>
        <div className="rwx-pieces rwx-actions">
            <button type="button" className="rwx-linkbtn" onClick={onYourArea}>Draw on the piece or upload</button>
            <span className="rwx-headr">
                <button type="button" className="rwx-pc rwx-plus" aria-label="Add a piece to the outfit" onClick={() => setAdding(true)}>{canAdd ? '+ Add piece' : 'Change type'}</button>
                {outfit.length > 1 && <button type="button" className="rwx-pc" onClick={() => setView(v => v === 'edit' ? 'outfit' : 'edit')}>{view === 'edit' ? 'See outfit' : 'Edit pieces'}</button>}
            </span>
        </div>
        {adding && <div className="rwx-sheet" role="dialog" aria-label="Add a piece">
            <button type="button" className="rwx-x" aria-label="Close" onClick={() => setAdding(false)}>×</button>
            <ProductStep key={outfit.join()} kind={addKind} bag={addBag} pants={addPants} only={addOnly} title="Add a piece" cta="Add to outfit"
                onKind={setAddKind} onBag={setAddBag} onPants={setAddPants}
                onContinue={() => pickPiece(addKind === 'sweater' ? 'sweater' : addKind === 'bag' ? addBag : addPants)} />
        </div>}
        <div className="rwx-stagewrap">
            {view === 'edit'
                ? <Scene key={item} item={item} felt={felt} dark={dark} name={name} cfg={cfg} live={live} spots={tab === 'spot'} play={play} muted={muted} onSpot={id => { patch({ placementId: id }); go(hasDraw ? 'draw' : 'flower'); }} />
                : <div className={'rwx-outfit rwx-out' + outfit.length}>{order(outfit).map(it => <button key={it} type="button" className={'rwx-card rwx-card-' + kindOf(it)} onClick={() => { setItem(it); setView('edit'); setLive(null); }} aria-label={'Edit ' + names(it)}>
                    <Scene item={it} felt={felt} dark={dark} name={name} cfg={cfgs[it] || newCfg(it)} /><span>{names(it)}</span></button>)}</div>}
        </div>
        {view === 'edit' && <div className="rwx-tagsbar"><div className="rwt-cord" aria-hidden="true"><i /><i /></div><div className="rwt-tags" role="group" aria-label="Mood tags">
                {palette.map((c, k) => <MoodTag key={c.id} c={c} k={k} here={c.id === color.id} onPick={() => patch({ colorId: c.id, threadId: MOOD_THREADS[k % MOOD_THREADS.length] })} />)}
            </div></div>}
        <div className="rwx-dock">
            {view === 'outfit' ? <div className="rwx-panel rwx-outnote"><p className="rwx-hint">Your outfit, each piece with its own stitches.<br />Tap a piece to change it.</p></div> : <>
            <div className="rwx-tabs" role="tablist">
                {([['flower', 'Flower'], ['spot', 'Spot']] as [Tab, string][]).filter(([t]) => t === 'flower' || cfg.flowerId !== 'none').map(([t, n]) =>
                    <button key={t} type="button" role="tab" aria-selected={tab === t} className={'rwx-tab' + (tab === t ? ' here' : '')} onClick={() => setTab(t)}>{n}</button>)}
            </div>
            <div className="rwx-panel">
                
                
                {tab === 'flower' && <>
                    <div className="rwx-row">
                        
                        {FLOWERS.map(f => <button key={f.id} type="button" className={'rwx-fl' + (f.id === cfg.flowerId ? ' here' : '')} onClick={() => { patch({ flowerId: f.id }); go('flower'); }} aria-label={f.name} title={f.name}><FlowerArt id={f.id} /></button>)}
                    </div>
                    <p className="rwx-lab">Thread colour</p><div className="rwx-row rwx-threads">
                        {THREADS.map(t => <button key={t.id} type="button" className={'rw-swatch' + (t.id === cfg.threadId ? ' here' : '')} style={{ background: t.hex }} aria-label={t.name + ' thread'} title={t.name} onClick={() => patch({ threadId: t.id })} />)}
                    </div>
                <div className="rwx-row rwx-chips">
                        {STITCH_STYLES.map(z => <button key={z.id} type="button" className={'rwx-chip' + (z.id === cfg.styleId ? ' here' : '')} onClick={() => { patch({ styleId: z.id }); go('flower'); }}>{z.name}</button>)}
                    </div>
                    {cfg.flowerId !== 'none' && <button type="button" className="rwx-next" onClick={() => setTab('spot')}>Next: place and size</button>}
                </>}
                {tab === 'spot' && <>
                    <p className="rwx-hint">Tap a dot on the piece: <b>{(places.find(p => p.id === cfg.placementId) || places[0]).name}</b></p>
                    <div className="rwx-row rwx-chips">
                        {SIZES.map(z => <button key={z.id} type="button" className={'rwx-chip' + (z.id === cfg.sizeId ? ' here' : '')} onClick={() => { patch({ sizeId: z.id }); go(hasDraw ? 'draw' : 'flower'); }}>{z.name}</button>)}
                    </div>
                </>}
            </div></>}
        </div>
    </div>;
}
