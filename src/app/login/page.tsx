'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { mockStaff } from '@/lib/mock-data';
import { Delete, LogIn } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const router = useRouter();
  const { setOrgId, login } = useAuthStore();

  const [step, setStep] = useState<'org' | 'pin'>('org');
  const [orgIdInput, setOrgIdInput] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Handle PIN entry
  const handlePinDigit = useCallback(
    (digit: string) => {
      if (pin.length >= 4) return;
      const newPin = pin + digit;
      setPin(newPin);
      setError('');

      // Auto-submit on 4 digits
      if (newPin.length === 4) {
        setIsLoading(true);
        // Mock validation
        setTimeout(() => {
          const staff = mockStaff.find((s) => s.pinHash === newPin);
          if (staff) {
            setOrgId(orgIdInput);
            login(staff.id, staff.name, staff.role);
            router.replace('/dashboard');
          } else {
            setError('Wrong PIN. Try again.');
            setPin('');
            setIsLoading(false);
          }
        }, 400);
      }
    },
    [pin, orgIdInput, setOrgId, login, router]
  );

  const handlePinDelete = useCallback(() => {
    setPin((prev) => prev.slice(0, -1));
    setError('');
  }, []);

  // Keyboard support for PIN
  useEffect(() => {
    if (step !== 'pin') return;
    const handler = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handlePinDigit(e.key);
      } else if (e.key === 'Backspace') {
        handlePinDelete();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [step, handlePinDigit, handlePinDelete]);

  const handleOrgSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgIdInput.trim()) {
      setError('Enter your Organisation ID');
      return;
    }
    setError('');
    setStep('pin');
  };

  // ===== ORG ID STEP =====
  if (step === 'org') {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-6">
        {/* Logo / Brand */}
        <div className="mb-10 flex flex-col items-center gap-2">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl green-gradient gold-border-strong">
            <span className="text-2xl">🎱</span>
          </div>
          <h1 className="heading text-3xl text-gold-cushion mt-3">SnookBook</h1>
          <p className="text-sm text-muted-foreground">
            Parlour Manager
          </p>
        </div>

        {/* Org ID Form */}
        <form onSubmit={handleOrgSubmit} className="w-full max-w-sm">
          <div className="mb-2">
            <label
              htmlFor="org-id"
              className="mb-2 block text-sm font-medium text-ivory-ball/80"
            >
              Organisation ID
            </label>
            <input
              id="org-id"
              type="text"
              value={orgIdInput}
              onChange={(e) => {
                setOrgIdInput(e.target.value);
                setError('');
              }}
              placeholder="e.g. ROYAL-001"
              className={cn(
                'w-full rounded-xl border bg-card px-4 py-3.5 text-base text-ivory-ball placeholder:text-muted-foreground/50',
                'focus:outline-none focus:ring-2 focus:ring-gold-cushion/50 focus:border-gold-cushion/50',
                'transition-all duration-200',
                error
                  ? 'border-red-ball/50'
                  : 'border-gold-cushion/20'
              )}
              autoComplete="off"
              autoFocus
            />
          </div>

          {error && (
            <p className="mt-2 text-sm text-red-ball animate-in fade-in">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gold-cushion px-4 py-3.5 text-base font-semibold text-black-ball transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
          >
            <LogIn size={18} />
            Continue
          </button>

          <p className="mt-6 text-center text-xs text-muted-foreground/60">
            Your organisation ID was provided when you registered.
            <br />
            Contact support if you don&apos;t have one.
          </p>
        </form>
      </div>
    );
  }

  // ===== PIN STEP =====
  return (
    <div className="flex min-h-dvh flex-col items-center justify-between bg-background px-6 py-10">
      {/* Top section */}
      <div className="flex flex-col items-center gap-2 pt-6">
        <button
          onClick={() => {
            setStep('org');
            setPin('');
            setError('');
          }}
          className="mb-4 text-sm text-muted-foreground hover:text-ivory-ball transition-colors"
        >
          ← Back to Organisation
        </button>
        <h1 className="heading text-2xl text-ivory-ball">Enter your PIN</h1>
        <p className="text-sm text-muted-foreground">
          4-digit staff PIN for{' '}
          <span className="text-gold-cushion font-medium">{orgIdInput}</span>
        </p>
      </div>

      {/* PIN Dots */}
      <div className="flex items-center gap-4 py-8">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={cn(
              'h-4 w-4 rounded-full transition-all duration-200',
              i < pin.length
                ? 'bg-gold-cushion scale-110 gold-glow'
                : 'bg-muted border border-gold-cushion/20',
              isLoading && i < pin.length && 'animate-pulse'
            )}
          />
        ))}
      </div>

      {/* Error */}
      {error && (
        <p className="text-sm text-red-ball font-medium animate-in fade-in -mt-4 mb-2">
          {error}
        </p>
      )}

      {/* PIN Pad */}
      <div className="w-full max-w-xs">
        <div className="grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map(
            (key) => {
              if (key === '') return <div key="empty" />;
              if (key === 'del') {
                return (
                  <button
                    key="del"
                    onClick={handlePinDelete}
                    disabled={isLoading}
                    className="flex h-16 items-center justify-center rounded-2xl text-ivory-ball/60 transition-all duration-150 hover:bg-green-mid/20 active:scale-95 disabled:opacity-40"
                  >
                    <Delete size={24} />
                  </button>
                );
              }
              return (
                <button
                  key={key}
                  onClick={() => handlePinDigit(key)}
                  disabled={isLoading}
                  className="flex h-16 items-center justify-center rounded-2xl text-2xl font-semibold text-ivory-ball transition-all duration-150 hover:bg-green-mid/20 active:scale-95 active:bg-gold-cushion/10 disabled:opacity-40"
                >
                  {key}
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* Hint */}
      <p className="mt-6 text-center text-xs text-muted-foreground/50 pb-4">
        Demo PINs: <span className="text-gold-cushion/60">1234</span> (Owner) ·{' '}
        <span className="text-gold-cushion/60">5678</span> (Staff)
      </p>
    </div>
  );
}
