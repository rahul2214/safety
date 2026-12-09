'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Shield,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  Loader2,
  Phone,
  AlertTriangle,
  CheckCircle2,
  Scale,
  Calendar,
  Briefcase,
  GraduationCap,
  User,
  AlertCircle,
  MapPin,
  Users,
  Check,
  Droplet,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { safeRedirect } from '@/lib/safe-redirect';
import { api } from '@/lib/api-client';
import { BLOOD_GROUPS } from '@/lib/requests';
import { Logo } from '@/components/ui/Logo';
import { AuthLayout } from '@/components/public/AuthLayout';
import { GoogleSignInButton } from '@/components/public/GoogleSignInButton';

function SignupFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = safeRedirect(searchParams.get('redirect'));

  const { register, loginWithGoogle, isAuthenticated, isLoading, user, updateStoredUser, markDetailsDone, logout } =
    useAuth();
  // Google accounts arrive without a phone number, which every account needs.
  const phoneRequired = isAuthenticated && !user?.phoneNumber;
  const [profilePhone, setProfilePhone] = useState('');
  // A new Google account has no password. Asking for one here lets the member later sign in
  // with their email and password too. Cleared once saved, so a retry does not send it again.
  const passwordRequired = isAuthenticated && user?.hasPassword === false;
  const [profilePassword, setProfilePassword] = useState('');
  const [profileConfirmPassword, setProfileConfirmPassword] = useState('');
  const [showProfilePassword, setShowProfilePassword] = useState(false);
  const profilePasswordMatch =
    profilePassword.length > 0 && profilePassword === profileConfirmPassword;

  // Wizard Stage: 1 = Account Credentials, 2 = Safety Profile Onboarding.
  // `?stage=profile` opens straight on step 2, for someone who just confirmed their email or
  // signed up with Google.
  const [stage, setStage] = useState<1 | 2>(searchParams.get('stage') === 'profile' ? 2 : 1);
  const [googleBusy, setGoogleBusy] = useState(false);

  // Stage 1 Fields (Matching mobile-app signup.tsx & backend validation)
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isAgeConfirmed, setIsAgeConfirmed] = useState(false);
  // Optional. Empty string means "not chosen".
  const [bloodGroup, setBloodGroup] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Stage 2 Fields (Matching mobile-app onboarding.tsx)
  const [genders, setGenders] = useState<Array<{ id: number; code: string; name: string }>>([
    { id: 1, code: 'female', name: 'Female' },
    { id: 2, code: 'male', name: 'Male' },
    { id: 3, code: 'other', name: 'Other / Prefer not to say' },
  ]);
  const [selectedGenderId, setSelectedGenderId] = useState<number | null>(1);
  const [dob, setDob] = useState('');
  const [occupations, setOccupations] = useState<Array<{ id: number; name: string }>>([
    { id: 1, name: 'Student' },
    { id: 2, name: 'Working Professional' },
  ]);
  const [selectedOccupationId, setSelectedOccupationId] = useState<number | null>(1);
  const [savingProfile, setSavingProfile] = useState(false);

  // Set the moment this page starts creating an account. Registering signs the user in, and
  // without this the "already signed in" redirect below would fire before step 2 is shown.
  const registeringRef = useRef(false);

  // Someone who was already signed in when they opened this page has nothing to do here.
  useEffect(() => {
    if (!isLoading && isAuthenticated && stage === 1 && !registeringRef.current) {
      router.replace(redirectPath);
    }
  }, [isLoading, isAuthenticated, redirectPath, router, stage]);

  // Load lookup tables for Stage 2 onboarding
  useEffect(() => {
    if (stage === 2) {
      api.getGenders().then((res) => {
        if (res.ok && res.data && res.data.length > 0) {
          setGenders(res.data);
          setSelectedGenderId(res.data[0].id);
        }
      });
      api.getOccupationStatuses().then((res) => {
        if (res.ok && res.data && res.data.length > 0) {
          setOccupations(res.data);
          setSelectedOccupationId(res.data[0].id);
        }
      });
    }
  }, [stage]);

  // Real-time password strength calculation
  const hasMinLength = password.length >= 8;
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasDigitOrSpecial = /[\d\W]/.test(password);

  let strengthScore = 0;
  if (hasMinLength) strengthScore++;
  if (hasLetter) strengthScore++;
  if (hasDigitOrSpecial) strengthScore++;

  const isPasswordMatch = password.length > 0 && password === confirmPassword;

  // Step 2 needs a signed-in member. Arriving at ?stage=profile signed out goes to login.
  useEffect(() => {
    if (!isLoading && !isAuthenticated && stage === 2 && !registeringRef.current) {
      router.replace(`/login?redirect=${encodeURIComponent(redirectPath)}`);
    }
  }, [isLoading, isAuthenticated, stage, redirectPath, router]);

  const handleGoogle = async (idToken: string) => {
    setErrorMsg(null);
    // Google skips the form, but not the age rule.
    if (!isAgeConfirmed) {
      setErrorMsg('Tick the age confirmation box below before continuing with Google.');
      return;
    }

    setGoogleBusy(true);
    registeringRef.current = true;
    const result = await loginWithGoogle(idToken);
    setGoogleBusy(false);

    if (!result.success) {
      registeringRef.current = false;
      setErrorMsg(result.error || 'Google sign-in did not work. Please try again.');
      return;
    }
    if (result.needsProfile) setStage(2);
    else router.push(redirectPath);
  };

  // Handle Stage 1 Submit
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanName = displayName.trim();
    const cleanEmail = email.trim();
    const cleanDigits = phoneNumber.replace(/\D/g, '');

    if (!cleanName || !cleanEmail || !cleanDigits || !password) {
      setErrorMsg('Please complete all required fields including your mobile number.');
      return;
    }

    if (cleanDigits.length < 10) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters in length.');
      return;
    }

    if (!hasLetter || !hasDigitOrSpecial) {
      setErrorMsg('Password must contain letters and at least one number or special character.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please ensure both password fields are identical.');
      return;
    }

    if (!isAgeConfirmed) {
      setErrorMsg('You must confirm you are 10 years of age or older to join Sabhijude.');
      return;
    }

    setIsSubmitting(true);

    const standardPhone = cleanDigits.length === 10 ? '+91' + cleanDigits : '+' + cleanDigits;
    registeringRef.current = true;
    const result = await register(cleanName, cleanEmail, standardPhone, password);
    // A failed attempt leaves the visitor signed out, so the guard can go back to normal.
    if (!result.success) registeringRef.current = false;

    setIsSubmitting(false);

    if (result.success && result.requiresEmailVerification) {
      // The account exists but needs the emailed code; the profile step comes after that.
      registeringRef.current = false;
      router.push(
        `/verify-email?email=${encodeURIComponent(cleanEmail)}&next=profile&redirect=${encodeURIComponent(redirectPath)}`
      );
    } else if (result.success) {
      // Advance to mobile app Onboarding Stage
      setStage(2);
    } else {
      const err = result.error?.toLowerCase() || '';
      if (err.includes('phone') || err.includes('mobile')) {
        setErrorMsg(
          'This mobile number is already registered with another Sabhijude account. Use a different number, or sign in.'
        );
      } else if (err.includes('email') || err.includes('already exists')) {
        setErrorMsg(
          'This email address is already registered in the Sabhijude database. Would you like to sign in instead?'
        );
      } else {
        setErrorMsg(
          result.error ||
            'Registration could not be completed. Please verify your details and network connection.'
        );
      }
    }
  };

  // Handle Stage 2 Complete
  const handleCompleteOnboarding = async () => {
    setErrorMsg(null);
    const phoneDigits = profilePhone.replace(/\D/g, '').slice(-10);
    if (phoneRequired && phoneDigits.length !== 10) {
      setErrorMsg('Enter your 10-digit mobile number to continue.');
      return;
    }

    if (passwordRequired) {
      if (profilePassword.length < 8) {
        setErrorMsg('Password must be at least 8 characters in length.');
        return;
      }
      if (!/[a-zA-Z]/.test(profilePassword) || !/[\d\W]/.test(profilePassword)) {
        setErrorMsg('Password must contain letters and at least one number or special character.');
        return;
      }
      if (profilePassword !== profileConfirmPassword) {
        setErrorMsg('Passwords do not match. Please enter the same password in both fields.');
        return;
      }
    }

    setSavingProfile(true);

    // The password goes first: if it fails, they stay here to fix it before anything else is saved.
    if (passwordRequired) {
      try {
        const pw = await api.setPassword(profilePassword);
        if (!pw.ok) {
          setErrorMsg(pw.error || 'Could not save your password. Please try again.');
          setSavingProfile(false);
          return;
        }
        updateStoredUser({ hasPassword: true });
      } catch {
        setErrorMsg('Could not save your password. Please check your connection and try again.');
        setSavingProfile(false);
        return;
      }
    }

    try {
      const selectedOcc = occupations.find((o) => o.id === selectedOccupationId);
      const res = await api.updateProfile({
        genderId: selectedGenderId ?? undefined,
        dob: dob.trim() || undefined,
        occupationStatusId: selectedOccupationId ?? undefined,
        occupationStatus: selectedOcc?.name.toLowerCase(),
        // Optional: left out when not chosen, so nothing is written.
        bloodGroup: bloodGroup || undefined,
        phoneNumber: phoneRequired ? `+91${phoneDigits}` : undefined,
      });
      if (!res.ok && phoneRequired) {
        // Without the number saved they cannot go on, so stay and say why.
        setErrorMsg(res.error || 'Could not save your details. Please try again.');
        return;
      }
      if (phoneRequired) updateStoredUser({ phoneNumber: `+91${phoneDigits}` });
      markDetailsDone();
      router.push(redirectPath);
    } catch {
      if (phoneRequired) {
        setErrorMsg('Could not save your details. Please check your connection and try again.');
        return;
      }
      // Gracefully advance even if optional profile update encountered an issue
      markDetailsDone();
      router.push(redirectPath);
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <AuthLayout
      title={stage === 1 ? 'Create your free account' : 'Set up your safety profile'}
      subtitle={stage === 1 ? 'Takes under two minutes. Your details stay private.' : 'This helps us show alerts and guidance that matter to you. You can change it anytime.'}
      badge={
        <span className="inline-flex items-center rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand">
          Step {stage} of 2
        </span>
      }
    >
              {/* Error Callout Banner */}
              {errorMsg && (
                <div
                  role="alert"
                  className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-medium flex items-start gap-2.5 animate-in fade-in"
                >
                  <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                  <div className="flex-1 leading-relaxed">
                    <span className="font-semibold block mb-0.5">Please review your information</span>
                    {errorMsg}
                    {errorMsg.toLowerCase().includes('already registered') && (
                      <div className="mt-2">
                        <Link
                          href={`/login?redirect=${encodeURIComponent(redirectPath)}`}
                          className="inline-flex items-center gap-1 font-bold text-blue-700 hover:underline"
                        >
                          Proceed to Sign In →
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ============================================================== */}
              {/* STAGE 1: ACCOUNT REGISTRATION (Mobile App Parity & DB Security) */}
              {/* ============================================================== */}
              {stage === 1 && (
                <>
                <form onSubmit={handleSignup} className="space-y-4">
                  {/* Display Name Input */}
                  <div className="space-y-1.5 text-left">
                    <label htmlFor="displayName" className="block text-xs font-semibold text-slate-700">
                      Full Name / Display Name
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 pointer-events-none text-slate-400">
                        <User className="h-4 w-4" />
                      </div>
                      <input
                        id="displayName"
                        type="text"
                        autoComplete="name"
                        placeholder="How you wish to be addressed"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        required
                        className="w-full h-12 bg-white border border-slate-300 rounded-xl pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Email Input */}
                  <div className="space-y-1.5 text-left">
                    <label htmlFor="email" className="block text-xs font-semibold text-slate-700">
                      Email Address
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 pointer-events-none text-slate-400">
                        <Mail className="h-4 w-4" />
                      </div>
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="name@organization.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="w-full h-12 bg-white border border-slate-300 rounded-xl pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Indian Mobile Number with Country Code Prefix */}
                  <div className="space-y-1.5 text-left">
                    <label htmlFor="phone" className="block text-xs font-semibold text-slate-700">
                      Mobile Number (India)
                    </label>
                    <div className="flex items-center h-12 bg-white border border-slate-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-blue-600/20 focus-within:border-blue-600 transition-colors">
                      <span className="text-xs font-bold text-blue-700 pr-2.5 border-r border-slate-200">
                        +91
                      </span>
                      <input
                        id="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="9876543210"
                        maxLength={10}
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                        required
                        className="w-full bg-transparent border-0 pl-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none tracking-wider font-mono"
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 pl-0.5">
                      Used for emergency SOS broadcast telemetry and account recovery. Never displayed
                      publicly.
                    </p>
                  </div>

                  {/* Password Input */}
                  <div className="space-y-1.5 text-left">
                    <label htmlFor="password" className="block text-xs font-semibold text-slate-700">
                      Password
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 pointer-events-none text-slate-400">
                        <Lock className="h-4 w-4" />
                      </div>
                      <input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="Minimum 8 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="w-full h-12 bg-white border border-slate-300 rounded-xl pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors tracking-wide"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 p-1 text-slate-400 hover:text-slate-700 transition-colors focus:outline-none"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>

                    {/* Real-time 3-segment strength meter (Mobile App Parity) */}
                    {password.length > 0 && (
                      <div className="pt-1.5 space-y-1">
                        <div className="flex gap-1.5">
                          <div
                            className={`h-1.5 flex-1 rounded-full transition-colors ${
                              strengthScore >= 1 ? 'bg-red-500' : 'bg-slate-200'
                            }`}
                          />
                          <div
                            className={`h-1.5 flex-1 rounded-full transition-colors ${
                              strengthScore >= 2 ? 'bg-amber-500' : 'bg-slate-200'
                            }`}
                          />
                          <div
                            className={`h-1.5 flex-1 rounded-full transition-colors ${
                              strengthScore >= 3 ? 'bg-emerald-600' : 'bg-slate-200'
                            }`}
                          />
                        </div>
                        <span className="text-[11px] font-medium text-slate-500 block">
                          {strengthScore === 1 && 'Weak: Add letters and numbers or symbols.'}
                          {strengthScore === 2 && 'Fair password: Add special characters for maximum safety.'}
                          {strengthScore >= 3 && 'Strong password.'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Confirm Password with Live Match Confirmation */}
                  <div className="space-y-1.5 text-left">
                    <label htmlFor="confirmPassword" className="block text-xs font-semibold text-slate-700">
                      Confirm Password
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 pointer-events-none text-slate-400">
                        <Lock className="h-4 w-4" />
                      </div>
                      <input
                        id="confirmPassword"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="••••••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="w-full h-12 bg-white border border-slate-300 rounded-xl pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors tracking-wide"
                      />
                      {confirmPassword.length > 0 && (
                        <div className="absolute right-3">
                          {isPasswordMatch ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-amber-500" />
                          )}
                        </div>
                      )}
                    </div>
                    {confirmPassword.length > 0 && (
                      <p
                        className={`text-[11px] font-semibold pl-1 ${
                          isPasswordMatch ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {isPasswordMatch ? '✓ Passwords match' : '✕ Passwords do not match yet'}
                      </p>
                    )}
                  </div>

                  {/* Age Verification Checkbox (Indian Statutory Requirement) */}
                  <div className="pt-2 flex items-start gap-2.5">
                    <input
                      id="ageCheck"
                      type="checkbox"
                      checked={isAgeConfirmed}
                      onChange={(e) => setIsAgeConfirmed(e.target.checked)}
                      required
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <label htmlFor="ageCheck" className="text-xs text-slate-600 leading-snug cursor-pointer">
                      I confirm I am <strong className="text-slate-900">10 years of age or older</strong> (with a
                      parent&rsquo;s or guardian&rsquo;s consent if under 18) and agree to the{' '}
                      <a href="/terms" target="_blank" rel="noopener" className="font-semibold text-blue-600 hover:underline">
                        Terms of Service
                      </a>{' '}
                      and{' '}
                      <a href="/privacy" target="_blank" rel="noopener" className="font-semibold text-blue-600 hover:underline">
                        Privacy Policy
                      </a>
                      .
                    </label>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-3">
                    <button
                      type="submit"
                      disabled={isSubmitting || googleBusy}
                      className="w-full h-12 rounded-full bg-ink hover:bg-ink-soft active:bg-black text-white font-semibold text-sm shadow-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-white" />
                          <span>Creating account...</span>
                        </>
                      ) : (
                        <span>Continue to Profile Setup →</span>
                      )}
                    </button>
                  </div>
                </form>

                <div className="mt-5">
                  <GoogleSignInButton
                    onCredential={handleGoogle}
                    disabled={isSubmitting || googleBusy}
                    text="signup_with"
                  />
                </div>
                </>
              )}

              {/* ============================================================== */}
              {/* STAGE 2: ONBOARDING PROFILE SETUP (From mobile-app onboarding) */}
              {/* ============================================================== */}
              {stage === 2 && (
                <div className="space-y-5 animate-in fade-in">
                  {/* Mobile number: only for an account that has none (Google sign-up). */}
                  {phoneRequired && (
                    <div className="space-y-1.5 text-left">
                      <label htmlFor="profilePhone" className="block text-xs font-semibold text-slate-700">
                        Mobile Number (India)
                      </label>
                      <div className="flex items-center h-12 bg-white border border-slate-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-blue-600/20 focus-within:border-blue-600 transition-colors">
                        <span className="text-xs font-bold text-blue-700 pr-2.5 border-r border-slate-200">
                          +91
                        </span>
                        <input
                          id="profilePhone"
                          type="tel"
                          autoComplete="tel"
                          placeholder="9876543210"
                          maxLength={10}
                          value={profilePhone}
                          onChange={(e) => setProfilePhone(e.target.value.replace(/\D/g, ''))}
                          required
                          className="w-full bg-transparent border-0 pl-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none tracking-wider font-mono"
                        />
                      </div>
                      <p className="text-[11px] text-slate-500 pl-0.5">
                        Required. Used for your safety alerts and account recovery. Never shown to other members.
                      </p>
                    </div>
                  )}

                  {/* Password: only for a new Google account, so it can also sign in with email. */}
                  {passwordRequired && (
                    <>
                      <div className="space-y-1.5 text-left">
                        <label htmlFor="profilePassword" className="block text-xs font-semibold text-slate-700">
                          Create a Password
                        </label>
                        <div className="relative flex items-center">
                          <div className="absolute left-3.5 pointer-events-none text-slate-400">
                            <Lock className="h-4 w-4" />
                          </div>
                          <input
                            id="profilePassword"
                            type={showProfilePassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            placeholder="Minimum 8 characters"
                            value={profilePassword}
                            onChange={(e) => setProfilePassword(e.target.value)}
                            required
                            className="w-full h-12 bg-white border border-slate-300 rounded-xl pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors tracking-wide"
                          />
                          <button
                            type="button"
                            onClick={() => setShowProfilePassword(!showProfilePassword)}
                            className="absolute right-3 p-1 text-slate-400 hover:text-slate-700 transition-colors focus:outline-none"
                            aria-label={showProfilePassword ? 'Hide password' : 'Show password'}
                          >
                            {showProfilePassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-500 pl-0.5">
                          Lets you also sign in with {user?.email || 'your email'} and this password. Needs a
                          letter and at least one number or symbol.
                        </p>
                      </div>

                      <div className="space-y-1.5 text-left">
                        <label htmlFor="profileConfirmPassword" className="block text-xs font-semibold text-slate-700">
                          Confirm Password
                        </label>
                        <div className="relative flex items-center">
                          <div className="absolute left-3.5 pointer-events-none text-slate-400">
                            <Lock className="h-4 w-4" />
                          </div>
                          <input
                            id="profileConfirmPassword"
                            type={showProfilePassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            placeholder="••••••••••••"
                            value={profileConfirmPassword}
                            onChange={(e) => setProfileConfirmPassword(e.target.value)}
                            required
                            className="w-full h-12 bg-white border border-slate-300 rounded-xl pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors tracking-wide"
                          />
                          {profileConfirmPassword.length > 0 && (
                            <div className="absolute right-3">
                              {profilePasswordMatch ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              ) : (
                                <AlertCircle className="h-4 w-4 text-amber-500" />
                              )}
                            </div>
                          )}
                        </div>
                        {profileConfirmPassword.length > 0 && (
                          <p
                            className={`text-[11px] font-semibold pl-1 ${
                              profilePasswordMatch ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {profilePasswordMatch ? '✓ Passwords match' : '✕ Passwords do not match yet'}
                          </p>
                        )}
                      </div>
                    </>
                  )}

                  {/* Gender Selection */}
                  <div className="space-y-2 text-left">
                    <label className="block text-xs font-semibold text-slate-700">
                      Gender Identification
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {genders.map((g) => {
                        const selected = selectedGenderId === g.id;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => setSelectedGenderId(g.id)}
                            className={`h-11 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-2 border ${
                              selected
                                ? 'bg-blue-50 border-blue-600 text-blue-700 ring-1 ring-blue-600'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <User className="h-3.5 w-3.5" />
                            <span>{g.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Date of Birth Input */}
                  <div className="space-y-1.5 text-left">
                    <label htmlFor="dob" className="block text-xs font-semibold text-slate-700">
                      Date of Birth
                    </label>
                    <div className="flex items-center h-12 bg-white border border-slate-300 rounded-lg px-3 focus-within:ring-2 focus-within:ring-blue-600/20 focus-within:border-blue-600 transition-colors">
                      <Calendar className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
                      <input
                        id="dob"
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full bg-transparent border-0 text-sm text-slate-900 focus:outline-none"
                      />
                    </div>
                    <p className="text-[11px] text-slate-500 pl-0.5">
                      Must be 10 years or older. Used strictly for demographic safety auditing and support
                      triage.
                    </p>
                  </div>

                  {/* Occupation Status */}
                  <div className="space-y-2 text-left">
                    <label className="block text-xs font-semibold text-slate-700">
                      Occupation Category
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {occupations.map((occ) => {
                        const selected = selectedOccupationId === occ.id;
                        const isStudent = occ.name.toLowerCase().includes('student');
                        return (
                          <button
                            key={occ.id}
                            type="button"
                            onClick={() => setSelectedOccupationId(occ.id)}
                            className={`p-3.5 rounded-lg text-left transition border ${
                              selected
                                ? 'bg-blue-50 border-blue-600 text-blue-900 ring-1 ring-blue-600'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              {isStudent ? (
                                <GraduationCap className="h-4 w-4 text-blue-600" />
                              ) : (
                                <Briefcase className="h-4 w-4 text-blue-600" />
                              )}
                              <span className="font-bold text-xs">{occ.name}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 leading-tight">
                              {isStudent
                                ? 'Higher education campus, hostel, or commute'
                                : 'Corporate, healthcare, enterprise, or night shifts'}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Blood Group (optional) */}
                  <div className="space-y-1.5 text-left">
                    <label htmlFor="bloodGroup" className="block text-xs font-semibold text-slate-700">
                      Blood Group <span className="font-normal text-slate-500">(optional)</span>
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 pointer-events-none text-red-500">
                        <Droplet className="h-4 w-4" />
                      </div>
                      <select
                        id="bloodGroup"
                        value={bloodGroup}
                        onChange={(e) => setBloodGroup(e.target.value)}
                        className="w-full h-12 bg-white border border-slate-300 rounded-xl pl-10 pr-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
                      >
                        <option value="">Select blood group</option>
                        {BLOOD_GROUPS.map((group) => (
                          <option key={group} value={group}>
                            {group}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="text-[11px] text-slate-500 pl-0.5">
                      Only you can see this. You can change it later from your profile.
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 space-y-2.5">
                    <button
                      type="button"
                      onClick={handleCompleteOnboarding}
                      disabled={savingProfile}
                      className="w-full h-11 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm shadow-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                    >
                      {savingProfile ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-white" />
                          <span>Saving profile to database...</span>
                        </>
                      ) : (
                        <span>Complete Profile &amp; Open Portal</span>
                      )}
                    </button>

                    {phoneRequired || passwordRequired ? (
                      // The number (and, for a Google account, the password) is required, so the
                      // way out is signing out rather than skipping.
                      <button
                        type="button"
                        onClick={() => {
                          logout();
                          router.push('/');
                        }}
                        className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors text-center"
                      >
                        Sign out
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          markDetailsDone();
                          router.push(redirectPath);
                        }}
                        className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors text-center"
                      >
                        Skip this step &amp; proceed to dashboard →
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Footer Switch to Sign In */}
              <div className="mt-6 pt-5 border-t border-slate-100 text-center">
                <p className="text-xs sm:text-sm text-slate-600">
                  Already have an account?{' '}
                  <Link
                    href={`/login?redirect=${encodeURIComponent(redirectPath)}`}
                    className="text-brand font-semibold hover:underline ml-1"
                  >
                    Sign in to your account
                  </Link>
                </p>
                <p className="text-[11px] text-slate-400 mt-3 flex items-center justify-center gap-1.5">
                  <Shield className="h-3 w-3 text-emerald-600" />
                  Your phone number and identity remain confidential under DPDP Act 2023 guidelines.
                </p>
              </div>
    </AuthLayout>
  );
}

export function SignupClient() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <div className="flex items-center gap-3 text-slate-600 text-xs font-semibold">
            <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
            <span>Loading registration gateway...</span>
          </div>
        </div>
      }
    >
      <SignupFormContent />
    </Suspense>
  );
}
