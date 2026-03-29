import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const ROBOT_IMG = 'https://phmywmbqvaforkjohoza.supabase.co/storage/v1/object/public/avatars/onboardingsuperobot.png';
const LOGO_IMG  = 'https://asmostaidymrcesixebq.supabase.co/storage/v1/object/public/asset/juristlogo.png';

// ─── Types ──────────────────────────────────────────────────────────────────
interface Country  { name: { common: string }; flags: { emoji: string }; cca2: string; }
interface University { name: string; }

// ─── Framer variants ─────────────────────────────────────────────────────────
const slideVariants = {
  enter: (d: number) => ({ x: d > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit:  (d: number) => ({ x: d > 0 ? -60 : 60, opacity: 0 }),
};
const slideTrans = { duration: 0.35, ease: [0.4, 0, 0.2, 1] as any };

// ─── Shared field styles ──────────────────────────────────────────────────────
const fieldBase: React.CSSProperties = {
  width: '100%',
  height: '52px',
  padding: '0 1.1rem',
  backgroundColor: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(201,168,76,0.2)',
  borderRadius: '12px',
  color: '#f3f0e8',
  fontSize: '0.925rem',
  fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif",
  outline: 'none',
  transition: 'border-color 0.2s, background-color 0.2s',
  caretColor: '#C9A84C',
  appearance: 'none' as any,
};

// ─── Gold spinner ─────────────────────────────────────────────────────────────
function GoldSpinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '1.25rem' }}>
      <div style={{
        width: 28, height: 28,
        border: '3px solid rgba(201,168,76,0.15)',
        borderTop: '3px solid #C9A84C',
        borderRadius: '50%',
        animation: 'ob-spin 0.75s linear infinite',
      }} />
    </div>
  );
}

