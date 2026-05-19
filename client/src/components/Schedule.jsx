const days = [
  {
    date: 'June 26, Friday',
    label: 'Day 0 — Kickoff',
    color: 'from-brand-600 to-brand-400',
    dotColor: 'bg-brand-500',
    events: [
      { time: '4:00 PM', title: 'Registration & Check-in',    desc: 'Collect your badge and hackathon kit.' },
      { time: '5:30 PM', title: 'Opening Ceremony',           desc: 'Welcome address from organizers and sponsors.' },
      { time: '6:30 PM', title: 'Team Formation & Networking', desc: 'Find teammates and brainstorm ideas.' },
      { time: '8:00 PM', title: 'Hacking Begins 🚀',          desc: 'The clock starts. Build something incredible.' },
    ],
  },
  {
    date: 'June 27, Saturday',
    label: 'Day 1 — Build',
    color: 'from-sky-600 to-cyan-400',
    dotColor: 'bg-sky-500',
    events: [
      { time: '9:00 AM', title: 'Morning Check-in',       desc: 'Coffee, breakfast, and progress check.' },
      { time: '11:00 AM', title: 'Mentor Office Hours',   desc: 'Book 1-on-1 time with industry mentors.' },
      { time: '2:00 PM', title: 'Workshop: LLM APIs',     desc: 'Hands-on session with AI/ML tools.' },
      { time: '6:00 PM', title: 'Mid-way Check',          desc: 'Judges do informal walkthroughs.' },
      { time: '9:00 PM', title: 'Late Night Snacks',      desc: 'Fuel up — the night is young.' },
    ],
  },
  {
    date: 'June 28, Sunday',
    label: 'Day 2 — Ship & Win',
    color: 'from-pink-600 to-rose-400',
    dotColor: 'bg-pink-500',
    events: [
      { time: '9:00 AM',  title: 'Final Sprint',          desc: 'Last 6 hours of hacking.' },
      { time: '12:00 PM', title: 'Submissions Due',       desc: 'Code freeze. Submit your project.' },
      { time: '1:00 PM',  title: 'Demo Presentations',   desc: '3-minute demo + Q&A per team.' },
      { time: '4:00 PM',  title: 'Judging & Deliberation', desc: 'Judges score projects across all tracks.' },
      { time: '5:30 PM',  title: 'Closing & Awards 🏆',  desc: 'Winners announced, prizes distributed.' },
    ],
  },
];

export default function Schedule() {
  return (
    <section id="schedule" className="py-24 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-brand-400 font-mono text-sm uppercase tracking-widest mb-3">Event Timeline</p>
          <h2 className="text-4xl sm:text-5xl font-black mb-4">
            What to <span className="gradient-text">Expect</span>
          </h2>
          <p className="text-slate-400 text-lg">Three days of creation, learning, and competition.</p>
        </div>

        <div className="space-y-12">
          {days.map((day, di) => (
            <div key={day.date} className="relative">
              {/* Day header */}
              <div className="flex items-center gap-4 mb-6">
                <div className={`flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br ${day.color} flex items-center justify-center font-bold text-sm shadow-lg`}>
                  {di + 1}
                </div>
                <div>
                  <p className="font-bold text-white text-lg">{day.label}</p>
                  <p className="text-slate-500 text-sm">{day.date}</p>
                </div>
              </div>

              {/* Events */}
              <div className="ml-5 border-l-2 border-surface-border pl-8 space-y-6">
                {day.events.map((ev, ei) => (
                  <div key={ei} className="relative group">
                    {/* Dot */}
                    <div className={`absolute -left-[2.65rem] top-1 w-3 h-3 rounded-full ${day.dotColor} border-2 border-surface-DEFAULT ring-2 ring-transparent group-hover:ring-brand-500/30 transition-all`} />
                    <div className="glass rounded-xl p-4 hover:border-brand-500/30 transition-all duration-200 hover:-translate-y-0.5">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 mb-1">
                        <span className="font-mono text-xs text-brand-400 font-semibold">{ev.time}</span>
                        <span className="font-semibold text-white">{ev.title}</span>
                      </div>
                      <p className="text-sm text-slate-400">{ev.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
