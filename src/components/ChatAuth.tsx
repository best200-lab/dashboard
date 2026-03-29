import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, Mail, Lock, User, Briefcase } from 'lucide-react';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import { supabase } from '@/integrations/supabase/client';

const ROBOT_IMG = 'https://phmywmbqvaforkjohoza.supabase.co/storage/v1/object/public/avatars/steelrobot.png';
const LOGO_IMG  = 'https://asmostaidymrcesixebq.supabase.co/storage/v1/object/public/asset/juristlogo.png';

/* ─── Base input style ──────────────────────────────────────────────────── */
const inputStyle: React.CSSProperties = {
  width: '100%',
  height: '48px',
  paddingLeft: '2.75rem',
  paddingRight: '0.875rem',
  backgroundColor: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(201,168,76,0.2)',
  borderRadius: '10px',
  color: '#f3f0e8',
  fontSize: '0.875rem',
  outline: 'none',
  transition: 'border-color 0.2s, background-color 0.2s',
  fontFamily: 'inherit',
  caretColor: '#C9A84C',
};

/* ─── Gold icon wrapper ───────────────────────────────────────────────────── */
const FieldIcon = ({ children }: { children: React.ReactNode }) => (
  <span style={{
    position: 'absolute', left: '0.875rem', top: '50%',
    transform: 'translateY(-50%)', color: '#C9A84C', opacity: 0.7,
    pointerEvents: 'none', display: 'flex',
  }}>
    {children}
  </span>
);

