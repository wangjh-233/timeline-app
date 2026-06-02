import { useState, useEffect, useCallback, useRef } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { X } from 'lucide-react';

function parseColor(color: string): { r: number; g: number; b: number; a: number } {
  if (color.startsWith('rgba')) {
    const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+),?\s*([\d.]+)?\)/);
    if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] ? +m[4] : 1 };
  }
  if (color.startsWith('#')) {
    const hex = color.replace('#', '');
    return { r: parseInt(hex.slice(0, 2), 16), g: parseInt(hex.slice(2, 4), 16), b: parseInt(hex.slice(4, 6), 16), a: 1 };
  }
  return { r: 124, g: 131, b: 255, a: 1 };
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h /= 360; s /= 100; l /= 100;
  if (s === 0) { const v = Math.round(l * 255); return { r: v, g: v, b: v }; }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  };
}

function hue2rgb(p: number, q: number, t: number): number {
  if (t < 0) t += 1; if (t > 1) t -= 1;
  if (t < 1 / 6) return p + (q - p) * 6 * t;
  if (t < 1 / 2) return q;
  if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
  return p;
}

function rgbaStr(r: number, g: number, b: number, a: number): string {
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;
}

function formatHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
}

export default function ColorPickerDialog() {
  const cpDialog = useTimelineStore((s) => s.colorPickerDialog);
  const setCpDialog = useTimelineStore((s) => s.setColorPickerDialog);
  const items = useTimelineStore((s) => s.items);
  const updateItem = useTimelineStore((s) => s.updateItem);

  const item = items.find((i) => i.id === cpDialog.itemId);
  const initialColor = item?.color || '#9775FA';
  const parsed = parseColor(initialColor);
  const { h: initH, s: initS, l: initL } = rgbToHsl(parsed.r, parsed.g, parsed.b);

  const [hue, setHue] = useState(initH);
  const [sat, setSat] = useState(initS);
  const [light, setLight] = useState(initL);
  const [alpha, setAlpha] = useState(parsed.a);
  const [inputMode, setInputMode] = useState<'rgba' | 'hex'>('rgba');

  const sqRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const alphaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cpDialog.visible || !item) return;
    const p = parseColor(item.color);
    const hsl = rgbToHsl(p.r, p.g, p.b);
    setHue(hsl.h); setSat(hsl.s); setLight(hsl.l); setAlpha(p.a);
  }, [cpDialog.visible, cpDialog.itemId, item]);

  const { r, g, b } = hslToRgb(hue, sat, light);
  const currentRgba = rgbaStr(r, g, b, alpha);
  const currentHex = formatHex(r, g, b);
  const hueColor = hslToRgb(hue, 100, 50);

  const applyChange = useCallback((clr: string) => {
    if (cpDialog.itemId) updateItem(cpDialog.itemId, { color: clr });
  }, [cpDialog.itemId, updateItem]);

  const applyRef = useRef(applyChange);
  applyRef.current = applyChange;

  const handleSquare = useCallback((e: React.PointerEvent) => {
    const el = sqRef.current; if (!el) return;
    const rect = el.getBoundingClientRect();
    const update = (cx: number, cy: number) => {
      const s = Math.max(0, Math.min(100, ((cx - rect.left) / rect.width) * 100));
      const l = Math.max(0, Math.min(100, 100 - ((cy - rect.top) / rect.height) * 100));
      setSat(s); setLight(l);
      const rgb = hslToRgb(hue, s, l);
      applyRef.current(rgbaStr(rgb.r, rgb.g, rgb.b, alpha));
    };
    update(e.clientX, e.clientY);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const onMove = (ev: PointerEvent) => update(ev.clientX, ev.clientY);
    const onUp = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
  }, [hue, alpha]);

  const handleHue = useCallback((e: React.PointerEvent) => {
    const el = hueRef.current; if (!el) return;
    const rect = el.getBoundingClientRect();
    const update = (cx: number) => {
      const h = Math.max(0, Math.min(360, ((cx - rect.left) / rect.width) * 360));
      setHue(h);
      const rgb = hslToRgb(h, sat, light);
      applyRef.current(rgbaStr(rgb.r, rgb.g, rgb.b, alpha));
    };
    update(e.clientX);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const onMove = (ev: PointerEvent) => update(ev.clientX);
    const onUp = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
  }, [sat, light, alpha]);

  const handleAlpha = useCallback((e: React.PointerEvent) => {
    const el = alphaRef.current; if (!el) return;
    const rect = el.getBoundingClientRect();
    const update = (cx: number) => {
      const a = Math.max(0, Math.min(1, (cx - rect.left) / rect.width));
      setAlpha(Math.round(a * 100) / 100);
      applyRef.current(rgbaStr(r, g, b, Math.round(a * 100) / 100));
    };
    update(e.clientX);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const onMove = (ev: PointerEvent) => update(ev.clientX);
    const onUp = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
  }, [r, g, b]);

  if (!cpDialog.visible || !item) return null;

  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center">
      <div className="tl-dialog-overlay absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setCpDialog({ visible: false, itemId: null })} />
      <div className="tl-dialog-card relative w-[340px] bg-[#1c1c2e] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white/90">自定义颜色</h3>
          <button className="text-gray-500 hover:text-gray-300 transition-colors" onClick={() => setCpDialog({ visible: false, itemId: null })}>
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div ref={sqRef} className="w-full h-[180px] rounded-lg cursor-crosshair relative"
            style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${formatHex(hueColor.r, hueColor.g, hueColor.b)})` }}
            onPointerDown={handleSquare}
          >
            <div className="absolute w-4 h-4 rounded-full border-2 border-white shadow-lg -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{ left: `${sat}%`, top: `${100 - light}%`, background: currentRgba }} />
          </div>

          <div ref={hueRef} className="w-full h-4 rounded-full cursor-crosshair relative"
            style={{ background: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)' }}
            onPointerDown={handleHue}
          >
            <div className="absolute top-1/2 w-4 h-4 rounded-full border-2 border-white shadow-md -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{ left: `${(hue / 360) * 100}%`, background: formatHex(hueColor.r, hueColor.g, hueColor.b) }} />
          </div>

          <div ref={alphaRef} className="w-full h-4 rounded-full cursor-crosshair relative overflow-hidden" onPointerDown={handleAlpha}>
            <div className="absolute inset-0" style={{
              backgroundImage: `linear-gradient(45deg, #555 25%, transparent 25%, transparent 75%, #555 75%, #555), linear-gradient(45deg, #555 25%, transparent 25%, transparent 75%, #555 75%, #555)`,
              backgroundSize: '6px 6px', backgroundPosition: '0 0, 3px 3px',
            }} />
            <div className="absolute inset-0" style={{ backgroundImage: `linear-gradient(to right, transparent, ${formatHex(r, g, b)})` }} />
            <div className="absolute top-1/2 w-4 h-4 rounded-full border-2 border-white shadow-md -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{ left: `${alpha * 100}%`, background: currentRgba }} />
          </div>

          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg border border-white/[0.1] shrink-0" style={{ background: currentRgba }} />
            <div className="flex-1">
              {inputMode === 'rgba' ? (
                <div className="grid grid-cols-4 gap-1">
                  {(['R', 'G', 'B', 'A'] as const).map((label, i) => (
                    <div key={label} className="flex flex-col items-center">
                      <span className="text-[10px] text-gray-500">{label}</span>
                      <input type="number" min={0} max={i === 3 ? 100 : 255}
                        value={i === 0 ? r : i === 1 ? g : i === 2 ? b : Math.round(alpha * 100)}
                        onChange={(e) => {
                          const v = Math.max(0, Math.min(i === 3 ? 100 : 255, +e.target.value || 0));
                          const nr = i === 0 ? v : r, ng = i === 1 ? v : g, nb = i === 2 ? v : b, na = i === 3 ? v / 100 : alpha;
                          if (i <= 2) { const hsl = rgbToHsl(nr, ng, nb); setHue(hsl.h); setSat(hsl.s); setLight(hsl.l); }
                          setAlpha(na); applyChange(rgbaStr(nr, ng, nb, na));
                        }}
                        className="w-full h-6 text-center text-[11px] font-mono text-white/80 bg-white/[0.04] border border-white/[0.06] rounded outline-none focus:border-violet-400/40" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-gray-500">HEX</span>
                  <input type="text" value={currentHex}
                    onChange={(e) => {
                      const hex = e.target.value.replace('#', '').slice(0, 6);
                      if (hex.length === 6 && /^[0-9a-fA-F]{6}$/.test(hex)) {
                        const pr = parseInt(hex.slice(0, 2), 16), pg = parseInt(hex.slice(2, 4), 16), pb = parseInt(hex.slice(4, 6), 16);
                        const hsl = rgbToHsl(pr, pg, pb);
                        setHue(hsl.h); setSat(hsl.s); setLight(hsl.l);
                        applyChange(rgbaStr(pr, pg, pb, alpha));
                      }
                    }}
                    className="flex-1 h-7 text-center text-[11px] font-mono text-white/80 bg-white/[0.04] border border-white/[0.06] rounded outline-none focus:border-violet-400/40" />
                </div>
              )}
            </div>
            <button className="text-[10px] text-gray-500 hover:text-gray-300 shrink-0" onClick={() => setInputMode(inputMode === 'rgba' ? 'hex' : 'rgba')}>
              {inputMode === 'rgba' ? 'HEX' : 'RGBA'}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {[0.25, 0.5, 0.75, 1].map((pct) => (
              <button key={pct}
                className={`flex-1 h-6 rounded text-[11px] transition-all ${Math.abs(alpha - pct) < 0.02 ? 'text-white ring-1 ring-white/30 scale-105' : 'text-white/70 hover:scale-105'}`}
                style={{ background: rgbaStr(r, g, b, pct) }}
                onClick={() => { setAlpha(pct); applyChange(rgbaStr(r, g, b, pct)); }}>
                {Math.round(pct * 100)}%
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2.5 px-5 py-4 border-t border-white/[0.06] bg-white/[0.02]">
          <button className="px-4 py-2 text-xs font-medium text-gray-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] rounded-lg transition-all"
            onClick={() => setCpDialog({ visible: false, itemId: null })}>
            确定
          </button>
        </div>
      </div>
    </div>
  );
}
