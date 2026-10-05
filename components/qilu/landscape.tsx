'use client';
import { useEffect, useRef } from 'react';

// Stylized peninsula, deliberately not a geographic or administrative map.
const outline = [
  [85, 250],
  [122, 207],
  [170, 216],
  [195, 172],
  [255, 157],
  [271, 112],
  [307, 118],
  [324, 160],
  [372, 159],
  [398, 143],
  [428, 150],
  [462, 121],
  [504, 128],
  [528, 100],
  [565, 115],
  [587, 95],
  [620, 112],
  [643, 143],
  [610, 162],
  [579, 164],
  [555, 197],
  [526, 211],
  [510, 247],
  [473, 247],
  [450, 274],
  [418, 263],
  [397, 289],
  [365, 279],
  [337, 325],
  [300, 321],
  [275, 354],
  [234, 338],
  [206, 358],
  [186, 321],
  [142, 322],
  [128, 285],
];
function inside(x: number, y: number) {
  let hit = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const a = outline[i],
      b = outline[j];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0])
      hit = !hit;
  }
  return hit;
}
export function Landscape() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced =
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      localStorage.getItem('qilu-reduced-motion') === 'true';
    let frame = 0;
    let tick = 0;
    const points: Array<[number, number, number]> = [];
    for (let x = 80; x < 650; x += 7)
      for (let y = 90; y < 360; y += 7)
        if (inside(x, y)) points.push([x, y, Math.sin(x * 17 + y * 7) * 0.5 + 0.5]);
    const render = () => {
      ctx.clearRect(0, 0, 720, 440);
      tick += 0.009;
      points.forEach(([x, y, n]) => {
        const glow = 0.25 + n * 0.5 + Math.sin(tick + n * 9) * 0.15;
        ctx.fillStyle = `rgba(${n > 0.8 ? '204,183,126' : '106,200,179'},${glow})`;
        ctx.beginPath();
        ctx.arc(
          x,
          y + (reduced ? 0 : Math.sin(tick + x * 0.01) * 2),
          n > 0.9 ? 1.6 : 0.9,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      });
      if (!reduced) frame = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className="landscape" aria-label="抽象山东粒子景观，非行政地图">
      <div className="map-orbit orbit-one" />
      <div className="map-orbit orbit-two" />
      <canvas width="720" height="440" ref={ref} />
      <span className="map-label label-yantai">
        <i />
        烟台 YANTAI
      </span>
      <span className="map-label label-jinan">
        <i />
        济南 JINAN
      </span>
      <span className="map-coordinates">
        36° N · 118° E<br />
        QILU INTELLIGENCE LANDSCAPE
      </span>
    </div>
  );
}