/* ─── Split-panel shell ──────────────────────────────────────────────────── */
const Shell = ({ children }: { children: React.ReactNode }) => (
  <div style={{
    minHeight: '100vh',
    display: 'flex',
    backgroundColor: '#0D0D0D',
    fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif",
  }}>

    {/* LEFT — robot image panel */}
    <div className="jm-left-panel" style={{
      flex: '1',
      position: 'relative',
      overflow: 'hidden',
      background: 'linear-gradient(135deg, #0D0D0D 0%, #1a1508 50%, #0D0D0D 100%)',
    }}>
      {/* Gold mesh glow */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `radial-gradient(ellipse at 30% 20%, rgba(201,168,76,0.12) 0%, transparent 60%),
                          radial-gradient(ellipse at 70% 80%, rgba(201,168,76,0.08) 0%, transparent 50%)`,
      }} />
      {/* Subtle grid */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `linear-gradient(rgba(201,168,76,0.04) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(201,168,76,0.04) 1px, transparent 1px)`,
        backgroundSize: '48px 48px',
      }} />

      {/* Logo top-left */}
      <div style={{ position: 'relative', zIndex: 10, padding: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <img src={LOGO_IMG} alt="Jurist Mind" style={{ width: 36, height: 36, objectFit: 'contain' }} />
          <span style={{ color: '#C9A84C', fontSize: '1.125rem', fontWeight: 700, letterSpacing: '0.02em' }}>
            Jurist Mind
          </span>
        </div>
      </div>

      {/* Robot + tagline */}
      <div style={{
        position: 'absolute', inset: 0, top: '100px',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        zIndex: 10, padding: '0 3rem 3rem',
      }}>
        <div style={{
          position: 'absolute', width: '360px', height: '360px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(201,168,76,0.18) 0%, transparent 70%)',
          filter: 'blur(40px)',
        }} />
        <img
          src={ROBOT_IMG}
          alt="Jurist AI"
          style={{
            width: '72%', maxWidth: '340px', objectFit: 'contain',
            position: 'relative', zIndex: 1,
            filter: 'drop-shadow(0 0 40px rgba(201,168,76,0.25))',
            animation: 'jmFloat 6s ease-in-out infinite',
          }}
        />
        <div style={{ textAlign: 'center', marginTop: '2.5rem', position: 'relative', zIndex: 1 }}>
          <h2 style={{ color: '#f3f0e8', fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.3, margin: '0 0 0.75rem' }}>
            AI Legal Intelligence<br />
            <span style={{ color: '#C9A84C' }}>Built for Africa</span>
          </h2>
          <p style={{ color: 'rgba(243,240,232,0.45)', fontSize: '0.875rem', maxWidth: '280px', lineHeight: 1.7, margin: '0 auto' }}>
            Research Nigerian &amp; East African law with precision, speed, and confidence.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '6px', marginTop: '2rem' }}>
          {[1, 2, 3].map(i => (
            <div key={i} style={{
              width: 6, height: 6, borderRadius: '50%',
              backgroundColor: i === 1 ? '#C9A84C' : 'rgba(201,168,76,0.25)',
            }} />
          ))}
        </div>
      </div>

      {/* Bottom gold bar */}
      <div style={{
        height: '3px',
        background: 'linear-gradient(90deg, transparent, #C9A84C, transparent)',
        position: 'absolute', bottom: 0, width: '100%',
      }} />
    </div>

    {/* RIGHT — form panel */}
    <div className="jm-right-panel" style={{
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '2.5rem',
      position: 'relative',
      borderLeft: '1px solid rgba(201,168,76,0.1)',
      overflowY: 'auto',
    }}>
      {/* Mobile-only logo */}
      <div className="jm-mobile-logo" style={{
        display: 'none', justifyContent: 'center', marginBottom: '2rem',
      }}>
        <img src={LOGO_IMG} alt="Jurist Mind" style={{ width: 44, height: 44, objectFit: 'contain' }} />
      </div>

      {children}
    </div>

    <style>{`
      @keyframes jmFloat {
        0%, 100% { transform: translateY(0px); }
        50%       { transform: translateY(-16px); }
      }
      @keyframes jmFadeUp {
        from { opacity: 0; transform: translateY(16px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      .jm-wrap { animation: jmFadeUp 0.45s ease both; }

      /* OTP slot styling */
      .jm-otp [data-input-otp-slot] {
        width: 52px !important;
        height: 60px !important;
        font-size: 1.5rem !important;
        border: 1px solid rgba(201,168,76,0.25) !important;
        border-radius: 10px !important;
        background: rgba(255,255,255,0.04) !important;
        color: #C9A84C !important;
        caret-color: #C9A84C !important;
        transition: border-color 0.2s, background 0.2s !important;
      }
      .jm-otp [data-input-otp-slot][data-active] {
        border-color: #C9A84C !important;
        background: rgba(201,168,76,0.08) !important;
        outline: none !important;
        box-shadow: none !important;
      }

      /* jm-input focus */
      .jm-input:focus {
        border-color: rgba(201,168,76,0.7) !important;
        background-color: rgba(201,168,76,0.06) !important;
      }

      /* PhoneInput overrides */
      .jm-phone .PhoneInput { display: flex; align-items: center; gap: 0.5rem; width: 100%; }
      .jm-phone .PhoneInputCountrySelect {
        background: transparent; border: none;
        color: #f3f0e8; font-size: 0.875rem; outline: none; cursor: pointer;
      }
      .jm-phone .PhoneInputCountrySelectArrow { color: #C9A84C; opacity: 0.7; }
      .jm-phone .PhoneInputInput {
        flex: 1; background: transparent; border: none;
        color: #f3f0e8; font-size: 0.875rem; outline: none; caret-color: #C9A84C;
      }
      .jm-phone .PhoneInputInput::placeholder { color: rgba(243,240,232,0.35); }

      /* Responsive */
      @media (max-width: 1023px) {
        .jm-left-panel  { display: none !important; }
        .jm-right-panel { width: 100% !important; max-width: 100% !important; padding: 2rem 1.5rem !important; }
        .jm-mobile-logo { display: flex !important; }
      }
      @media (min-width: 1024px) {
        .jm-right-panel { width: 480px; min-width: 480px; }
      }
    `}</style>
  </div>
);

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════════════════ */
export function ChatAuth() {
  const [isLogin, setIsLogin]                   = useState(true);
  const [email, setEmail]                       = useState('');
  const [password, setPassword]                 = useState('');
  const [displayName, setDisplayName]           = useState('');
  const [phone, setPhone]                       = useState('');
  const [userType, setUserType]                 = useState('');
  const [loading, setLoading]                   = useState(false);
  const [googleLoading, setGoogleLoading]       = useState(false);

  // Verification state
  const [showVerification, setShowVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [verifying, setVerifying]               = useState(false);
  const [resending, setResending]               = useState(false);

  const { user, profile, signIn, signInWithGoogle } = useAuth();
  const { toast } = useToast();

  // Redirect based on onboarding state
  if (user) {
    if (profile?.onboarding_completed) return <Navigate to="/" replace />;
    return <Navigate to="/onboarding" replace />;
  }

  /* ── Helpers ── */
  const sendVerificationCode = async () => {
    const { data, error } = await supabase.functions.invoke('send-verification-code', {
      body: { email, userData: { email, password, displayName, phone, userType } },
    });
    if (error) throw new Error(error.message || 'Failed to send verification code');
    if (data?.error) throw new Error(data.error);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) toast({ title: 'Sign In Error', description: error.message, variant: 'destructive' });
      } else {
        await sendVerificationCode();
        setShowVerification(true);
        toast({ title: 'Verification Code Sent', description: `We've sent a 6-digit code to ${email}. Check your inbox.` });
      }
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'An unexpected error occurred.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (verificationCode.length !== 6) return;
    setVerifying(true);
    try {
      const { data, error } = await supabase.functions.invoke('verify-email-code', {
        body: { email, code: verificationCode },
      });
      if (error || data?.error) {
        toast({ title: 'Verification Failed', description: data?.error || error?.message || 'Invalid or expired code.', variant: 'destructive' });
        setVerifying(false);
        return;
      }
      toast({ title: 'Email Verified!', description: 'Welcome to Jurist Mind. Setting up your account...' });
      const { error: signInError } = await signIn(email, password);
      if (signInError) {
        toast({ title: 'Sign In Error', description: 'Account created but auto sign-in failed. Please sign in manually.', variant: 'destructive' });
        setShowVerification(false);
        setIsLogin(true);
      }
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Verification failed.', variant: 'destructive' });
    } finally {
      setVerifying(false);
    }
  };

  const handleResendCode = async () => {
    setResending(true);
    try {
      await sendVerificationCode();
      toast({ title: 'Code Resent', description: `A new code has been sent to ${email}.` });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message || 'Failed to resend code.', variant: 'destructive' });
    } finally {
      setResending(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      const { error } = await signInWithGoogle();
      if (error) toast({ title: 'Google Sign In Error', description: error.message, variant: 'destructive' });
    } catch {
      toast({ title: 'Error', description: 'An unexpected error occurred with Google sign in.', variant: 'destructive' });
    } finally {
      setGoogleLoading(false);
    }
  };

  /* ══════════════════════════════════════════════════════════════════
     VERIFICATION SCREEN
  ══════════════════════════════════════════════════════════════════ */
  if (showVerification) {
    return (
      <Shell>
        <div className="jm-wrap" style={{ maxWidth: '360px', width: '100%', margin: '0 auto' }}>

          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', margin: '0 auto 1.25rem',
              background: 'rgba(201,168,76,0.1)',
              border: '1px solid rgba(201,168,76,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Mail size={28} style={{ color: '#C9A84C' }} />
            </div>
            <h1 style={{ color: '#f3f0e8', fontSize: '1.75rem', fontWeight: 700, margin: '0 0 0.5rem' }}>
              Check your inbox
            </h1>
            <p style={{ color: 'rgba(243,240,232,0.5)', fontSize: '0.875rem', lineHeight: 1.6, margin: 0 }}>
              We sent a 6-digit code to{' '}
              <strong style={{ color: '#C9A84C', fontWeight: 600 }}>{email}</strong>
            </p>
          </div>

          {/* OTP */}
          <div className="jm-otp" style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.75rem' }}>
            <InputOTP maxLength={6} value={verificationCode} onChange={setVerificationCode}>
              <InputOTPGroup style={{ gap: '0.5rem' }}>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          </div>

          {/* Verify button */}
          <button
            onClick={handleVerifyCode}
            disabled={verificationCode.length !== 6 || verifying}
            style={{
              width: '100%', height: '50px',
              background: verificationCode.length === 6 && !verifying
                ? 'linear-gradient(135deg, #C9A84C, #dfb016)'
                : 'rgba(201,168,76,0.3)',
              color: '#0D0D0D',
              fontWeight: 700, fontSize: '0.9rem',
              border: 'none', borderRadius: '10px',
              cursor: verificationCode.length !== 6 || verifying ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
              transition: 'all 0.2s',
              letterSpacing: '0.03em',
              boxShadow: verificationCode.length === 6 && !verifying ? '0 4px 20px rgba(201,168,76,0.25)' : 'none',
              marginBottom: '1.25rem',
            }}
          >
            {verifying
              ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Verifying...</>
              : 'Verify & Continue'}
          </button>

          {/* Resend + back */}
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <p style={{ color: 'rgba(243,240,232,0.4)', fontSize: '0.875rem', margin: 0 }}>
              Didn't receive the code?{' '}
              <button
                onClick={handleResendCode}
                disabled={resending}
                style={{
                  background: 'none', border: 'none',
                  cursor: resending ? 'not-allowed' : 'pointer',
                  color: '#C9A84C', fontWeight: 600, fontSize: '0.875rem',
                  padding: 0, opacity: resending ? 0.6 : 1, transition: 'opacity 0.2s',
                }}
              >
                {resending ? 'Resending...' : 'Resend code'}
              </button>
            </p>
            <button
              onClick={() => { setShowVerification(false); setVerificationCode(''); }}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'rgba(243,240,232,0.4)', fontSize: '0.875rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                margin: '0 auto', transition: 'color 0.2s',
              }}
            >
              <ArrowLeft size={14} /> Back to sign up
            </button>
            <p style={{ color: 'rgba(243,240,232,0.25)', fontSize: '0.75rem', margin: 0 }}>
              The code expires in 10 minutes.
            </p>
          </div>
        </div>
      </Shell>
    );
  }

  /* ══════════════════════════════════════════════════════════════════
     MAIN AUTH FORM
  ══════════════════════════════════════════════════════════════════ */
  return (
    <Shell>
      <div className="jm-wrap" style={{ maxWidth: '360px', width: '100%', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <p style={{
            color: '#C9A84C', fontSize: '0.75rem', fontWeight: 600,
            letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '0.5rem',
          }}>
            {isLogin ? 'Welcome back' : 'Get started'}
          </p>
          <h1 style={{ color: '#f3f0e8', fontSize: '1.75rem', fontWeight: 700, margin: 0 }}>
            {isLogin ? 'Sign in to your account' : 'Create your account'}
          </h1>
        </div>

        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>

          {/* ── Sign-up only ── */}
          {!isLogin && (
            <>
              {/* Full Name */}
              <div style={{ position: 'relative' }}>
                <FieldIcon><User size={15} /></FieldIcon>
                <input
                  className="jm-input"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Full Name"
                  required
                  style={inputStyle}
                />
              </div>

              {/* Phone — wrapped PhoneInput styled to match other fields */}
              <div
                className="jm-phone"
                style={{
                  display: 'flex', alignItems: 'center',
                  height: '48px',
                  paddingLeft: '0.875rem', paddingRight: '0.875rem',
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(201,168,76,0.2)',
                  borderRadius: '10px',
                  gap: '0.5rem',
                }}
              >
                <PhoneInput
                  international
                  defaultCountry="NG"
                  value={phone}
                  onChange={(value) => setPhone(value || '')}
                  style={{ flex: 1 }}
                />
              </div>

              {/* User Type */}
              <div style={{ position: 'relative' }}>
                <FieldIcon><Briefcase size={15} /></FieldIcon>
                <Select value={userType} onValueChange={setUserType}>
                  <SelectTrigger style={{
                    width: '100%', height: '48px',
                    paddingLeft: '2.75rem',
                    backgroundColor: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(201,168,76,0.2)',
                    borderRadius: '10px',
                    color: userType ? '#f3f0e8' : 'rgba(243,240,232,0.35)',
                    fontSize: '0.875rem',
                  }}>
                    <SelectValue placeholder="I am a..." />
                  </SelectTrigger>
                  <SelectContent style={{
                    backgroundColor: '#1a1a1a',
                    border: '1px solid rgba(201,168,76,0.2)',
                    color: '#f3f0e8',
                  }}>
                    <SelectItem value="lawyer">Lawyer</SelectItem>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="researcher">Researcher</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          {/* Email */}
          <div style={{ position: 'relative' }}>
            <FieldIcon><Mail size={15} /></FieldIcon>
            <input
              className="jm-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              required
              style={inputStyle}
            />
          </div>

          {/* Password */}
          <div style={{ position: 'relative' }}>
            <FieldIcon><Lock size={15} /></FieldIcon>
            <input
              className="jm-input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              style={inputStyle}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || (!isLogin && (!displayName || !email || !password))}
            style={{
              marginTop: '0.375rem',
              width: '100%', height: '50px',
              background: 'linear-gradient(135deg, #C9A84C, #dfb016)',
              color: '#0D0D0D',
              fontWeight: 700, fontSize: '0.9rem',
              border: 'none', borderRadius: '10px',
              cursor: (loading || (!isLogin && (!displayName || !email || !password))) ? 'not-allowed' : 'pointer',
              opacity: (loading || (!isLogin && (!displayName || !email || !password))) ? 0.6 : 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
              transition: 'opacity 0.2s',
              letterSpacing: '0.03em',
              boxShadow: '0 4px 20px rgba(201,168,76,0.25)',
            }}
          >
            {loading ? (
              <>
                <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                {isLogin ? 'Signing in...' : 'Sending code...'}
              </>
            ) : (
              isLogin ? 'Sign In' : 'Create Account'
            )}
          </button>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '0.25rem 0' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'rgba(201,168,76,0.12)' }} />
            <span style={{ color: 'rgba(243,240,232,0.3)', fontSize: '0.75rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>or</span>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'rgba(201,168,76,0.12)' }} />
          </div>

          {/* Google */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading || loading}
            style={{
              width: '100%', height: '50px',
              backgroundColor: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(201,168,76,0.15)',
              borderRadius: '10px',
              color: '#f3f0e8',
              fontSize: '0.875rem', fontWeight: 500,
              cursor: (googleLoading || loading) ? 'not-allowed' : 'pointer',
              opacity: (googleLoading || loading) ? 0.6 : 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.625rem',
              transition: 'background-color 0.2s, border-color 0.2s',
            }}
          >
            {googleLoading ? (
              <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
            )}
            Continue with Google
          </button>
        </form>

        {/* Footer toggle */}
        <p style={{ marginTop: '1.75rem', textAlign: 'center', color: 'rgba(243,240,232,0.4)', fontSize: '0.875rem' }}>
          {isLogin ? "Don't have an account?" : 'Already have an account?'}
          {' '}
          <button
            onClick={() => setIsLogin(!isLogin)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#C9A84C', fontWeight: 600, fontSize: '0.875rem',
              padding: 0, transition: 'opacity 0.2s',
            }}
          >
            {isLogin ? 'Sign up' : 'Log in'}
          </button>
        </p>
      </div>
    </Shell>
  );
}