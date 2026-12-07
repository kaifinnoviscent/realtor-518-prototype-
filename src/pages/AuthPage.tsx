import React, { useId, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Info, ShieldCheck, UserCheck, UserX } from 'lucide-react';
import { DEMO_ADMIN_ACCOUNT, DEMO_BUYER_PASSCODE } from '../data/mockData';
import { usePrototype } from '../state/PrototypeContext';

/**
 * Only allow same-origin, path-relative redirects. Rejects absolute and protocol-relative
 * URLs, backslash tricks and control characters/whitespace (browsers strip tab/newline
 * while parsing, so "/\t/evil.example" would otherwise become "//evil.example").
 */
function safeRedirect(value: string | null): string {
  const fallback = '/buyer';
  // eslint-disable-next-line no-control-regex
  if (!value || !value.startsWith('/') || /[\s\u0000-\u001f\u007f\\]/.test(value)) return fallback;
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}

type AuthField = 'fullName' | 'email' | 'password' | 'confirmPassword';

export function AuthPage({ initialMode = 'login' }: { initialMode?: 'login' | 'register' }) {
  const {
    signInWithCredentials,
    signInBuyerDemo,
    signInAdminDemo,
    signOutBuyerDemo,
    signOutAdminDemo,
    registerBuyerDemo,
    isBuyerSignedIn,
    isAdminDemoSignedIn,
    buyerAccount,
  } = usePrototype();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = safeRedirect(searchParams.get('redirect'));
  const baseId = useId();
  const fieldRefs = {
    fullName: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
    confirmPassword: useRef<HTMLInputElement>(null),
  };
  const [errorField, setErrorField] = useState<AuthField | null>(null);

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');

  const fail = (field: AuthField, message: string) => {
    setError(message);
    setErrorField(field);
    fieldRefs[field].current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'register' && !fullName.trim()) {
      fail('fullName', 'Please enter your full name to create a demo buyer account.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      fail('email', 'Please enter a valid email address (for example, name@domain.com).');
      return;
    }
    if (password.length < 6) {
      fail('password', 'Please enter a password of at least 6 characters (demo validation).');
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      fail('confirmPassword', 'Passwords do not match. Please re-enter your confirmation password.');
      return;
    }

    if (mode === 'login') {
      const result = signInWithCredentials(email, password);
      if (!result.ok) {
        fail(result.field, result.message);
        return;
      }
      setError('');
      setErrorField(null);
      navigate(result.role === 'admin' ? '/admin' : redirectTo);
      return;
    }

    const regResult = registerBuyerDemo({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      passcode: password,
    });
    if (!regResult.ok) {
      fail(regResult.field, regResult.message);
      return;
    }
    setError('');
    setErrorField(null);
    navigate(redirectTo);
  };

  const errorId = `${baseId}-error`;
  const invalidProps = (field: AuthField) =>
    errorField === field ? { 'aria-invalid': true as const, 'aria-describedby': errorId } : {};

  return (
    <section className="section">
      <div className="container container--narrow" style={{ maxWidth: '36rem' }}>
        <div className="surface-card" style={{ padding: 'clamp(1.5rem, 4vw, 2.5rem)' }}>
          <div className="eyebrow">518 Realty Buyer Portal</div>
          <h1 style={{ fontSize: '2.1rem', marginBottom: '0.5rem' }}>
            {mode === 'login' ? 'Sign in to your account' : 'Create a buyer account'}
          </h1>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-slate)', marginBottom: '1.25rem' }}>
            Save favorite homes, manage custom search alerts, and review showing requests.
          </p>

          {isBuyerSignedIn && (
            <div className="alert alert--info" style={{ marginBottom: '1.25rem' }}>
              <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
              <span style={{ fontSize: 'var(--text-sm)' }}>
                You are currently signed in as {buyerAccount.fullName}.{' '}
                <Link to={redirectTo} style={{ fontWeight: 600, textDecoration: 'underline' }}>
                  Continue
                </Link>
              </span>
            </div>
          )}

          {isAdminDemoSignedIn && !isBuyerSignedIn && (
            <div className="alert alert--info" style={{ marginBottom: '1.25rem' }}>
              <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
              <span style={{ fontSize: 'var(--text-sm)' }}>
                You are in Demo Administrator mode.{' '}
                <Link to="/admin" style={{ fontWeight: 600, textDecoration: 'underline' }}>
                  Open Staff Dashboard
                </Link>
              </span>
            </div>
          )}

          <div
            className="segmented-control"
            role="group"
            aria-label="Authentication mode"
            style={{ marginBottom: '1.5rem' }}
          >
            <button
              type="button"
              aria-pressed={mode === 'login'}
              className="segmented-control__btn"
              onClick={() => {
                setMode('login');
                setError('');
                setErrorField(null);
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              aria-pressed={mode === 'register'}
              className="segmented-control__btn"
              onClick={() => {
                setMode('register');
                setError('');
                setErrorField(null);
              }}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div id={errorId} className="alert alert--warning" role="alert" style={{ marginBottom: '1rem' }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <div className="field">
                <label className="field__label" htmlFor={`${baseId}-fullname`}>
                  Full name <span className="field__required" aria-hidden="true">*</span>
                </label>
                <input
                  ref={fieldRefs.fullName}
                  {...invalidProps('fullName')}
                  id={`${baseId}-fullname`}
                  type="text"
                  className="field__input"
                  autoComplete="name"
                  placeholder="Your full name…"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="field">
              <label className="field__label" htmlFor={`${baseId}-email`}>
                Email address <span className="field__required" aria-hidden="true">*</span>
              </label>
              <input
                ref={fieldRefs.email}
                {...invalidProps('email')}
                id={`${baseId}-email`}
                type="email"
                className="field__input"
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                placeholder="claire.bennett@demo-buyer.example…"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {mode === 'register' && (
              <div className="field">
                <label className="field__label" htmlFor={`${baseId}-phone`}>
                  Phone number (optional)
                </label>
                <input
                  id={`${baseId}-phone`}
                  type="tel"
                  className="field__input"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="(518) 555-0131…"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            )}

            <div className="field">
              <label className="field__label" htmlFor={`${baseId}-password`}>
                Password <span className="field__required" aria-hidden="true">*</span>
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  ref={fieldRefs.password}
                  {...invalidProps('password')}
                  id={`${baseId}-password`}
                  type={showPassword ? 'text' : 'password'}
                  className="field__input"
                  style={{ paddingRight: '3rem' }}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="At least 6 characters…"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="icon-btn"
                  style={{ position: 'absolute', right: '4px', minWidth: '38px', minHeight: '38px', border: 0, background: 'transparent' }}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div className="field">
                <label className="field__label" htmlFor={`${baseId}-confirm-password`}>
                  Confirm password <span className="field__required" aria-hidden="true">*</span>
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    ref={fieldRefs.confirmPassword}
                    {...invalidProps('confirmPassword')}
                    id={`${baseId}-confirm-password`}
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="field__input"
                    style={{ paddingRight: '3rem' }}
                    autoComplete="new-password"
                    placeholder="Re-enter password…"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ position: 'absolute', right: '4px', minWidth: '38px', minHeight: '38px', border: 0, background: 'transparent' }}
                    aria-pressed={showConfirmPassword}
                    aria-label={showConfirmPassword ? 'Hide confirmation password' : 'Show confirmation password'}
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                  >
                    {showConfirmPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                  </button>
                </div>
              </div>
            )}

            <button type="submit" className="btn btn--primary btn--full">
              {mode === 'login' ? 'Sign In (Demo Session)' : 'Register Account (Demo Session)'}
            </button>
          </form>

          <div
            style={{
              marginTop: '1.5rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--color-border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
            }}
          >
            <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-muted)' }}>
              Demonstration Accounts (Quick Switch)
            </div>

            <button
              type="button"
              className="btn btn--secondary btn--full"
              onClick={() => {
                signInBuyerDemo({ useSampleBuyer: true });
                navigate(redirectTo);
              }}
            >
              <UserCheck size={15} aria-hidden="true" />
              <span>Quick Demo Entry: Continue as Claire Bennett</span>
            </button>

            <div style={{ display: 'grid', gap: '0.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(12rem, 1fr))' }}>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => {
                  signInBuyerDemo({ buyerId: 'buyer-demo-02' });
                  navigate(redirectTo);
                }}
              >
                Switch to Nora Lindqvist
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => {
                  signInAdminDemo();
                  navigate('/admin');
                }}
              >
                Sign In as Demo Admin
              </button>
              {(isBuyerSignedIn || isAdminDemoSignedIn) && (
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    if (isBuyerSignedIn) signOutBuyerDemo();
                    if (isAdminDemoSignedIn) signOutAdminDemo();
                    navigate('/properties');
                  }}
                >
                  <UserX size={14} aria-hidden="true" />
                  <span>Continue as Guest</span>
                </button>
              )}
            </div>

            <div className="surface-stone" style={{ padding: '0.85rem', fontSize: 'var(--text-xs)', color: 'var(--color-slate)' }}>
              <strong style={{ color: 'var(--color-charcoal)', display: 'block', marginBottom: '0.25rem' }}>
                Simulated Demo Credentials (Testing Only)
              </strong>
              <div>
                <strong>Demo Buyer (Claire):</strong>{' '}
                <code>claire.bennett@demo-buyer.example</code> · Passcode: <code>{DEMO_BUYER_PASSCODE}</code>
              </div>
              <div>
                <strong>Demo Buyer (Nora):</strong>{' '}
                <code>nora.l@example-client.test</code> · Passcode: <code>{DEMO_BUYER_PASSCODE}</code>
              </div>
              <div>
                <strong>Demo Admin:</strong>{' '}
                <code>{DEMO_ADMIN_ACCOUNT.email}</code> · Passcode: <code>{DEMO_ADMIN_ACCOUNT.passcode}</code>
              </div>
            </div>

            <div className="alert alert--info">
              <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
              <span style={{ fontSize: 'var(--text-xs)' }}>
                Simulated authentication only — no real credentials, security tokens, or identity
                provider are connected. Passwords are never stored in browser <code>localStorage</code>.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
