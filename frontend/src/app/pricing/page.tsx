'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, ShieldCheck, X, XCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import { SubscriptionService } from '@/core/services';
import { PRICING_PLANS } from '@/core/tokens';
import type { MockTransaction, PlanConfig } from '@/core/types';

export default function PricingPage() {
  const { user, ensureDemoSession, notify } = useApp();
  const [checkoutPlan, setCheckoutPlan] = useState<PlanConfig | null>(null);
  const [lastTx, setLastTx] = useState<MockTransaction | null>(null);
  const [transactions, setTransactions] = useState<MockTransaction[]>([]);

  useEffect(() => {
    setTransactions(SubscriptionService.getTransactions());
  }, []);

  const currentPlanId = user?.planId || 'free';

  const runDemoCheckout = (simulateFailure: boolean) => {
    if (!checkoutPlan) return;
    ensureDemoSession();
    const tx = SubscriptionService.simulateCheckout(checkoutPlan.id, simulateFailure);
    setLastTx(tx);
    setTransactions(SubscriptionService.getTransactions());
    setCheckoutPlan(null);
    if (simulateFailure) {
      notify('Simulated payment failure recorded.', 'error');
    } else {
      notify(`Demo subscription switched to ${checkoutPlan.name}!`, 'success');
    }
  };

  return (
    <AppShell
      title="Plans & Subscriptions"
      subtitle="Proposed configurable pricing — mock checkout only (no real charges)"
    >
      <div className="space-y-6">
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          Demo Payment Notice: Checkout is simulated via `PaymentService` / `SubscriptionService`. No real payment gateway is connected.
        </div>

        {lastTx && (
          <div
            className={`p-4 rounded-2xl border flex items-start justify-between gap-3 ${
              lastTx.status === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-200'
                : 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-500/10 dark:border-rose-500/30 dark:text-rose-200'
            }`}
          >
            <div className="flex items-start gap-2.5 text-sm">
              {lastTx.status === 'success' ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="font-bold">
                  {lastTx.status === 'success'
                    ? `Mock payment successful — ${lastTx.planName}`
                    : `Mock payment failed — ${lastTx.planName}`}
                </p>
                <p className="text-xs opacity-80 mt-0.5">
                  Ref: {lastTx.reference} · ₦{lastTx.amountNaira.toLocaleString()} (Demonstration)
                </p>
              </div>
            </div>
            <button onClick={() => setLastTx(null)} className="p-1 opacity-70">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-5">
          {PRICING_PLANS.map((plan) => {
            const isCurrent = plan.id === currentPlanId;
            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-6 border flex flex-col ${
                  plan.highlighted
                    ? 'border-brand-500 bg-white dark:bg-[#141420] shadow-soft'
                    : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-lg">{plan.name}</h2>
                  {isCurrent ? (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                      Current
                    </span>
                  ) : plan.highlighted ? (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-600 text-white">
                      Recommended
                    </span>
                  ) : null}
                </div>
                <p className="font-display font-bold text-3xl mt-3">{plan.priceLabel}</p>
                <p className="text-xs text-slate-500 mt-1">{plan.examLimitLabel}</p>
                <p className="text-sm text-slate-600 dark:text-zinc-400 mt-3">{plan.description}</p>
                <ul className="mt-5 space-y-2.5 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => setCheckoutPlan(plan)}
                  disabled={isCurrent}
                  className={`mt-6 w-full py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 ${
                    plan.highlighted
                      ? 'bg-brand-600 hover:bg-brand-700 text-white'
                      : 'border border-slate-300 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  {isCurrent ? 'Active Plan' : `Select ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>

        {/* Transaction history */}
        <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-3">
          <h3 className="font-display font-bold text-base">Mock Transaction History</h3>
          {transactions.length === 0 ? (
            <p className="text-xs text-slate-500">No simulated transactions yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800">
              {transactions.map((tx) => (
                <div key={tx.id} className="py-2.5 flex items-center justify-between text-xs gap-4">
                  <div>
                    <p className="font-semibold">
                      {tx.planName} · ₦{tx.amountNaira.toLocaleString()}
                    </p>
                    <p className="text-slate-500">
                      {tx.reference} · {tx.createdAt}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full font-semibold ${
                      tx.status === 'success'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                    }`}
                  >
                    {tx.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Mock Checkout Modal */}
      {checkoutPlan && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#121216] border border-slate-200 dark:border-zinc-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-brand-600" />
                Demo Checkout
              </h3>
              <button onClick={() => setCheckoutPlan(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-900 space-y-1 text-sm">
              <p className="font-bold">{checkoutPlan.name} Plan</p>
              <p className="text-slate-600 dark:text-zinc-400">{checkoutPlan.priceLabel}</p>
            </div>
            <p className="text-xs text-slate-500">
              No card details are collected. Choose an outcome below to test the success and failure flows:
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => runDemoCheckout(false)}
                className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                Simulate Success
              </button>
              <button
                onClick={() => runDemoCheckout(true)}
                className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                Simulate Failure
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
