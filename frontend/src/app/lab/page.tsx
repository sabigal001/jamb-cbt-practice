'use client';

import React, { useState } from 'react';
import { Atom, Droplets, FlaskConical, Microscope, Power, RotateCcw, Zap } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';

type LabTab = 'physics' | 'chemistry' | 'biology';

const ORGANELLES = [
  {
    id: 'nucleus',
    name: 'Nucleus',
    both: true,
    role: 'Contains DNA and controls cell growth, protein synthesis, and reproduction.',
    x: 50,
    y: 50,
    color: '#6366f1',
  },
  {
    id: 'mito',
    name: 'Mitochondrion',
    both: true,
    role: 'Powerhouse of the cell — produces ATP via aerobic respiration.',
    x: 28,
    y: 35,
    color: '#f59e0b',
  },
  {
    id: 'ribo',
    name: 'Ribosomes',
    both: true,
    role: 'Tiny structures responsible for assembling proteins from amino acids.',
    x: 72,
    y: 34,
    color: '#ec4899',
  },
  {
    id: 'chloro',
    name: 'Chloroplast',
    both: false,
    role: 'Found in plant cells; traps sunlight with chlorophyll to drive photosynthesis.',
    x: 30,
    y: 72,
    color: '#10b981',
  },
  {
    id: 'vacuole',
    name: 'Large Central Vacuole',
    both: false,
    role: 'Stores water and cell sap, maintaining turgor pressure in plant cells.',
    x: 68,
    y: 68,
    color: '#0ea5e9',
  },
];

