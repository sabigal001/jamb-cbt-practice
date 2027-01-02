'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Camera, Check, ChevronDown, Mail, User } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ALL_SUBJECTS, EXAM_CONFIGS } from '@/core/tokens';
import type { ExamType } from '@/core/types';
import { LambdaLogo, ThemePillToggle } from '@/components/layout/AppShell';
import { LambdaSplash } from '@/components/shared/LambdaSplash';
import { PasswordInput } from '@/components/shared/PasswordInput';

type SignupRole = 'student' | 'tutor' | 'centre';

export default function SignupPage() {
  const router = useRouter();
  const { signup, notify } = useApp();

  const [step, setStep] = useState(1);
  const [role, setRole] = useState<SignupRole>('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  // Student-only fields
  const [examType, setExamType] = useState<ExamType>('JAMB');
  const [examYear, setExamYear] = useState(2027);
  const [school, setSchool] = useState('');
  const [state, setState] = useState('Lagos');
  const [targetScore, setTargetScore] = useState('310');
  const [referralCode, setReferralCode] = useState('');

  // Tutor-only fields
  const [qualification, setQualification] = useState('');
  const [teachingMode, setTeachingMode] = useState('Hybrid');
  const [hourlyRate, setHourlyRate] = useState('3500');

  // Tutorial Centre-only fields
  const [centreName, setCentreName] = useState('');
  const [centreAddress, setCentreAddress] = useState('');
  const [centreSchedule, setCentreSchedule] = useState('Mon–Sat · 9:00 AM – 4:00 PM');

  // Shared subject selection (Student: subjects to learn, Tutor: teach, Centre: offer)
  const [subjects, setSubjects] = useState<string[]>([
    'Use of English',
    'Mathematics',
    'Physics',
    'Chemistry',
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      const ref = new URLSearchParams(window.location.search).get('ref');
      if (ref) setReferralCode(ref.trim().toUpperCase());
    }
  }, []);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAvatarUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const toggleSubject = (sub: string) => {
    setSubjects((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  };

  const nextStep = () => {
    setError('');
    if (step === 1) {
      if (fullName.trim().length < 2) {
        return setError(
          role === 'centre' ? 'Please enter the coordinator or owner name.' : 'Please enter your full name.'
        );
      }
      if (!email.includes('@')) return setError('Please enter a valid email address.');
      if (password.length < 6) return setError('Password must be at least 6 characters.');
      if (password !== confirmPassword) return setError('Passwords do not match.');
    }
    if (step === 2 && role === 'centre' && centreName.trim().length < 2) {
      return setError('Please enter your tutorial centre name.');
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const resolvedSchool =
        role === 'centre'
          ? centreName.trim() || fullName.trim()
          : role === 'tutor'
          ? qualification.trim() || 'Private Tutor'
          : school.trim() || 'Lambda Scholar';

      const prepGoal =
        role === 'centre'
          ? `${centreAddress.trim()} · ${centreSchedule.trim()}`.trim()
          : role === 'tutor'
          ? `${teachingMode} · ₦${hourlyRate}/hr`
          : undefined;

      await signup({
        fullName,
        email,
        password,
        role,
        avatarUrl,
        referralCode: role === 'student' ? (referralCode || undefined) : undefined,
        examType,
        examYear,
        school: resolvedSchool,
        state,
        subjects: subjects.length > 0 ? subjects : ['Use of English', 'Mathematics'],
        targetScore: role === 'student' ? (Number(targetScore) || 300) : undefined,
        prepGoal,
      });

      if (role === 'tutor' || role === 'centre') {
        notify(
          role === 'centre'
            ? 'Tutorial Centre account created! Welcome to your Centre Dashboard.'
            : 'Tutor account created! Welcome to your Tutor Dashboard.',
          'success'
        );
        router.push('/partner');
      } else {
        notify('Account created! Enter the 6-digit code sent to your email.', 'success');
        router.push('/verify-email');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  const stepLabel =
    step === 1
      ? 'Account & Role'
      : role === 'centre'
      ? step === 2
        ? 'Centre Details'
        : 'Subjects & Schedule'
      : role === 'tutor'
      ? step === 2
        ? 'Teaching Profile'
        : 'Subjects & Rate'
      : step === 2
      ? 'Examination'
      : 'Subjects & Goal';

  return (
    <div className="min-h-screen flex flex-col justify-between p-4 sm:p-6 bg-[#f8fafc] dark:bg-[#0a0a0c]">
      {loading && <LambdaSplash message="Creating your Lambda account..." />}

      <div className="max-w-lg w-full mx-auto flex items-center justify-between pt-2">
        <LambdaLogo />
        <ThemePillToggle />
      </div>

      <div className="w-full max-w-lg mx-auto rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121216] p-6 sm:p-8 shadow-xl space-y-6 my-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-zinc-400">
            <span>Step {step} of 3</span>
            <span>{stepLabel}</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full bg-brand-600 transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-sm text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="space-y-4">
          {/* ── STEP 1: Role Dropdown + Credentials ─────────────────────────── */}
          {step === 1 && (
            <>
              <div>
                <h1 className="font-display font-bold text-2xl">
                  {role === 'centre'
                    ? 'Register Tutorial Centre'
                    : role === 'tutor'
                    ? 'Create Private Tutor Account'
                    : 'Create Student Account'}
                </h1>
                <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                  {role === 'student'
                    ? 'Pick your exam, subjects, and track progress with 100k+ questions.'
                    : 'Get your dedicated dashboard and earn ₦500 per referred paid student.'}
                </p>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold">I am signing up as</span>
                <div className="relative">
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as SignupRole)}
                    className="w-full appearance-none px-3.5 py-2.5 pr-10 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="student">Student</option>
                    <option value="tutor">Private Tutor (Earn ₦500 / referral)</option>
                    <option value="centre">Tutorial Centre (Earn ₦500 / referral)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </label>

              <div className="flex items-center gap-4">
                <label className="relative cursor-pointer group">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Profile preview"
                      className="w-16 h-16 rounded-full object-cover border-2 border-brand-500"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-zinc-900 border border-dashed border-slate-300 dark:border-zinc-700 flex items-center justify-center text-slate-400 group-hover:border-brand-500">
                      <Camera className="w-6 h-6" />
                    </div>
                  )}
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </label>
                <div className="text-xs text-slate-500 dark:text-zinc-400">
                  <p className="font-semibold text-slate-700 dark:text-zinc-200">
                    {role === 'centre' ? 'Centre Logo' : 'Profile Picture'}
                  </p>
                  <p>Click to upload a photo (JPG/PNG).</p>
                </div>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold">
                  {role === 'centre' ? 'Coordinator / Owner Full Name' : 'Full Name'}
                </span>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={role === 'centre' ? 'e.g. Mr. Ibrahim Musa' : 'e.g. Chidinma Okafor'}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                </div>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold">Email</span>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                </div>
              </label>

              <div className="grid sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold">Password</span>
                  <PasswordInput
                    value={password}
                    onChange={setPassword}
                    placeholder="Min 6 chars"
                    autoComplete="new-password"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold">Confirm</span>
                  <PasswordInput
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    placeholder="Repeat password"
                    autoComplete="new-password"
                  />
                </label>
              </div>
            </>
          )}

          {/* ── STEP 2: DISTINCT PER ROLE ───────────────────────────────────── */}
          {step === 2 && role === 'student' && (
            <>
              <div>
                <h1 className="font-display font-bold text-2xl">Target examination</h1>
                <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                  Select your primary exam format and school details.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {EXAM_CONFIGS.map((exam) => (
                  <button
                    type="button"
                    key={exam.id}
                    onClick={() => setExamType(exam.id)}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      examType === exam.id
                        ? 'border-brand-600 bg-brand-50 dark:bg-brand-500/15'
                        : 'border-slate-200 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-900'
                    }`}
                  >
                    <p className="font-display font-bold text-sm">{exam.shortName}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{exam.maxScore} scale</p>
                  </button>
                ))}
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <label className="space-y-1">
                  <span className="text-xs font-semibold">Exam year</span>
                  <select
                    value={examYear}
                    onChange={(e) => setExamYear(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  >
                    <option value={2027}>2027</option>
                    <option value={2028}>2028</option>
                    <option value={2029}>2029</option>
                  </select>
                </label>
                <label className="space-y-1 sm:col-span-2">
                  <span className="text-xs font-semibold">School (optional)</span>
                  <input
                    type="text"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    placeholder="e.g. King’s College Lagos"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-xs font-semibold">State</span>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
              </label>
            </>
          )}

          {step === 2 && role === 'tutor' && (
            <>
              <div>
                <h1 className="font-display font-bold text-2xl">Tutor profile</h1>
                <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                  Tell students about your teaching background and availability.
                </p>
              </div>
              <label className="block space-y-1">
                <span className="text-xs font-semibold">Highest Qualification / Specialty</span>
                <input
                  type="text"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  placeholder="e.g. B.Sc. Physics, 5+ yrs UTME coaching"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
              </label>
              <div className="grid sm:grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-xs font-semibold">Teaching Mode</span>
                  <select
                    value={teachingMode}
                    onChange={(e) => setTeachingMode(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  >
                    <option value="Online">Online</option>
                    <option value="Physical">Physical</option>
                    <option value="Hybrid">Hybrid (Online & Physical)</option>
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-semibold">State / City</span>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="e.g. Abuja"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                </label>
              </div>
            </>
          )}

          {step === 2 && role === 'centre' && (
            <>
              <div>
                <h1 className="font-display font-bold text-2xl">Tutorial centre details</h1>
                <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                  Register your campus name and location to track cohort enrolments.
                </p>
              </div>
              <label className="block space-y-1">
                <span className="text-xs font-semibold">Centre Name</span>
                <input
                  type="text"
                  value={centreName}
                  onChange={(e) => setCentreName(e.target.value)}
                  placeholder="e.g. BrightPath Scholars Centre"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold">Street Address / Landmark</span>
                <input
                  type="text"
                  value={centreAddress}
                  onChange={(e) => setCentreAddress(e.target.value)}
                  placeholder="e.g. 14 Adeniran Ogunsanya St, Surulere"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold">State</span>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                />
              </label>
            </>
          )}

          {/* ── STEP 3: DISTINCT PER ROLE ───────────────────────────────────── */}
          {step === 3 && (
            <>
              <div>
                <h1 className="font-display font-bold text-2xl">
                  {role === 'centre'
                    ? 'Subjects offered & hours'
                    : role === 'tutor'
                    ? 'Subjects you teach'
                    : 'Subject combination'}
                </h1>
                <p className="text-sm text-slate-600 dark:text-zinc-400 mt-1">
                  {role === 'centre'
                    ? `Select the subjects taught at your centre (${subjects.length} selected).`
                    : role === 'tutor'
                    ? `Select the subjects you coach students on (${subjects.length} selected).`
                    : `Choose the subjects you are preparing for (${subjects.length} selected).`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 max-h-44 overflow-y-auto pr-1">
                {ALL_SUBJECTS.map((sub) => {
                  const selected = subjects.includes(sub);
                  return (
                    <button
                      type="button"
                      key={sub}
                      onClick={() => toggleSubject(sub)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                        selected
                          ? 'bg-brand-600 text-white border-brand-600'
                          : 'border-slate-200 dark:border-zinc-700 hover:bg-slate-50 dark:hover:bg-zinc-900'
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5" />}
                      {sub}
                    </button>
                  );
                })}
              </div>

              {role === 'student' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold">Target score</span>
                    <input
                      type="number"
                      value={targetScore}
                      onChange={(e) => setTargetScore(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold">Referral code (optional)</span>
                    <input
                      type="text"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                      placeholder="e.g. LMB-ABC123"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </label>
                </>
              )}

              {role === 'tutor' && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold">Hourly coaching rate (₦)</span>
                  <input
                    type="number"
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    placeholder="e.g. 3500"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                </label>
              )}

              {role === 'centre' && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold">Class Schedule / Operating Hours</span>
                  <input
                    type="text"
                    value={centreSchedule}
                    onChange={(e) => setCentreSchedule(e.target.value)}
                    placeholder="e.g. Mon–Sat · 9:00 AM – 4:00 PM"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm"
                  />
                </label>
              )}
            </>
          )}

          <div className="flex items-center justify-between pt-2">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 text-xs font-semibold"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <span />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={nextStep}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                {loading
                  ? 'Creating account...'
                  : role === 'centre'
                  ? 'Finish & Open Centre Dashboard'
                  : role === 'tutor'
                  ? 'Finish & Open Tutor Dashboard'
                  : 'Finish & Verify Email'}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>

        <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between text-xs text-slate-600 dark:text-zinc-400">
          <span>Already have an account?</span>
          <Link href="/login" className="font-semibold text-brand-600 dark:text-brand-400 hover:underline">
            Sign in
          </Link>
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">Lambda</p>
    </div>
  );
}
