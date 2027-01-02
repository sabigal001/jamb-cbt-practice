'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Power, Zap } from 'lucide-react';
import { FormulaBlock } from '@/components/shared/FormattedText';

export function PhysicsLabPreview() {
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(4);
  const [switchClosed, setSwitchClosed] = useState(true);

  const current = switchClosed ? voltage / resistance : 0;
  const power = switchClosed ? voltage * current : 0;
  const brightness = Math.min(1, power / 100);
  const animDuration = current > 0 ? `${Math.max(0.45, 3.2 / Math.max(0.3, current)).toFixed(2)}s` : '0s';

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-white/15 bg-white/90 dark:bg-[#0c0d16]/85 backdrop-blur-xl p-5 sm:p-6 shadow-2xl shadow-slate-900/10 dark:shadow-black/40 text-slate-900 dark:text-white space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 dark:border-cyan-400/30 text-cyan-700 dark:text-cyan-300 flex items-center justify-center">
            <Zap className="w-4 h-4" />
          </span>
          <div>
            <p className="font-display font-bold text-sm leading-tight">Physics Virtual Lab</p>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400">Interactive Ohm’s Law Circuit</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSwitchClosed((s) => !s)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors ${
            switchClosed
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
              : 'bg-slate-100 dark:bg-zinc-800/80 border-slate-300 dark:border-zinc-700 text-slate-500 dark:text-zinc-400'
          }`}
        >
          <Power className="w-3 h-3" />
          {switchClosed ? 'Switch ON' : 'Switch OFF'}
        </button>
      </div>

      {/* Live SVG Circuit Schematic */}
      <div className="rounded-2xl bg-slate-950 border border-slate-800 dark:border-white/10 p-3 sm:p-4">
        <svg viewBox="0 0 360 150" className="w-full h-auto" aria-label="Interactive series circuit diagram">
          {/* Wire loop */}
          <rect
            x="40"
            y="24"
            width="280"
            height="102"
            rx="16"
            fill="none"
            stroke={switchClosed ? '#38bdf8' : '#3f3f46'}
            strokeWidth="3"
            strokeOpacity={switchClosed ? '0.55' : '0.8'}
          />

          {/* Animated current flow dashes */}
          {switchClosed && (
            <rect
              x="40"
              y="24"
              width="280"
              height="102"
              rx="16"
              fill="none"
              stroke="#67e8f9"
              strokeWidth="3"
              strokeDasharray="6 18"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="0"
                to="-24"
                dur={animDuration}
                repeatCount="indefinite"
              />
            </rect>
          )}

          {/* Battery (Left side) */}
          <g transform="translate(40, 75)">
            <rect x="-16" y="-22" width="32" height="44" rx="6" fill="#07080f" />
            <line x1="-14" y1="-8" x2="14" y2="-8" stroke="#f59e0b" strokeWidth="4" />
            <line x1="-8" y1="6" x2="8" y2="6" stroke="#fde68a" strokeWidth="3" />
            <text x="0" y="-28" textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="700">
              {voltage}V
            </text>
          </g>

          {/* Resistor (Top center) */}
          <g transform="translate(180, 24)">
            <rect x="-36" y="-12" width="72" height="24" rx="6" fill="#0f172a" stroke="#818cf8" strokeWidth="2" />
            <text x="0" y="4" textAnchor="middle" fill="#c7d2fe" fontSize="10" fontWeight="700">
              R = {resistance} Ω
            </text>
          </g>

          {/* Bulb (Right side) */}
          <g transform="translate(320, 75)">
            {switchClosed && brightness > 0 && (
              <circle
                cx="0"
                cy="0"
                r={20 + brightness * 16}
                fill="#facc15"
                opacity={Math.min(0.45, 0.08 + brightness * 0.35)}
              />
            )}
            <circle
              cx="0"
              cy="0"
              r="18"
              fill={switchClosed ? `rgba(250, 204, 21, ${0.15 + brightness * 0.65})` : '#18181b'}
              stroke={switchClosed ? '#fde047' : '#52525b'}
              strokeWidth="2.5"
            />
            <text x="0" y="4" textAnchor="middle" fill={switchClosed ? '#fef08a' : '#71717a'} fontSize="9" fontWeight="700">
              {power.toFixed(0)}W
            </text>
          </g>

          {/* Ammeter readout (Bottom center) */}
          <g transform="translate(180, 126)">
            <rect x="-48" y="-13" width="96" height="26" rx="13" fill="#0f172a" stroke={switchClosed ? '#34d399' : '#52525b'} strokeWidth="2" />
            <text x="0" y="4" textAnchor="middle" fill={switchClosed ? '#6ee7b7' : '#71717a'} fontSize="11" fontWeight="700">
              I = {current.toFixed(2)} A
            </text>
          </g>
        </svg>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-600 dark:text-zinc-400">Voltage (V)</span>
            <span className="font-mono font-bold text-amber-600 dark:text-amber-300">{voltage} V</span>
          </div>
          <input
            type="range"
            min={2}
            max={24}
            step={1}
            value={voltage}
            onChange={(e) => setVoltage(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </label>
        <label className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-600 dark:text-zinc-400">Resistance (Ω)</span>
            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-300">{resistance} Ω</span>
          </div>
          <input
            type="range"
            min={1}
            max={12}
            step={1}
            value={resistance}
            onChange={(e) => setResistance(Number(e.target.value))}
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </label>
      </div>

      <FormulaBlock
        formula={`I = \\frac{V}{R} = \\frac{${voltage}}{${resistance}} = ${current.toFixed(2)}\\text{ A} \\quad \\Big| \\quad P = ${power.toFixed(1)}\\text{ W}`}
        className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-indigo-900 dark:text-cyan-200 text-xs sm:text-sm overflow-x-auto text-center"
      />

      <div className="flex items-center justify-between pt-1">
        <span className="text-[11px] text-slate-500 dark:text-zinc-400">Full Chemistry & Biology labs inside</span>
        <Link
          href="/lab"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-cyan-300 hover:underline"
        >
          Open Full Lab <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
