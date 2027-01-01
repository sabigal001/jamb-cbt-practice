'use client';

import React from 'react';
import { motion } from 'framer-motion';

export function LambdaSplash({ message = 'Preparing your workspace...' }: { message?: string }) {
  return (
    <div className="fixed inset-0 z-[100] bg-[#07070d] text-white flex flex-col items-center justify-center p-6 overflow-hidden">
      {/* Subtle animated ambient aura */}
      <motion.div
        animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0.6, 0.35] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute w-72 h-72 rounded-full blur-3xl pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(99,102,241,0.55) 0%, rgba(139,92,246,0.22) 50%, transparent 75%)',
        }}
      />

      <div className="relative flex flex-col items-center gap-5">
        <motion.div
          initial={{ scale: 0.72, opacity: 0, rotate: -10 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-brand-600 via-indigo-600 to-violet-600 flex items-center justify-center shadow-2xl shadow-brand-600/40"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-10 h-10 text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <motion.path
              d="M6 19L12.5 5L18 19"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.75, ease: 'easeInOut' }}
            />
            <motion.path
              d="M9.8 11.5L6.5 19"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.55, delay: 0.25, ease: 'easeInOut' }}
            />
          </svg>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="text-center space-y-2"
        >
          <h1 className="font-display font-bold text-3xl tracking-tight text-white">
            Lambda
          </h1>
          <p className="text-xs text-zinc-400">{message}</p>
        </motion.div>

        <div className="w-36 h-1 rounded-full bg-white/10 overflow-hidden mt-1">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '200%' }}
            transition={{ duration: 1.25, repeat: Infinity, ease: 'easeInOut' }}
            className="w-1/2 h-full rounded-full bg-gradient-to-r from-indigo-400 via-cyan-300 to-violet-400"
          />
        </div>
      </div>
    </div>
  );
}