export default function VirtualLabPage() {
  const [tab, setTab] = useState<LabTab>('physics');

  // Physics state: Simple Series Circuit
  const [switchClosed, setSwitchClosed] = useState(true);
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(4);
  const current = switchClosed ? voltage / Math.max(1, resistance) : 0;
  const power = switchClosed ? voltage * current : 0;
  const bulbOpacity = Math.min(1, current / 4);

  // Chemistry state: Acid-Base Titration (25 mL 0.1M HCl + 0.1M NaOH)
  const [naohAdded, setNaohAdded] = useState(0);
  const calculatePh = (vol: number) => {
    if (vol < 24) return 1 + (vol / 24) * 3.2;
    if (vol < 25) return 4.2 + (vol - 24) * 2.8;
    if (vol === 25) return 7.0;
    if (vol <= 26) return 7.0 + (vol - 25) * 3.0;
    return Math.min(13.0, 10.0 + ((vol - 26) / 24) * 2.6);
  };
  const pH = calculatePh(naohAdded);
  const flaskColor =
    pH < 8.2 ? 'rgba(226, 232, 240, 0.55)' : pH < 9.5 ? 'rgba(244, 114, 182, 0.45)' : 'rgba(219, 39, 119, 0.65)';
  const endpointLabel =
    pH < 6.8 ? 'Acidic (Colorless)' : pH <= 8.2 ? 'Near Equivalence' : pH <= 9.6 ? 'Endpoint — Faint Pink!' : 'Excess Base (Deep Pink)';

  // Biology state: Cell Explorer
  const [cellType, setCellType] = useState<'plant' | 'animal'>('plant');
  const [activeOrganelle, setActiveOrganelle] = useState(ORGANELLES[0]);
  const visibleOrganelles = ORGANELLES.filter((o) => cellType === 'plant' || o.both);

  return (
    <AppShell
      title="Virtual Science Lab"
      subtitle="Interactive frontend demonstrations for Physics, Chemistry, and Biology"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'physics' as const, label: 'Physics: Circuit Sim', icon: Zap },
            { id: 'chemistry' as const, label: 'Chemistry: Titration', icon: FlaskConical },
            { id: 'biology' as const, label: 'Biology: Cell Explorer', icon: Microscope },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                  tab === item.id
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white dark:bg-[#121216] border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* PHYSICS */}
        {tab === 'physics' && (
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 flex flex-col items-center justify-center">
              <svg viewBox="0 0 360 220" className="w-full max-w-md">
                {/* Circuit loop */}
                <rect
                  x="50"
                  y="45"
                  width="260"
                  height="130"
                  rx="14"
                  fill="none"
                  stroke={switchClosed ? '#4f46e5' : '#94a3b8'}
                  strokeWidth="4"
                  strokeDasharray={switchClosed ? '8 6' : 'none'}
                />
                {/* Battery */}
                <g transform="translate(50, 95)">
                  <rect x="-14" y="-12" width="28" height="44" rx="6" fill="#0f172a" />
                  <line x1="-10" y1="2" x2="10" y2="2" stroke="#f59e0b" strokeWidth="3" />
                  <line x1="-6" y1="14" x2="6" y2="14" stroke="#f8fafc" strokeWidth="2.5" />
                  <text x="-40" y="14" fontSize="11" fill="#64748b" fontWeight="600">
                    {voltage}V
                  </text>
                </g>
                {/* Bulb */}
                <g transform="translate(180, 45)">
                  <circle
                    r="24"
                    fill={`rgba(250, 204, 21, ${bulbOpacity * 0.75})`}
                    stroke="#eab308"
                    strokeWidth="2.5"
                  />
                  <text y="4" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1e293b">
                    {switchClosed ? 'ON' : 'OFF'}
                  </text>
                </g>
                {/* Resistor */}
                <g transform="translate(180, 175)">
                  <rect x="-42" y="-14" width="84" height="28" rx="6" fill="#334155" />
                  <text y="4" textAnchor="middle" fontSize="11" fill="#f8fafc" fontWeight="600">
                    R = {resistance} Ω
                  </text>
                </g>
                {/* Switch indicator */}
                <g transform="translate(310, 110)">
                  <circle r="11" fill={switchClosed ? '#10b981' : '#ef4444'} />
                </g>
              </svg>
              <p className="text-xs text-slate-500 mt-3">
                Ohm’s Law: <strong>I = V / R</strong> · Power: <strong>P = V × I</strong>
              </p>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg">Circuit Controls</h2>
                <button
                  onClick={() => setSwitchClosed((s) => !s)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    switchClosed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  Switch: {switchClosed ? 'Closed' : 'Open'}
                </button>
              </div>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Voltage (V)</span>
                  <span>{voltage} V</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={24}
                  step={1}
                  value={voltage}
                  onChange={(e) => setVoltage(Number(e.target.value))}
                  className="w-full accent-brand-600"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Resistance (Ω)</span>
                  <span>{resistance} Ω</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={1}
                  value={resistance}
                  onChange={(e) => setResistance(Number(e.target.value))}
                  className="w-full accent-brand-600"
                />
              </label>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                  <p className="text-[11px] text-slate-500">Current (I)</p>
                  <p className="font-display font-bold text-xl">{current.toFixed(2)} A</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                  <p className="text-[11px] text-slate-500">Power (P)</p>
                  <p className="font-display font-bold text-xl">{power.toFixed(1)} W</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CHEMISTRY */}
        {tab === 'chemistry' && (
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 flex flex-col items-center justify-center space-y-4">
              <div className="relative w-32 h-36 flex items-end justify-center">
                <div className="w-24 h-28 rounded-b-3xl rounded-t-lg border-4 border-slate-400 dark:border-zinc-600 overflow-hidden flex items-end">
                  <div
                    className="w-full transition-all duration-300"
                    style={{
                      height: `${Math.min(92, 42 + naohAdded * 1.1)}%`,
                      backgroundColor: flaskColor,
                    }}
                  />
                </div>
                <Droplets className="w-5 h-5 text-sky-500 absolute -top-2 animate-pulse" />
              </div>
              <div className="text-center">
                <p className="font-display font-bold text-2xl">pH {pH.toFixed(2)}</p>
                <p className="text-xs font-semibold text-brand-600 dark:text-brand-400 mt-1">
                  {endpointLabel}
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 space-y-5">
              <div>
                <h2 className="font-display font-bold text-lg">
                  Strong Acid–Base Titration (Demo)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  25.0 mL of 0.1 M HCl with phenolphthalein indicator. Add 0.1 M NaOH from the burette.
                </p>
              </div>

              <label className="block space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>NaOH added (mL)</span>
                  <span>{naohAdded.toFixed(1)} mL</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  step={0.5}
                  value={naohAdded}
                  onChange={(e) => setNaohAdded(Number(e.target.value))}
                  className="w-full accent-brand-600"
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setNaohAdded((v) => Math.min(40, v + 5))}
                  className="px-3.5 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
                >
                  +5 mL
                </button>
                <button
                  onClick={() => setNaohAdded((v) => Math.min(40, v + 0.5))}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-semibold"
                >
                  +0.5 mL (Dropwise)
                </button>
                <button
                  onClick={() => setNaohAdded(25)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                >
                  Jump to 25.0 mL
                </button>
                <button
                  onClick={() => setNaohAdded(0)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-semibold inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>

              <p className="text-xs text-slate-600 dark:text-zinc-400 p-3 rounded-xl bg-slate-50 dark:bg-zinc-900">
                Safety note: Virtual simulation only. In a real lab, always wear goggles and add base slowly near the equivalence point (25.0 mL).
              </p>
            </div>
          </div>
        )}

        {/* BIOLOGY */}
        {tab === 'biology' && (
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-lg flex items-center gap-2">
                  <Atom className="w-4 h-4 text-brand-600" />
                  {cellType === 'plant' ? 'Plant Cell' : 'Animal Cell'} Diagram
                </h2>
                <div className="flex rounded-lg border border-slate-200 dark:border-zinc-700 overflow-hidden text-xs font-semibold">
                  <button
                    onClick={() => setCellType('plant')}
                    className={`px-3 py-1.5 ${
                      cellType === 'plant' ? 'bg-brand-600 text-white' : ''
                    }`}
                  >
                    Plant
                  </button>
                  <button
                    onClick={() => {
                      setCellType('animal');
                      if (!activeOrganelle.both) setActiveOrganelle(ORGANELLES[0]);
                    }}
                    className={`px-3 py-1.5 ${
                      cellType === 'animal' ? 'bg-brand-600 text-white' : ''
                    }`}
                  >
                    Animal
                  </button>
                </div>
              </div>

              <div className="relative mx-auto max-w-md aspect-[4/3] flex items-center justify-center">
                <div
                  className={`relative w-full h-full border-4 transition-all ${
                    cellType === 'plant'
                      ? 'rounded-3xl border-emerald-600 bg-emerald-50/40 dark:bg-emerald-500/10'
                      : 'rounded-full border-indigo-500 bg-indigo-50/40 dark:bg-indigo-500/10'
                  }`}
                >
                  {visibleOrganelles.map((org) => (
                    <button
                      key={org.id}
                      onClick={() => setActiveOrganelle(org)}
                      style={{ left: `${org.x}%`, top: `${org.y}%`, backgroundColor: org.color }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-full text-[10px] font-bold text-white shadow transition-transform ${
                        activeOrganelle.id === org.id ? 'scale-110 ring-2 ring-offset-2 ring-slate-900 dark:ring-white' : 'hover:scale-105'
                      }`}
                    >
                      {org.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-500 text-center">
                Click any organelle node to inspect its biological function.
              </p>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 space-y-4">
              <span
                className="inline-block px-2.5 py-1 rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: activeOrganelle.color }}
              >
                {activeOrganelle.both ? 'Plant & Animal Cells' : 'Plant Cells Only'}
              </span>
              <h3 className="font-display font-bold text-2xl">{activeOrganelle.name}</h3>
              <p className="text-sm text-slate-600 dark:text-zinc-300 leading-relaxed">
                {activeOrganelle.role}
              </p>
              <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 space-y-2">
                <p className="text-xs font-semibold text-slate-500">All visible organelles</p>
                <div className="flex flex-wrap gap-2">
                  {visibleOrganelles.map((org) => (
                    <button
                      key={org.id}
                      onClick={() => setActiveOrganelle(org)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                        activeOrganelle.id === org.id
                          ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/15'
                          : 'border-slate-200 dark:border-zinc-700'
                      }`}
                    >
                      {org.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
