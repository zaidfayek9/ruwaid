// Ruwaid intro — the word "Ruwaid" with vines and tulips growing out of it.
import React, { useEffect, useRef } from 'react';
import { startIntro } from './introGarden';

const TOTAL_MS = 8000;     // auto-continue
const REDUCED_MS = 3000;

export function Intro({ onNext }: { onNext: () => void }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const doneRef = useRef(false);
    const finish = () => {
        if (doneRef.current) return;
        doneRef.current = true;
        onNext();
    };

    useEffect(() => {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const stop = startIntro(canvasRef.current!, { word: 'Ruwaid', reduced });
        const timer = setTimeout(finish, reduced ? REDUCED_MS : TOTAL_MS);
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') finish(); };
        window.addEventListener('keydown', onKey);
        return () => { stop(); clearTimeout(timer); window.removeEventListener('keydown', onKey); };
    }, []);

    return (
        <div className="rw-intro">
            <canvas ref={canvasRef} className="rw-intro-canvas" role="img" aria-label="Ruwaid — vines and tulips growing out of the word" />
            <button type="button" className="rw-intro-skip" onClick={finish}>Skip intro</button>
        </div>
    );
}
