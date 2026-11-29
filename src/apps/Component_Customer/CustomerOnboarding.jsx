import { useState } from 'react';
import {
  FiArrowLeft, FiArrowRight, FiCheckCircle, FiEye, FiEyeOff, FiLock,
  FiMail, FiMapPin, FiPhone, FiRefreshCw, FiShield, FiTag, FiUser
} from 'react-icons/fi';
import logo from '../../assets/AquaBest logo.png';
import {
  DEMO_VERIFIED_CUSTOMER,
  normalizePhonePH,
  resendVerificationEmail,
  signInCustomer,
  signUpCustomer,
  validatePasswordStrength,
  verifyCustomerEmail
} from '../../services/customerAuth.js';

const initialSignup = {
  fullName: '',
  phone: '',
  email: '',
  password: '',
  confirmPassword: '',
  street: '',
  barangay: 'Fairview',
  landmark: '',
  gallonLabel: ''
};

export default function CustomerOnboarding({ onComplete, pendingCustomer = null, initialMode = 'signin' }) {
  const [stage, setStage] = useState(() => (pendingCustomer && !pendingCustomer.emailVerified ? 'verify' : initialMode));
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [signup, setSignup] = useState(initialSignup);
  const [showSignupPw, setShowSignupPw] = useState(false);
  const [verifyEmailAddr, setVerifyEmailAddr] = useState(pendingCustomer?.email || '');
  const [verifyCode, setVerifyCode] = useState('');
  const [localCodeHint, setLocalCodeHint] = useState('');
  const [unverifiedProfile, setUnverifiedProfile] = useState(pendingCustomer || null);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const pwStrength = validatePasswordStrength(signup.password);
  const phoneNormalized = normalizePhonePH(signup.phone);

  const setSignupField = (key, val) => {
    setSignup((prev) => ({ ...prev, [key]: val }));
    setError('');
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    setStatusMsg('');
    setBusy(true);
    try {
      const res = await signInCustomer({ email: loginEmail, password: loginPassword });
      if (res.requiresVerification) {
        setUnverifiedProfile(res.customer);
        setVerifyEmailAddr(res.customer.email);
        setLocalCodeHint(res.localVerificationCode || '');
        setVerifyCode('');
        setStage('verify');
        setStatusMsg('Your email address is not verified yet. Enter your 6-digit verification code to unlock water ordering.');
      } else {
        onComplete(res.customer);
      }
    } catch (err) {
      setError(err?.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    setStatusMsg('');
    setBusy(true);
    try {
      const res = await signUpCustomer({
        fullName: signup.fullName,
        phone: signup.phone,
        email: signup.email,
        password: signup.password,
        confirmPassword: signup.confirmPassword,
        gallonLabel: signup.gallonLabel,
        address: {
          street: signup.street,
          barangay: signup.barangay,
          city: 'Quezon City',
          landmark: signup.landmark
        }
      });
      if (res.requiresVerification) {
        setUnverifiedProfile(res.customer);
        setVerifyEmailAddr(res.customer.email);
        setLocalCodeHint(res.localVerificationCode || '');
        setVerifyCode('');
        setStage('verify');
        setStatusMsg(`Verification email dispatched to ${res.customer.email}. Confirm your email to place delivery orders.`);
      } else {
        onComplete(res.customer);
      }
    } catch (err) {
      setError(err?.message || 'Could not create account.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyEmail = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      const res = await verifyCustomerEmail({ email: verifyEmailAddr, code: verifyCode });
      onComplete(res.customer);
    } catch (err) {
      setError(err?.message || 'Verification failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    if (busy || !verifyEmailAddr) return;
    setError('');
    setBusy(true);
    try {
      const res = await resendVerificationEmail(verifyEmailAddr);
      if (res.localVerificationCode) setLocalCodeHint(res.localVerificationCode);
      setStatusMsg(`A fresh verification email has been sent to ${verifyEmailAddr}.`);
    } catch (err) {
      setError(err?.message || 'Could not resend verification email.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="onboarding-shell">
      <div className="onboarding-top">
        <img src={logo} alt="AquaBest" />
        <span className="onboarding-station-pill">Milan Residenze · Fairview, QC</span>
      </div>

      {stage !== 'verify' && (
        <div className="onboarding-mode-switch" role="tablist" aria-label="Customer account options">
          <button
            type="button"
            role="tab"
            aria-selected={stage === 'signin'}
            className={stage === 'signin' ? 'active' : ''}
            onClick={() => { setStage('signin'); setError(''); setStatusMsg(''); }}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={stage === 'signup'}
            className={stage === 'signup' ? 'active' : ''}
            onClick={() => { setStage('signup'); setError(''); setStatusMsg(''); }}
          >
            Create Account
          </button>
        </div>
      )}

      {stage === 'signin' && (
        <section className="onboarding-step" aria-labelledby="customer-signin-title">
          <h1 id="customer-signin-title">Welcome back to AquaBest</h1>
          <p>Sign in with your verified email and password to order purified or alkaline water.</p>
          <form onSubmit={handleSignIn} className="onboarding-form" noValidate>
            <label htmlFor="cust-login-email">Email address</label>
            <div className="field-with-icon">
              <FiMail aria-hidden="true" />
              <input
                id="cust-login-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => { setLoginEmail(e.target.value); setError(''); }}
                placeholder="you@example.com"
                required
              />
            </div>

            <label htmlFor="cust-login-password">Password</label>
            <div className="field-with-icon field-password">
              <FiLock aria-hidden="true" />
              <input
                id="cust-login-password"
                type={showLoginPw ? 'text' : 'password'}
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => { setLoginPassword(e.target.value); setError(''); }}
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                className="pw-toggle-btn"
                aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                onClick={() => setShowLoginPw((v) => !v)}
              >
                {showLoginPw ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            {error && <p className="onboarding-error" role="alert">{error}</p>}
            <button type="submit" className="btn order-primary" disabled={busy || !loginEmail.trim() || !loginPassword}>
              {busy ? 'Signing in…' : 'Sign In'} <FiArrowRight />
            </button>
          </form>

          <div className="onboarding-demo-box">
            <strong>Quick verified demo account</strong>
            <p>{DEMO_VERIFIED_CUSTOMER.fullName} · <code>{DEMO_VERIFIED_CUSTOMER.email}</code> / <code>{DEMO_VERIFIED_CUSTOMER.password}</code></p>
            <button
              type="button"
              className="onboarding-demo-fill"
              onClick={() => {
                setLoginEmail(DEMO_VERIFIED_CUSTOMER.email);
                setLoginPassword(DEMO_VERIFIED_CUSTOMER.password);
                setError('');
              }}
            >
              Fill Verified Demo Account
            </button>
          </div>
        </section>
      )}

      {stage === 'signup' && (
        <section className="onboarding-step" aria-labelledby="customer-signup-title">
          <h1 id="customer-signup-title">Create your AquaBest account</h1>
          <p>Verify your email once to save your Milan Residenze / Fairview address and gallon label.</p>
          <form onSubmit={handleSignUp} className="onboarding-form" noValidate>
            <label htmlFor="signup-name"><FiUser aria-hidden="true" /> Full name</label>
            <input
              id="signup-name"
              className="form-control"
              autoComplete="name"
              value={signup.fullName}
              onChange={(e) => setSignupField('fullName', e.target.value)}
              placeholder="e.g. Maria Clara Santos"
              required
            />

            <label htmlFor="signup-phone"><FiPhone aria-hidden="true" /> Philippine mobile number</label>
            <input
              id="signup-phone"
              className="form-control"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={signup.phone}
              onChange={(e) => setSignupField('phone', e.target.value)}
              placeholder="09171234567 or +639171234567"
              required
            />
            <small className={signup.phone && !phoneNormalized ? 'field-warn' : ''}>
              {phoneNormalized ? `Normalized contact: ${phoneNormalized}` : 'Accepted format: 09XXXXXXXXX or +639XXXXXXXXX'}
            </small>

            <label htmlFor="signup-email"><FiMail aria-hidden="true" /> Email address (verification required)</label>
            <input
              id="signup-email"
              className="form-control"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={signup.email}
              onChange={(e) => setSignupField('email', e.target.value)}
              placeholder="you@example.com"
              required
            />

            <label htmlFor="signup-password"><FiLock aria-hidden="true" /> Password</label>
            <div className="field-with-icon field-password">
              <FiLock aria-hidden="true" />
              <input
                id="signup-password"
                type={showSignupPw ? 'text' : 'password'}
                autoComplete="new-password"
                value={signup.password}
                onChange={(e) => setSignupField('password', e.target.value)}
                placeholder="Minimum 8 characters, letters & numbers"
                required
              />
              <button
                type="button"
                className="pw-toggle-btn"
                aria-label={showSignupPw ? 'Hide password' : 'Show password'}
                onClick={() => setShowSignupPw((v) => !v)}
              >
                {showSignupPw ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {signup.password && (
              <div className={`pw-strength pw-strength-${pwStrength.score}`} aria-live="polite">
                <span>Strength: <strong>{pwStrength.label}</strong></span>
                {!pwStrength.valid && <small>{pwStrength.errors.join(' · ')}</small>}
              </div>
            )}

            <label htmlFor="signup-confirm">Confirm password</label>
            <input
              id="signup-confirm"
              className="form-control"
              type={showSignupPw ? 'text' : 'password'}
              autoComplete="new-password"
              value={signup.confirmPassword}
              onChange={(e) => setSignupField('confirmPassword', e.target.value)}
              placeholder="Re-enter password"
              required
            />

            <h2><FiMapPin aria-hidden="true" /> Default delivery address</h2>
            <label htmlFor="signup-street">House / Unit / Tower &amp; Street</label>
            <input
              id="signup-street"
              className="form-control"
              autoComplete="address-line1"
              value={signup.street}
              onChange={(e) => setSignupField('street', e.target.value)}
              placeholder="e.g. Blk 4 Lot 12, Milan Residenze or Tower 9 Unit 111"
              required
            />

            <label htmlFor="signup-barangay">Barangay / Area</label>
            <input
              id="signup-barangay"
              className="form-control"
              value={signup.barangay}
              onChange={(e) => setSignupField('barangay', e.target.value)}
              placeholder="Fairview, Quezon City"
              required
            />

            <label htmlFor="signup-landmark">Landmark (optional)</label>
            <input
              id="signup-landmark"
              className="form-control"
              value={signup.landmark}
              onChange={(e) => setSignupField('landmark', e.target.value)}
              placeholder="Nearby gate, lobby, or landmark"
            />

            <label htmlFor="signup-gallon-label"><FiTag aria-hidden="true" /> Gallon Label / Unit Tag (optional)</label>
            <input
              id="signup-gallon-label"
              className="form-control"
              value={signup.gallonLabel}
              onChange={(e) => setSignupField('gallonLabel', e.target.value)}
              placeholder="e.g. T9-111, Blk 4 Lot 12 Milan, Ayala — BDO"
              maxLength={40}
            />
            <small>Printed on your order tickets so riders match your exact gallons every refill.</small>

            {error && <p className="onboarding-error" role="alert">{error}</p>}
            <button type="submit" className="btn order-primary" disabled={busy}>
              {busy ? 'Creating account…' : 'Create Account & Send Verification'} <FiArrowRight />
            </button>
          </form>
        </section>
      )}

      {stage === 'verify' && (
        <section className="onboarding-step otp-stage" aria-labelledby="verify-email-title">
          <button type="button" className="onboarding-back" onClick={() => { setStage('signin'); setError(''); }}>
            <FiArrowLeft /> Back to Sign In
          </button>
          <div className="onboarding-symbol"><FiShield size={30} /></div>
          <h1 id="verify-email-title">Verify your email</h1>
          <p>
            Mandatory verification is required before placing delivery orders. We sent a 6-digit code to{' '}
            <strong>{verifyEmailAddr}</strong>.
          </p>
          {statusMsg && <div className="onboarding-verified" role="status"><FiCheckCircle /> {statusMsg}</div>}
          {localCodeHint && (
            <div className="onboarding-local-code" role="status">
              <span>Local demo email preview code:</span>
              <strong data-testid="local-verification-code">{localCodeHint}</strong>
            </div>
          )}
          <form className="onboarding-form" onSubmit={handleVerifyEmail}>
            <label htmlFor="email-verify-code">6-digit email verification code</label>
            <input
              id="email-verify-code"
              className="otp-input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={verifyCode}
              onChange={(e) => { setVerifyCode(e.target.value.replace(/\D/g, '')); setError(''); }}
              placeholder="••••••"
              required
            />
            {error && <p className="onboarding-error" role="alert">{error}</p>}
            <button type="submit" className="btn order-primary" disabled={busy || verifyCode.length !== 6}>
              {busy ? 'Verifying…' : 'Verify Email & Continue'} <FiArrowRight />
            </button>
          </form>

          <div className="onboarding-verify-actions">
            <button type="button" className="onboarding-text-action" onClick={handleResend} disabled={busy}>
              <FiRefreshCw /> Resend Verification Email
            </button>
            {unverifiedProfile && (
              <button
                type="button"
                className="onboarding-text-action muted"
                onClick={() => onComplete(unverifiedProfile)}
              >
                Browse catalog first (ordering locked until verified)
              </button>
            )}
          </div>
        </section>
      )}

      <p className="onboarding-footer">
        <FiLock aria-hidden="true" /> AquaBest Milan Residenze ·{' '}
        <a href="?view=business">Station Staff / Business Portal</a>
      </p>
    </main>
  );
}
