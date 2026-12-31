'use client';

import React, { useState } from 'react';

export interface ChartPoint {
  label: string;
  value: number;
  secondary?: number;
}

interface AdminLineChartProps {
  title: string;
  subtitle?: string;
  data: ChartPoint[];
  color?: string;
  secondaryColor?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  prefix?: string;
  height?: number;
}

export function AdminLineChart({
  title,
  subtitle,
  data,
  color = '#6366f1',
  secondaryColor = '#10b981',
  primaryLabel = 'Primary',
  secondaryLabel,
  prefix = '',
  height = 170,
}: AdminLineChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const w = 520;
  const h = height;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;

  const allVals = data.flatMap((d) =>
    d.secondary !== undefined ? [d.value, d.secondary] : [d.value]
  );
  const maxVal = Math.max(1, ...allVals);
  const niceMax = maxVal <= 4 ? 4 : Math.ceil(maxVal / 4) * 4;

  const xAt = (i: number) =>
    data.length <= 1 ? padL + innerW / 2 : padL + (i / (data.length - 1)) * innerW;
  const yAt = (v: number) => padT + innerH - (v / niceMax) * innerH;

  const primaryLine = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(d.value).toFixed(1)}`)
    .join(' ');
  const primaryArea =
    data.length > 0
      ? `${primaryLine} L${xAt(data.length - 1).toFixed(1)},${(padT + innerH).toFixed(1)} L${xAt(0).toFixed(1)},${(padT + innerH).toFixed(1)} Z`
      : '';

  const secondaryLine =
    secondaryLabel && data.length > 0
      ? data
          .map((d, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(d.secondary ?? 0).toFixed(1)}`)
          .join(' ')
      : '';

  const gridLines = [0, 0.25, 0.5, 0.75, 1];
  const gradId = `grad-${title.replace(/[^a-z0-9]/gi, '').toLowerCase()}`;
  const active = hoverIdx !== null ? data[hoverIdx] : null;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">{title}</h3>
          {subtitle && <p className="text-[11px] text-slate-500 dark:text-zinc-400">{subtitle}</p>}
        </div>
        {active ? (
          <div className="text-right text-[11px] font-semibold">
            <span className="text-slate-400 mr-2">{active.label}</span>
            <span style={{ color }}>
              {prefix}{active.value.toLocaleString()}
            </span>
            {secondaryLabel && active.secondary !== undefined && (
              <span className="ml-2" style={{ color: secondaryColor }}>
                {prefix}{active.secondary.toLocaleString()}
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
              {primaryLabel}
            </span>
            {secondaryLabel && (
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: secondaryColor }} />
                {secondaryLabel}
              </span>
            )}
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-auto overflow-visible select-none"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {gridLines.map((ratio) => {
          const y = padT + innerH * (1 - ratio);
          const labelVal = Math.round(niceMax * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padL}
                x2={w - padR}
                y1={y}
                y2={y}
                stroke="currentColor"
                className="text-slate-200 dark:text-zinc-800"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                className="fill-slate-400 text-[9px]"
              >
                {prefix}{labelVal >= 1000 ? `${(labelVal / 1000).toFixed(0)}k` : labelVal}
              </text>
            </g>
          );
        })}

        {primaryArea && <path d={primaryArea} fill={`url(#${gradId})`} />}
        {primaryLine && (
          <path d={primaryLine} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
        )}
        {secondaryLine && (
          <path
            d={secondaryLine}
            fill="none"
            stroke={secondaryColor}
            strokeWidth={2}
            strokeDasharray="4 2"
            strokeLinejoin="round"
          />
        )}

        {data.map((d, i) => {
          const x = xAt(i);
          const showLabel = i === 0 || i === Math.floor(data.length / 2) || i === data.length - 1;
          return (
            <g key={d.label + i}>
              {hoverIdx === i && (
                <line
                  x1={x}
                  x2={x}
                  y1={padT}
                  y2={padT + innerH}
                  stroke={color}
                  strokeOpacity={0.35}
                  strokeWidth={1}
                />
              )}
              <circle
                cx={x}
                cy={yAt(d.value)}
                r={hoverIdx === i ? 4.5 : 2.5}
                fill={color}
              />
              {secondaryLabel && d.secondary !== undefined && (
                <circle
                  cx={x}
                  cy={yAt(d.secondary)}
                  r={hoverIdx === i ? 4 : 2}
                  fill={secondaryColor}
                />
              )}
              {showLabel && (
                <text
                  x={x}
                  y={h - 6}
                  textAnchor="middle"
                  className="fill-slate-400 text-[9px]"
                >
                  {d.label}
                </text>
              )}
              <rect
                x={x - innerW / Math.max(2, data.length * 2)}
                y={padT}
                width={innerW / Math.max(1, data.length)}
                height={innerH}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