// ─── Progress bar ─────────────────────────────────────────────────────────────
function ProgressBar({ step, total }: { step: number; total: number }) {
  const pct = Math.round(((step) / total) * 100);
  return (
    <div style={{ width: '100%', marginBottom: '2.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <span style={{ color: '#C9A84C', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          Step {step} of {total}
        </span>
        <span style={{ color: 'rgba(201,168,76,0.5)', fontSize: '0.7rem', fontWeight: 600 }}>
          {pct}%
        </span>
      </div>
      <div style={{ width: '100%', height: '3px', backgroundColor: 'rgba(201,168,76,0.12)', borderRadius: '999px', overflow: 'hidden' }}>
        <motion.div
          style={{ height: '100%', backgroundColor: '#C9A84C', borderRadius: '999px' }}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

// ─── Question wrapper ─────────────────────────────────────────────────────────
function Question({ heading, subtext, children }: { heading: string; subtext?: string; children: React.ReactNode }) {
  return (
    <div style={{ width: '100%' }}>
      <h2 style={{
        fontSize: 'clamp(1.45rem, 3.5vw, 1.9rem)',
        fontWeight: 800,
        color: '#f3f0e8',
        lineHeight: 1.25,
        margin: '0 0 0.45rem',
        letterSpacing: '-0.01em',
      }}>
        {heading}
      </h2>
      {subtext && (
        <p style={{ color: 'rgba(243,240,232,0.38)', fontSize: '0.85rem', margin: '0 0 1.5rem', lineHeight: 1.5 }}>
          {subtext}
        </p>
      )}
      <div style={{ marginTop: subtext ? 0 : '1.5rem' }}>{children}</div>
    </div>
  );
}

// ─── Styled input ─────────────────────────────────────────────────────────────
function StyledInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      {...props}
      style={{
        ...fieldBase,
        ...(focused ? { borderColor: 'rgba(201,168,76,0.65)', backgroundColor: 'rgba(201,168,76,0.05)' } : {}),
      }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    />
  );
}

// ─── Styled select ────────────────────────────────────────────────────────────
function StyledSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <select
        {...props}
        style={{
          ...fieldBase,
          paddingRight: '2.5rem',
          cursor: 'pointer',
          ...(focused ? { borderColor: 'rgba(201,168,76,0.65)', backgroundColor: 'rgba(201,168,76,0.05)' } : {}),
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {/* chevron icon */}
      <div style={{
        position: 'absolute', right: '0.9rem', top: '50%', transform: 'translateY(-50%)',
        pointerEvents: 'none', color: '#C9A84C', opacity: 0.6,
      }}>
        <ChevronRight size={15} style={{ transform: 'rotate(90deg)' }} />
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export function Onboarding() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1);

  // Form state
  const [fullName, setFullName]             = useState('');
  const [country, setCountry]               = useState('');
  const [schoolCountry, setSchoolCountry]   = useState('');
  const [schoolName, setSchoolName]         = useState('');
  const [manualSchool, setManualSchool]     = useState('');
  const [isManualSchool, setIsManualSchool] = useState(false);
  const [lawFirm, setLawFirm]               = useState('');
  const [locationInCountry, setLocationInCountry] = useState('');
  const [occupation, setOccupation]         = useState('');

  // API data
  const [countries, setCountries]           = useState<Country[]>([]);
  const [universities, setUniversities]     = useState<University[]>([]);
  const [loadingCountries, setLoadingCountries]       = useState(false);
  const [loadingUniversities, setLoadingUniversities] = useState(false);
  const [universityError, setUniversityError]         = useState(false);
  const [saving, setSaving]                 = useState(false);

  const userType = profile?.user_type || user?.user_metadata?.user_type || '';

  const getSteps = () => {
    const base = ['name', 'country'];
    if (userType === 'student') return [...base, 'schoolCountry', 'schoolName', 'welcome'];
    if (userType === 'lawyer')  return [...base, 'lawFirm', 'location', 'welcome'];
    return [...base, 'occupation', 'welcome'];
  };

  const steps = getSteps();
  const totalSteps = steps.length;
  const currentQuestion = steps[currentStep];
  const isWelcome = currentQuestion === 'welcome';

  // Pre-fill name
  useEffect(() => {
    const name = profile?.full_name || profile?.display_name ||
      user?.user_metadata?.display_name || user?.user_metadata?.full_name || '';
    if (name) setFullName(name);
  }, [profile, user]);

  // Fetch countries
  useEffect(() => {
    setLoadingCountries(true);
    fetch('https://restcountries.com/v3.1/all?fields=name,flags,cca2')
      .then(r => r.json())
      .then(data => setCountries([...data].sort((a: Country, b: Country) => a.name.common.localeCompare(b.name.common))))
      .catch(() => toast({ title: 'Could not load countries', variant: 'destructive' }))
      .finally(() => setLoadingCountries(false));
  }, []);

  // Fetch universities — with empty-list detection and retry support
  const fetchUniversities = useCallback(async (countryName: string) => {
    if (!countryName) return;
    setLoadingUniversities(true);
    setUniversityError(false);
    setSchoolName('');
    setIsManualSchool(false);
    try {
      const res = await fetch(
        `https://universities.hipolabs.com/search?country=${encodeURIComponent(countryName)}`
      );
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        setUniversities([]);
        setUniversityError(true);
      } else {
        setUniversities(data);
        setUniversityError(false);
      }
    } catch {
      setUniversities([]);
      setUniversityError(true);
    } finally {
      setLoadingUniversities(false);
    }
  }, []);

  useEffect(() => {
    if (schoolCountry) fetchUniversities(schoolCountry);
  }, [schoolCountry]);

  // Validation
  const isStepValid = useCallback(() => {
    switch (currentQuestion) {
      case 'name':       return fullName.trim().length > 0;
      case 'country':    return country.length > 0;
      case 'schoolCountry': return schoolCountry.length > 0;
      case 'schoolName': return (isManualSchool || universityError) ? manualSchool.trim().length > 0 : schoolName.length > 0;
      case 'lawFirm':    return lawFirm.trim().length > 0;
      case 'location':   return locationInCountry.trim().length > 0;
      case 'occupation': return occupation.trim().length > 0;
      case 'welcome':    return true;
      default:           return true;
    }
  }, [currentQuestion, fullName, country, schoolCountry, schoolName, manualSchool, isManualSchool, universityError, lawFirm, locationInCountry, occupation]);

  // Keyboard enter
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !isWelcome) { e.preventDefault(); handleNext(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentStep, isStepValid]);

  const handleNext = () => {
    if (!isStepValid()) return;
    if (isWelcome) { handleComplete(); return; }
    setDirection(1); setCurrentStep(p => p + 1);
  };

  const handleBack = () => {
    if (currentStep === 0) return;
    setDirection(-1); setCurrentStep(p => p - 1);
  };

  const handleComplete = async () => {
    if (!user) return;
    setSaving(true);
    const updateData: any = { full_name: fullName, display_name: fullName, country, onboarding_completed: true };
    if (userType === 'student') {
      updateData.school_country = schoolCountry || null;
      updateData.school_name = (isManualSchool || universityError) ? manualSchool : schoolName || null;
    } else if (userType === 'lawyer') {
      updateData.law_firm = lawFirm || null;
      updateData.location_in_country = locationInCountry || null;
    } else {
      updateData.occupation = occupation || null;
    }
    const { error } = await supabase.from('profiles').update(updateData).eq('user_id', user.id);
    if (error) {
      setSaving(false);
      toast({ title: 'Something went wrong', description: error.message, variant: 'destructive' });
      return;
    }
    await refreshProfile(user.id);
    setSaving(false);
    navigate('/', { replace: true });
  };

  // ─── Render question ────────────────────────────────────────────────────────
  const renderQuestion = () => {
    switch (currentQuestion) {

      case 'name':
        return (
          <Question heading="What's your full name?" subtext="We'll use this to personalise your experience.">
            <StyledInput autoFocus value={fullName} onChange={e => setFullName(e.target.value)} placeholder="e.g. Adebayo Okafor" />
          </Question>
        );

      case 'country':
        return (
          <Question heading="Where are you based?" subtext="Select your country of practice or residence.">
            {loadingCountries ? <GoldSpinner /> : (
              <StyledSelect value={country} onChange={e => setCountry(e.target.value)}>
                <option value="">Select your country...</option>
                {countries.map(c => <option key={c.cca2} value={c.name.common}>{c.flags.emoji} {c.name.common}</option>)}
              </StyledSelect>
            )}
          </Question>
        );

      case 'schoolCountry':
        return (
          <Question heading="Which country is your school in?" subtext="We'll load your university options from there.">
            {loadingCountries ? <GoldSpinner /> : (
              <StyledSelect value={schoolCountry} onChange={e => setSchoolCountry(e.target.value)}>
                <option value="">Select country...</option>
                {countries.map(c => <option key={c.cca2} value={c.name.common}>{c.flags.emoji} {c.name.common}</option>)}
              </StyledSelect>
            )}
          </Question>
        );

      case 'schoolName':
        return (
          <Question heading="Which university do you attend?">
            {loadingUniversities ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                <GoldSpinner />
                <p style={{ color: 'rgba(243,240,232,0.35)', fontSize: '0.8rem', margin: 0 }}>
                  Loading universities in {schoolCountry}…
                </p>
              </div>
            ) : universityError || isManualSchool ? (
              /* ── Manual input + retry ── */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {universityError && !isManualSchool && (
                  <div style={{
                    display: 'flex', alignItems: 'flex-start', gap: '0.6rem',
                    padding: '0.75rem 1rem',
                    backgroundColor: 'rgba(201,168,76,0.06)',
                    border: '1px solid rgba(201,168,76,0.18)',
                    borderRadius: '10px',
                  }}>
                    <span style={{ fontSize: '1rem', lineHeight: 1 }}>⚠️</span>
                    <p style={{ color: 'rgba(243,240,232,0.5)', fontSize: '0.8rem', margin: 0, lineHeight: 1.5 }}>
                      We couldn't load universities for <strong style={{ color: '#f3f0e8' }}>{schoolCountry}</strong>.
                      Type yours below or{' '}
                      <button
                        onClick={() => fetchUniversities(schoolCountry)}
                        style={{ color: '#C9A84C', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', padding: 0, textDecoration: 'underline', fontFamily: 'inherit' }}
                      >
                        retry
                      </button>.
                    </p>
                  </div>
                )}
                <StyledInput
                  autoFocus
                  value={manualSchool}
                  onChange={e => setManualSchool(e.target.value)}
                  placeholder="Type your university name…"
                />
                {isManualSchool && universities.length > 0 && (
                  <button
                    onClick={() => { setIsManualSchool(false); setManualSchool(''); }}
                    style={{ color: '#C9A84C', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', textDecoration: 'underline', fontFamily: 'inherit', textAlign: 'left' }}
                  >
                    ← Back to list
                  </button>
                )}
              </div>
            ) : (
              /* ── Normal dropdown ── */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <StyledSelect value={schoolName} onChange={e => {
                  if (e.target.value === '__manual__') { setIsManualSchool(true); setSchoolName(''); }
                  else setSchoolName(e.target.value);
                }}>
                  <option value="">Select your university…</option>
                  {universities.map((u, i) => <option key={i} value={u.name}>{u.name}</option>)}
                  <option value="__manual__">✏️ My university isn't listed</option>
                </StyledSelect>
                <p style={{ color: 'rgba(243,240,232,0.25)', fontSize: '0.75rem', margin: 0, paddingLeft: '0.25rem' }}>
                  {universities.length} universities found in {schoolCountry}
                </p>
              </div>
            )}
          </Question>
        );

      case 'lawFirm':
        return (
          <Question heading="Which firm do you work at?" subtext="Or enter 'Independent' if you're a sole practitioner.">
            <StyledInput autoFocus value={lawFirm} onChange={e => setLawFirm(e.target.value)} placeholder="e.g. Aelex, Aluko & Oyebode, Independent..." />
          </Question>
        );

      case 'location':
        return (
          <Question heading="Where are you practising?" subtext="City or state within your country.">
            <StyledInput autoFocus value={locationInCountry} onChange={e => setLocationInCountry(e.target.value)} placeholder="e.g. Lagos, Abuja, London..." />
          </Question>
        );

      case 'occupation':
        return (
          <Question heading="What do you do?" subtext="Briefly describe your role or area of work.">
            <StyledInput autoFocus value={occupation} onChange={e => setOccupation(e.target.value)} placeholder="e.g. Legal Researcher, Academic, Journalist..." />
          </Question>
        );

      case 'welcome':
        return (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              fontSize: '2.75rem', marginBottom: '1.25rem',
              animation: 'ob-pop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) both',
            }}>⚖️</div>
            <h2 style={{
              fontSize: 'clamp(1.8rem, 4.5vw, 2.4rem)',
              fontWeight: 800, color: '#f3f0e8',
              lineHeight: 1.2, marginBottom: '1rem',
              letterSpacing: '-0.02em',
            }}>
              You're all set,{' '}
              <span style={{ color: '#C9A84C' }}>{fullName.split(' ')[0]}</span>. 🎉
            </h2>
            <p style={{ color: 'rgba(243,240,232,0.45)', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: 340, margin: '0 auto' }}>
              Your AI-powered legal companion is ready.<br />
              Welcome to <strong style={{ color: '#C9A84C' }}>Jurist Mind</strong>.
            </p>
          </div>
        );

      default: return null;
    }
  };

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      backgroundColor: '#0D0D0D',
      fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif",
      overflow: 'hidden',
    }}>

      {/* ── LEFT PANEL: robot + ambient ── */}
      <div className="ob-left" style={{
        flex: 1,
        position: 'relative',
        background: 'linear-gradient(145deg, #0D0D0D 0%, #1a1508 55%, #0D0D0D 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}>
        {/* Gold radial mesh */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            radial-gradient(ellipse at 25% 25%, rgba(201,168,76,0.13) 0%, transparent 55%),
            radial-gradient(ellipse at 75% 75%, rgba(201,168,76,0.07) 0%, transparent 50%)
          `,
        }} />
        {/* Grid texture */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(201,168,76,0.035) 1px, transparent 1px),
            linear-gradient(90deg, rgba(201,168,76,0.035) 1px, transparent 1px)
          `,
          backgroundSize: '52px 52px',
        }} />

        {/* Logo top-left */}
        <div style={{ position: 'absolute', top: '2rem', left: '2rem', zIndex: 10, display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <img src={LOGO_IMG} alt="Jurist Mind" style={{ width: 32, height: 32, objectFit: 'contain' }} />
          <span style={{ color: '#C9A84C', fontSize: '1rem', fontWeight: 700, letterSpacing: '0.03em' }}>Jurist Mind</span>
        </div>

        {/* Robot image */}
        <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0 2.5rem 2rem' }}>
          {/* Glow behind robot */}
          <div style={{
            position: 'absolute', width: '380px', height: '380px', borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(201,168,76,0.16) 0%, transparent 70%)',
            filter: 'blur(50px)',
          }} />
          <img
            src={ROBOT_IMG}
            alt="Jurist AI"
            style={{
              width: '78%', maxWidth: '360px', objectFit: 'contain',
              position: 'relative', zIndex: 1,
              filter: 'drop-shadow(0 0 48px rgba(201,168,76,0.22))',
              animation: 'ob-float 7s ease-in-out infinite',
            }}
          />

          {/* Ambient text beneath robot */}
          <div style={{ textAlign: 'center', marginTop: '2rem', position: 'relative', zIndex: 1 }}>
            <p style={{ color: '#C9A84C', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              Setting up your workspace
            </p>
            <h3 style={{ color: '#f3f0e8', fontSize: '1.35rem', fontWeight: 700, lineHeight: 1.3, margin: '0 0 0.6rem' }}>
              Just a few quick<br />questions, counsellor.
            </h3>
            <p style={{ color: 'rgba(243,240,232,0.38)', fontSize: '0.82rem', lineHeight: 1.6, maxWidth: 260, margin: '0 auto' }}>
              We'll tailor your experience to your role and jurisdiction.
            </p>
          </div>

          {/* Decorative dots */}
          <div style={{ display: 'flex', gap: '6px', marginTop: '1.75rem' }}>
            {[1, 2, 3].map(i => (
              <div key={i} style={{
                width: 5, height: 5, borderRadius: '50%',
                backgroundColor: i === 1 ? '#C9A84C' : 'rgba(201,168,76,0.22)',
              }} />
            ))}
          </div>
        </div>

        {/* Bottom gold line */}
        <div style={{ position: 'absolute', bottom: 0, width: '100%', height: '3px', background: 'linear-gradient(90deg, transparent, #C9A84C, transparent)' }} />
      </div>

      {/* ── RIGHT PANEL: form ── */}
      <div className="ob-right" style={{
        width: '100%',
        maxWidth: '520px',
        minWidth: '340px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '3rem 3rem',
        borderLeft: '1px solid rgba(201,168,76,0.1)',
        position: 'relative',
        overflowY: 'auto',
      }}>
        {/* Mobile logo */}
        <div className="ob-mobile-logo" style={{ display: 'none', justifyContent: 'center', marginBottom: '2rem' }}>
          <img src={LOGO_IMG} alt="Jurist Mind" style={{ width: 40, height: 40, objectFit: 'contain' }} />
        </div>

        {/* Progress bar (not on welcome) */}
        {!isWelcome && (
          <ProgressBar step={currentStep + 1} total={totalSteps - 1} />
        )}

        {/* Sliding question */}
        <div style={{ position: 'relative', minHeight: '220px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentStep}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={slideTrans}
              style={{ width: '100%' }}
            >
              {renderQuestion()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* CTA buttons */}
        <div style={{ marginTop: '2.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {!isWelcome ? (
            <>
              {/* Continue */}
              <motion.button
                onClick={handleNext}
                disabled={!isStepValid()}
                whileTap={isStepValid() ? { scale: 0.98 } : {}}
                style={{
                  width: '100%', height: '52px',
                  background: isStepValid()
                    ? 'linear-gradient(135deg, #C9A84C, #dfb016)'
                    : 'rgba(255,255,255,0.05)',
                  color: isStepValid() ? '#0D0D0D' : 'rgba(243,240,232,0.2)',
                  border: 'none', borderRadius: '12px',
                  fontSize: '0.925rem', fontWeight: 700,
                  fontFamily: 'inherit', letterSpacing: '0.03em',
                  cursor: isStepValid() ? 'pointer' : 'not-allowed',
                  transition: 'all 0.25s ease',
                  boxShadow: isStepValid() ? '0 4px 22px rgba(201,168,76,0.28)' : 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                }}
              >
                Continue
                <ChevronRight size={16} />
              </motion.button>

              {/* Back row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {currentStep > 0 ? (
                  <button
                    onClick={handleBack}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.3rem',
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: 'rgba(243,240,232,0.3)', fontSize: '0.825rem',
                      fontFamily: 'inherit', transition: 'color 0.2s',
                      padding: 0,
                    }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#C9A84C')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'rgba(243,240,232,0.3)')}
                  >
                    <ChevronLeft size={14} /> Back
                  </button>
                ) : <span />}
                <p style={{ color: 'rgba(243,240,232,0.2)', fontSize: '0.72rem', margin: 0 }}>
                  Press <kbd style={{ color: 'rgba(201,168,76,0.5)', fontFamily: 'inherit' }}>Enter ↵</kbd> to continue
                </p>
              </div>
            </>
          ) : (
            /* Welcome CTA */
            <motion.button
              onClick={handleComplete}
              disabled={saving}
              whileTap={!saving ? { scale: 0.98 } : {}}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              style={{
                width: '100%', height: '56px',
                background: 'linear-gradient(135deg, #C9A84C, #dfb016)',
                color: '#0D0D0D',
                border: 'none', borderRadius: '12px',
                fontSize: '1rem', fontWeight: 800,
                fontFamily: 'inherit', letterSpacing: '0.02em',
                cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.7 : 1,
                boxShadow: '0 6px 28px rgba(201,168,76,0.35)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                transition: 'opacity 0.2s',
              }}
            >
              {saving ? 'Setting up your workspace…' : 'Enter Jurist Mind ⚖️'}
            </motion.button>
          )}
        </div>
      </div>

      {/* ── Global keyframes ── */}
      <style>{`
        @keyframes ob-float {
          0%, 100% { transform: translateY(0px) rotate(-0.5deg); }
          50%       { transform: translateY(-18px) rotate(0.5deg); }
        }
        @keyframes ob-spin {
          to { transform: rotate(360deg); }
        }
        @keyframes ob-pop {
          0%   { transform: scale(0.5); opacity: 0; }
          70%  { transform: scale(1.15); }
          100% { transform: scale(1); opacity: 1; }
        }
        /* Responsive */
        @media (max-width: 1023px) {
          .ob-left        { display: none !important; }
          .ob-right       { max-width: 100% !important; padding: 2.5rem 1.75rem !important; }
          .ob-mobile-logo { display: flex !important; }
        }
        /* Select option colours (webkit) */
        select option { background-color: #1a1a1a; color: #f3f0e8; }
      `}</style>
    </div>
  );
}