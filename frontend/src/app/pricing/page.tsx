'use client';

import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Landmark,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useApp } from '@/context/AppContext';
import { SubscriptionService } from '@/core/services';
import { PRICING_PLANS } from '@/core/tokens';
import type { MockTransaction, PlanConfig } from '@/core/types';

const PALMPAY_ACCOUNT = {
  bank: 'PalmPay',
  number: '8037498774',
  name: 'Alabi Muiz',
};

export default function PricingPage() {
  const { user, startGuestSession, notify } = useApp();
  const [checkoutPlan, setCheckoutPlan] = useState<PlanConfig | null>(null);
  const [lastTx, setLastTx] = useState<MockTransaction | null>(null);
  const [transactions, setTransactions] = useState<MockTransaction[]>([]);
  const [copied, setCopied] = useState(false);
  const [receiptName, setReceiptName] = useState('');
  const [receiptPreview, setReceiptPreview] = useState('');

  useEffect(() => {
    setTransactions(SubscriptionService.getTransactions());
  }, []);

  const currentPlanId = user?.planId || 'free';

  const copyAccount = async () => {
    try {
      await navigator.clipboard.writeText(PALMPAY_ACCOUNT.number);
      setCopied(true);
      notify('Account number copied!', 'success');
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(20);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Copy the account number: 8037498774', 'info');
    }
  };

  const handleReceiptChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReceiptName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setReceiptPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submitManualPayment = () => {
    if (!checkoutPlan) return;
    if (!receiptName) {
      notify('Please upload your payment receipt before submitting.', 'error');
      return;
    }
    startGuestSession();
    const tx = SubscriptionService.simulateCheckout(checkoutPlan.id, false);
    setLastTx(tx);
    setTransactions(SubscriptionService.getTransactions());
    setCheckoutPlan(null);
    setReceiptName('');
    setReceiptPreview('');
    notify(`Receipt submitted for ${checkoutPlan.name}. Pending quick verification!`, 'success');
  };

  return (
    <AppShell
      title="Plans & Subscriptions"
      subtitle="Free tier includes 3 CBT exams and 1 AI question daily. Upgrade for unlimited access."
    >
      <div className="space-y-6">
        {/* Manual payment info banner */}
        <div className="p-4 rounded-2xl bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-500/30 text-xs sm:text-sm text-brand-900 dark:text-brand-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Direct bank transfer supported via <strong>{PALMPAY_ACCOUNT.bank}</strong> —{' '}
              <strong className="font-mono">{PALMPAY_ACCOUNT.number}</strong> ({PALMPAY_ACCOUNT.name}).
            </span>
          </div>
          <button
            type="button"
            onClick={copyAccount}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-brand-200 dark:border-brand-500/30 text-xs font-semibold shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Number'}
          </button>
        </div>

        {lastTx && (
          <div className="p-4 rounded-2xl border bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-200 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Payment receipt recorded — {lastTx.planName}</p>
                <p className="text-xs opacity-80 mt-0.5">
                  Ref: {lastTx.reference} · ₦{lastTx.amountNaira.toLocaleString()}
                </p>
              </div>
            </div>
            <button onClick={() => setLastTx(null)} className="p-1 opacity-70">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="grid md:grid-cols-3 gap-4 sm:gap-5">
          {PRICING_PLANS.map((plan) => {
            const isCurrent = plan.id === currentPlanId;
            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-5 sm:p-6 border flex flex-col ${
                  plan.highlighted
                    ? 'border-brand-500 bg-white dark:bg-[#141420] shadow-soft'
                    : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-lg">{plan.name}</h2>
                  {isCurrent ? (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                      Current
                    </span>
                  ) : plan.highlighted ? (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-brand-600 text-white">
                      Best Value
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
                  disabled={isCurrent || plan.id === 'free'}
                  className={`mt-6 w-full py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 ${
                    plan.highlighted
                      ? 'bg-brand-600 hover:bg-brand-700 text-white'
                      : 'border border-slate-300 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  {isCurrent
                    ? 'Active Plan'
                    : plan.id === 'free'
                    ? 'Included Free'
                    : `Pay for ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>

        {/* Transaction history */}
        <section className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-5 space-y-3">
          <h3 className="font-display font-bold text-base">Transaction History</h3>
          {transactions.length === 0 ? (
            <p className="text-xs text-slate-500">No payments recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800">
              {transactions.map((tx) => (
                <div key={tx.id} className="py-2.5 flex items-center justify-between text-xs gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">
                      {tx.planName} · ₦{tx.amountNaira.toLocaleString()}
                    </p>
                    <p className="text-slate-500 truncate">
                      {tx.reference} · {tx.createdAt}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 shrink-0">
                    {tx.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Manual PalmPay Transfer Checkout Modal */}
      {checkoutPlan && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#121216] border border-slate-200 dark:border-zinc-800 p-5 sm:p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg flex items-center gap-2">
                <Landmark className="w-5 h-5 text-brand-600" />
                Manual Bank Transfer
              </h3>
              <button
                onClick={() => {
                  setCheckoutPlan(null);
                  setReceiptName('');
                  setReceiptPreview('');
                }}
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Plan</span>
                <span className="font-bold">{checkoutPlan.name} ({checkoutPlan.priceLabel})</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Bank</span>
                <span className="font-semibold">{PALMPAY_ACCOUNT.bank}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Account No.</span>
                <button
                  type="button"
                  onClick={copyAccount}
                  className="inline-flex items-center gap-1.5 font-mono font-bold text-brand-600 dark:text-brand-400"
                >
                  {PALMPAY_ACCOUNT.number}
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Account Name</span>
                <span className="font-semibold">{PALMPAY_ACCOUNT.name}</span>
              </div>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-zinc-300">
                Upload Transfer Receipt
              </span>
              <div className="relative rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-900/60 p-4 text-center cursor-pointer hover:border-brand-500 transition-colors">
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleReceiptChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                {receiptPreview && receiptPreview.startsWith('data:image') ? (
                  <img
                    src={receiptPreview}
                    alt="Receipt preview"
                    className="mx-auto max-h-32 rounded-lg object-contain mb-2"
                  />
                ) : (
                  <Upload className="w-5 h-5 mx-auto text-slate-400 mb-1.5" />
                )}
                <p className="text-xs font-medium text-slate-700 dark:text-zinc-300 truncate">
                  {receiptName || 'Tap to select receipt screenshot (JPG, PNG, PDF)'}
                </p>
              </div>
            </label>

            <button
              type="button"
              onClick={submitManualPayment}
              className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors"
            >
              Submit Receipt
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
