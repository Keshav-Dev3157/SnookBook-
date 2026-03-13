'use client';

import { PageHeader } from '@/components/layout/page-header';
import { mockDailyReport } from '@/lib/mock-data';
import { formatCurrency } from '@/lib/constants';
import {
  TrendingUp,
  Banknote,
  Smartphone,
  AlertTriangle,
  CheckCircle2,
  Calculator,
  Share2,
  Camera,
} from 'lucide-react';

export default function ReportPage() {
  const r = mockDailyReport;

  const metrics = [
    {
      label: 'Total Sessions',
      value: r.totalSessions.toString(),
      icon: TrendingUp,
      color: 'text-ivory-ball',
      bg: 'bg-green-mid/15',
    },
    {
      label: 'Total Revenue',
      value: formatCurrency(r.totalRevenue),
      icon: Calculator,
      color: 'text-gold-cushion',
      bg: 'bg-gold-cushion/10',
    },
    {
      label: 'Cash Collected',
      value: formatCurrency(r.cashCollected),
      icon: Banknote,
      color: 'text-green-light',
      bg: 'bg-green-light/10',
    },
    {
      label: 'UPI Collected',
      value: formatCurrency(r.upiCollected),
      icon: Smartphone,
      color: 'text-gold-cushion',
      bg: 'bg-gold-cushion/10',
    },
    {
      label: 'New Udhar Added',
      value: formatCurrency(r.newUdharAdded),
      icon: AlertTriangle,
      color: 'text-red-ball',
      bg: 'bg-red-ball/10',
    },
    {
      label: 'Udhar Settled',
      value: formatCurrency(r.udharSettled),
      icon: CheckCircle2,
      color: 'text-green-light',
      bg: 'bg-green-light/10',
    },
  ];

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <>
      <PageHeader title="Daily Report" subtitle={today} showBack />

      <div className="px-4 py-4 space-y-4">
        {/* Screenshot-friendly report card */}
        <div
          className="rounded-2xl gold-border-strong bg-gradient-to-b from-card to-background p-5 space-y-5"
          id="report-card"
        >
          {/* Branding */}
          <div className="text-center space-y-1">
            <h2 className="heading text-2xl text-gold-cushion">SnookBook</h2>
            <p className="text-xs text-muted-foreground">{today}</p>
          </div>

          {/* Net Cash */}
          <div className="rounded-2xl green-gradient p-5 text-center gold-border">
            <p className="text-xs text-ivory-ball/60 mb-1">
              Net Cash in Hand
            </p>
            <p className="heading text-4xl text-ivory-ball">
              {formatCurrency(r.netCashInHand)}
            </p>
            <p className="text-[11px] text-ivory-ball/40 mt-1">
              Cash + UPI (excluding udhar)
            </p>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-3">
            {metrics.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.label}
                  className={`rounded-xl ${m.bg} p-3.5 space-y-1.5`}
                >
                  <div className="flex items-center gap-2">
                    <Icon size={14} className={m.color} />
                    <span className="text-[11px] text-muted-foreground">
                      {m.label}
                    </span>
                  </div>
                  <p className={`heading text-lg ${m.color}`}>{m.value}</p>
                </div>
              );
            })}
          </div>

          {/* Divider */}
          <div className="border-t border-gold-cushion/10" />

          {/* Revenue Breakdown Bar */}
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wider">
              Revenue Breakdown
            </p>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted/50">
              <div
                className="bg-green-light/80 transition-all"
                style={{
                  width: `${(r.cashCollected / r.totalRevenue) * 100}%`,
                }}
              />
              <div
                className="bg-gold-cushion/80 transition-all"
                style={{
                  width: `${(r.upiCollected / r.totalRevenue) * 100}%`,
                }}
              />
              <div
                className="bg-red-ball/80 transition-all"
                style={{
                  width: `${(r.newUdharAdded / r.totalRevenue) * 100}%`,
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px]">
              <span className="flex items-center gap-1 text-green-light">
                <span className="h-2 w-2 rounded-full bg-green-light/80" />
                Cash {Math.round((r.cashCollected / r.totalRevenue) * 100)}%
              </span>
              <span className="flex items-center gap-1 text-gold-cushion">
                <span className="h-2 w-2 rounded-full bg-gold-cushion/80" />
                UPI {Math.round((r.upiCollected / r.totalRevenue) * 100)}%
              </span>
              <span className="flex items-center gap-1 text-red-ball">
                <span className="h-2 w-2 rounded-full bg-red-ball/80" />
                Udhar {Math.round((r.newUdharAdded / r.totalRevenue) * 100)}%
              </span>
            </div>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex gap-3">
          <button className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gold-cushion py-3 text-sm font-semibold text-black-ball active:scale-[0.98]">
            <Camera size={16} />
            Screenshot
          </button>
          <button className="flex flex-1 items-center justify-center gap-2 rounded-xl gold-border bg-card py-3 text-sm font-medium text-ivory-ball active:scale-[0.98]">
            <Share2 size={16} />
            Share
          </button>
        </div>
      </div>
    </>
  );
}
