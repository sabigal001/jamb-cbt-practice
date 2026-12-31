export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] dark:bg-[#0a0a0c]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-600 to-violet-600 flex items-center justify-center text-white font-display font-bold text-xl shadow-lg animate-pulse">
          λ
        </div>
        <p className="text-xs font-medium text-slate-500 dark:text-zinc-400">Loading Lambda...</p>
      </div>
    </div>
  );
}
