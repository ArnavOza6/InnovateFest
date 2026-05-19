import { Trophy, Lightbulb, Network, Code2 } from 'lucide-react';

const features = [
  {
    icon: Code2,
    title: 'Build Real Products',
    desc: 'Go from idea to working prototype in 48 hours. No toy projects — real problems, real solutions.',
  },
  {
    icon: Lightbulb,
    title: 'Expert Mentorship',
    desc: 'Get guidance from industry veterans at top tech companies throughout the event.',
  },
  {
    icon: Network,
    title: 'Grow Your Network',
    desc: 'Connect with like-minded peers, recruiters, and startup founders across domains.',
  },
  {
    icon: Trophy,
    title: 'Win Big',
    desc: 'Compete for ₹10,000 in prizes across multiple tracks plus swag, internship offers, and more.',
  },
];

const tracks = [
  { name: 'AI & ML',          color: 'from-purple-500 to-pink-500' },
  { name: 'FinTech',          color: 'from-green-500 to-emerald-400' },
  { name: 'HealthTech',       color: 'from-blue-500 to-cyan-400' },
  { name: 'Sustainability',   color: 'from-yellow-500 to-orange-400' },
  { name: 'Open Innovation',  color: 'from-brand-500 to-sky-400' },
];

export default function About() {
  return (
    <section id="about" className="py-24 px-4 relative">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <p className="text-brand-400 font-mono text-sm uppercase tracking-widest mb-3">About the Event</p>
          <h2 className="text-4xl sm:text-5xl font-black mb-4">
            Why <span className="gradient-text">InnovateFest?</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg">
            We believe the next generation of world-changing technology will be built by students.
            InnovateFest is the launchpad — a weekend of intense focus, creative problem-solving,
            and collaborative energy.
          </p>
        </div>

        {/* Feature cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group p-6 rounded-2xl glass hover:border-brand-500/40 transition-all duration-300 hover:-translate-y-1 hover:glow-purple"
            >
              <div className="w-11 h-11 rounded-xl bg-brand-600/20 flex items-center justify-center mb-4 group-hover:bg-brand-600/30 transition-colors">
                <Icon size={22} className="text-brand-400" />
              </div>
              <h3 className="font-bold text-white mb-2">{title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* Tracks */}
        <div className="text-center">
          <p className="text-slate-500 text-sm uppercase tracking-widest font-mono mb-6">Hackathon Tracks</p>
          <div className="flex flex-wrap justify-center gap-3">
            {tracks.map(({ name, color }) => (
              <span
                key={name}
                className={`px-5 py-2 rounded-full bg-gradient-to-r ${color} text-white text-sm font-semibold shadow-lg`}
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
