import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Users } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 overflow-hidden">
      {/* Static background accents */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-amber-500/8 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-900/20 rounded-full blur-3xl" />
      </div>

      {/* Dot grid overlay */}
      <div
        className="absolute inset-0 opacity-8"
        style={{
          backgroundImage: 'radial-gradient(circle, #ea580c 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto space-y-6">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-sm font-medium text-brand-300 border border-brand-500/30 animate-fade-up">
          <span className="w-2 h-2 rounded-full bg-green-400" />
          Applications Open · 26–28 June 2026
        </div>

        {/* Title */}
        <h1
          className="text-5xl sm:text-7xl font-black tracking-tight animate-fade-up"
          style={{ animationDelay: '0.1s' }}
        >
          Build the <span className="gradient-text">Future</span>
          <br />
          This Weekend.
        </h1>

        {/* Subtitle */}
        <p
          className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed animate-fade-up"
          style={{ animationDelay: '0.2s' }}
        >
          InnovateFest is a 48-hour hackathon where the brightest student builders compete, collaborate, and create solutions that matter. Cash prizes, mentorship, and more.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up" style={{ animationDelay: '0.3s' }}>
          <Link
            to="/register"
            className="group inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 font-bold text-lg transition-all duration-300 hover:shadow-2xl hover:shadow-brand-500/40 hover:-translate-y-0.5"
          >
            Register Now
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <a
            href="#about"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl glass hover:bg-white/10 font-semibold text-lg transition-all duration-200"
          >
            Learn More
          </a>
        </div>

        {/* Stats */}
        <div
          className="grid grid-cols-3 gap-6 max-w-md mx-auto pt-8 animate-fade-up"
          style={{ animationDelay: '0.4s' }}
        >
          {[
            { icon: Users,    value: '500+',   label: 'Participants' },
            { icon: Calendar, value: '48 hrs', label: 'Hackathon' },
            { icon: MapPin,   value: '₹10K',   label: 'In Prizes' },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="text-center">
              <Icon size={18} className="text-brand-400 mx-auto mb-1" />
              <p className="text-xl font-bold text-white">{value}</p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-5 h-8 rounded-full border-2 border-slate-600 flex items-start justify-center pt-1.5">
          <div className="w-1 h-2 bg-slate-500 rounded-full" />
        </div>
      </div>
    </section>
  );
}
