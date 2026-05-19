import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Loader2, AlertCircle, X } from 'lucide-react';

const SKILLS = [
  'Web Development', 'Mobile Development', 'AI/ML', 'Data Science',
  'Blockchain', 'IoT', 'UI/UX Design', 'DevOps', 'Cybersecurity',
  'Game Development', 'Cloud Computing', 'Embedded Systems',
];

const YEAR_LABELS = {
  1: '1st Year',
  2: '2nd Year',
  3: '3rd Year',
  4: '4th Year',
  5: 'Graduate / Postgraduate',
};

const MOTIVATION_MAX = 500;
const MOTIVATION_MIN = 50;

const INITIAL = {
  full_name: '',
  email: '',
  college: '',
  year: '',
  skills: [],
  motivation: '',
};

function FieldError({ msg }) {
  if (!msg) return null;
  return (
    <p className="flex items-center gap-1 text-red-400 text-xs mt-1">
      <AlertCircle size={12} />
      {msg}
    </p>
  );
}

function SkillPill({ skill, selected, onToggle }) {
  return (
    <button
      type="button"
      onClick={() => onToggle(skill)}
      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-150 ${
        selected
          ? 'bg-brand-600 text-white shadow-md shadow-brand-900/50'
          : 'bg-surface-card text-slate-400 border border-surface-border hover:border-brand-500/40 hover:text-slate-200'
      }`}
    >
      {skill}
      {selected && <X size={12} className="inline ml-1 -mt-0.5" />}
    </button>
  );
}

function validate(data) {
  const errs = {};
  if (!data.full_name.trim()) errs.full_name = 'Full name is required.';
  else if (data.full_name.length > 100) errs.full_name = 'Max 100 characters.';

  if (!data.email.trim()) errs.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errs.email = 'Invalid email format.';

  if (!data.college.trim()) errs.college = 'College name is required.';
  else if (data.college.length > 200) errs.college = 'Max 200 characters.';

  if (!data.year) errs.year = 'Year of study is required.';

  if (data.skills.length === 0) errs.skills = 'Select at least one skill.';

  if (!data.motivation.trim()) errs.motivation = 'Motivation statement is required.';
  else if (data.motivation.trim().length < MOTIVATION_MIN)
    errs.motivation = `At least ${MOTIVATION_MIN} characters required.`;
  else if (data.motivation.length > MOTIVATION_MAX)
    errs.motivation = `Max ${MOTIVATION_MAX} characters.`;

  return errs;
}

export default function Register() {
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitState, setSubmitState] = useState('idle'); // idle | loading | success | error
  const [serverError, setServerError] = useState('');

  const set = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const toggleSkill = (skill) => {
    const next = form.skills.includes(skill)
      ? form.skills.filter((s) => s !== skill)
      : [...form.skills, skill];
    set('skills', next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setSubmitState('loading');
    setServerError('');

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, year: Number(form.year) }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 422 && data.details) {
          const serverErrs = {};
          data.details.forEach((d) => {
            const field = d.path?.[0] || d.param;
            if (field) serverErrs[field] = d.msg;
          });
          setErrors(serverErrs);
          setSubmitState('idle');
        } else {
          setServerError(data.error || 'Something went wrong. Please try again.');
          setSubmitState('error');
        }
        return;
      }

      setSubmitState('success');
    } catch {
      setServerError('Network error — please check your connection and try again.');
      setSubmitState('error');
    }
  };

  if (submitState === 'success') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        {/* Background orb */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 max-w-md animate-fade-up">
          <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-green-400" />
          </div>
          <h1 className="text-3xl font-black mb-3">You're Registered!</h1>
          <p className="text-slate-400 mb-8 leading-relaxed">
            Welcome to InnovateFest 2026! Check your email for confirmation details.
            Get ready to build something amazing on 26–28 June.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              to="/"
              className="px-6 py-3 rounded-xl glass hover:bg-white/10 font-semibold transition-all"
            >
              Back to Home
            </Link>
            <a
              href="/#schedule"
              className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 font-semibold transition-all"
            >
              View Schedule
            </a>
          </div>
        </div>
      </div>
    );
  }

  const charCount = form.motivation.trim().length;
  const charPct = Math.min((charCount / MOTIVATION_MAX) * 100, 100);

  return (
    <div className="min-h-screen py-20 px-4">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-72 h-72 bg-brand-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto">
        {/* Back link */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-8 transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-black mb-2">
            Register for <span className="gradient-text">InnovateFest</span>
          </h1>
          <p className="text-slate-400">26–28 June 2026 · Secure your spot now.</p>
        </div>

        {/* Server error banner */}
        {submitState === 'error' && serverError && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3">
            <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-300 text-sm">{serverError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Full Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => set('full_name', e.target.value)}
              placeholder="Jane Doe"
              maxLength={100}
              className={`w-full px-4 py-3 rounded-xl bg-surface-card border text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all ${errors.full_name ? 'border-red-500/60' : 'border-surface-border'}`}
            />
            <FieldError msg={errors.full_name} />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Email Address <span className="text-red-400">*</span>
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              placeholder="jane@university.edu"
              maxLength={254}
              className={`w-full px-4 py-3 rounded-xl bg-surface-card border text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all ${errors.email ? 'border-red-500/60' : 'border-surface-border'}`}
            />
            <FieldError msg={errors.email} />
          </div>

          {/* College + Year (2-col on md+) */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                College / University <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={form.college}
                onChange={(e) => set('college', e.target.value)}
                placeholder="MIT"
                maxLength={200}
                className={`w-full px-4 py-3 rounded-xl bg-surface-card border text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all ${errors.college ? 'border-red-500/60' : 'border-surface-border'}`}
              />
              <FieldError msg={errors.college} />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Year of Study <span className="text-red-400">*</span>
              </label>
              <select
                value={form.year}
                onChange={(e) => set('year', e.target.value)}
                className={`w-full px-4 py-3 rounded-xl bg-surface-card border text-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all appearance-none ${errors.year ? 'border-red-500/60' : 'border-surface-border'} ${!form.year ? 'text-slate-600' : ''}`}
              >
                <option value="" disabled>Select year</option>
                {Object.entries(YEAR_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
              <FieldError msg={errors.year} />
            </div>
          </div>

          {/* Skills */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Skills / Interests <span className="text-red-400">*</span>
            </label>
            <p className="text-xs text-slate-500 mb-3">Select all that apply</p>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map((s) => (
                <SkillPill
                  key={s}
                  skill={s}
                  selected={form.skills.includes(s)}
                  onToggle={toggleSkill}
                />
              ))}
            </div>
            <FieldError msg={errors.skills} />
          </div>

          {/* Motivation */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Motivation Statement <span className="text-red-400">*</span>
            </label>
            <p className="text-xs text-slate-500 mb-2">
              Why do you want to participate? What are you hoping to build? ({MOTIVATION_MIN}–{MOTIVATION_MAX} characters)
            </p>
            <textarea
              value={form.motivation}
              onChange={(e) => set('motivation', e.target.value)}
              rows={5}
              maxLength={MOTIVATION_MAX}
              placeholder="Tell us about your goals for InnovateFest..."
              className={`w-full px-4 py-3 rounded-xl bg-surface-card border text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all resize-none ${errors.motivation ? 'border-red-500/60' : 'border-surface-border'}`}
            />
            {/* Character count bar */}
            <div className="flex items-center justify-between mt-1">
              <FieldError msg={errors.motivation} />
              <div className="flex items-center gap-2 ml-auto">
                <div className="w-20 h-1 bg-surface-border rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      charCount < MOTIVATION_MIN ? 'bg-red-500' : charCount > MOTIVATION_MAX * 0.9 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${charPct}%` }}
                  />
                </div>
                <span className={`text-xs font-mono ${charCount > MOTIVATION_MAX ? 'text-red-400' : 'text-slate-500'}`}>
                  {charCount}/{MOTIVATION_MAX}
                </span>
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitState === 'loading'}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 disabled:opacity-60 disabled:cursor-not-allowed font-bold text-lg transition-all duration-300 hover:shadow-2xl hover:shadow-brand-500/30 hover:-translate-y-0.5 flex items-center justify-center gap-2"
          >
            {submitState === 'loading' ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Submitting…
              </>
            ) : (
              'Submit Registration'
            )}
          </button>

          <p className="text-center text-xs text-slate-600">
            By registering you agree to our{' '}
            <span className="text-brand-400 cursor-pointer hover:underline">Code of Conduct</span>
            {' '}and{' '}
            <span className="text-brand-400 cursor-pointer hover:underline">Privacy Policy</span>.
          </p>
        </form>
      </div>
    </div>
  );
}
