import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    q: 'Who can participate in InnovateFest?',
    a: 'InnovateFest is open to all undergraduate and postgraduate students. You can be from any field — CS, engineering, design, business, or anything else. Passion for building is all you need.',
  },
  {
    q: 'Do I need a team to register?',
    a: 'No! You can register as an individual and form or join a team during the Team Formation session on Friday evening. Teams can have 2–5 members. Solo participants are also welcome on certain tracks.',
  },
  {
    q: 'Is there a registration fee?',
    a: 'InnovateFest is completely free to attend. Meals, snacks, and swag are provided for all registered participants over the weekend.',
  },
  {
    q: 'What should I bring?',
    a: 'Your laptop, charger, any hardware you plan to use, a valid student ID, and your enthusiasm! We\'ll provide Wi-Fi, power strips, food, and a comfortable workspace.',
  },
  {
    q: 'What technologies are allowed?',
    a: 'Anything! You can use any language, framework, API, or platform. We encourage using AI tools like LLMs, cloud services, and open-source libraries. The only constraint is that the core hack must be built during the event.',
  },
  {
    q: 'How are projects judged?',
    a: 'Projects are evaluated on Innovation (30%), Technical Execution (30%), Impact & Feasibility (25%), and Presentation (15%). Each track may have additional criteria specific to the problem domain.',
  },
  {
    q: 'Can I work on a pre-existing project?',
    a: 'No. All code must be written during the hackathon. You can brainstorm beforehand, but the actual build starts at 8 PM on Friday. Using open-source libraries and APIs is perfectly fine.',
  },
  {
    q: 'Will there be mentors available?',
    a: 'Yes! We have mentors from leading tech companies and startups available throughout the weekend. You can book office-hours slots or grab them informally during the event.',
  },
];

function FAQItem({ q, a, isOpen, onToggle }) {
  return (
    <div className={`rounded-xl border transition-all duration-300 ${isOpen ? 'glass border-brand-500/40 glow-purple' : 'border-surface-border hover:border-brand-500/20'}`}>
      <button
        className="w-full text-left px-6 py-5 flex items-center justify-between gap-4"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <span className="font-semibold text-white leading-snug">{q}</span>
        <ChevronDown
          size={18}
          className={`flex-shrink-0 text-brand-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-60' : 'max-h-0'}`}
      >
        <p className="px-6 pb-5 text-slate-400 leading-relaxed">{a}</p>
      </div>
    </div>
  );
}

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState(null);

  return (
    <section id="faq" className="py-24 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-brand-400 font-mono text-sm uppercase tracking-widest mb-3">Got Questions?</p>
          <h2 className="text-4xl sm:text-5xl font-black mb-4">
            <span className="gradient-text">FAQ</span>
          </h2>
          <p className="text-slate-400 text-lg">Everything you need to know before you register.</p>
        </div>

        <div className="space-y-3">
          {faqs.map((item, i) => (
            <FAQItem
              key={i}
              q={item.q}
              a={item.a}
              isOpen={openIdx === i}
              onToggle={() => setOpenIdx(openIdx === i ? null : i)}
            />
          ))}
        </div>

        <p className="text-center text-slate-500 mt-10 text-sm">
          Still have questions?{' '}
          <a href="mailto:hello@innovatefest.dev" className="text-brand-400 hover:text-brand-300 underline underline-offset-2">
            Email us
          </a>
        </p>
      </div>
    </section>
  );
}
