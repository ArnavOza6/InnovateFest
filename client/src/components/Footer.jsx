import { Link } from 'react-router-dom';
import { Zap, Github, Twitter, Linkedin, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-surface-border py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid sm:grid-cols-3 gap-10 mb-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-sky-400 flex items-center justify-center">
                <Zap size={16} className="text-white" />
              </div>
              <span className="font-bold gradient-text">InnovateFest</span>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed">
              The premier student hackathon experience. Build. Create. Innovate.
            </p>
          </div>

          {/* Links */}
          <div>
            <p className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wide">Quick Links</p>
            <ul className="space-y-2">
              {[
                { label: 'About',    href: '/#about' },
                { label: 'Schedule', href: '/#schedule' },
                { label: 'FAQ',      href: '/#faq' },
                { label: 'Register', href: '/register' },
                { label: 'Admin',    href: '/admin' },
              ].map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="text-slate-500 hover:text-white text-sm transition-colors">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wide">Connect</p>
            <div className="flex gap-4">
              {[
                { icon: Github,   label: 'GitHub',   href: '#' },
                { icon: Twitter,  label: 'Twitter',  href: '#' },
                { icon: Linkedin, label: 'LinkedIn', href: '#' },
                { icon: Mail,     label: 'Email',    href: 'mailto:hello@innovatefest.dev' },
              ].map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-lg glass flex items-center justify-center text-slate-400 hover:text-white hover:border-brand-500/40 transition-all"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
            <p className="text-slate-500 text-sm mt-4">hello@innovatefest.dev</p>
          </div>
        </div>

        <div className="border-t border-surface-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <p>© 2026 InnovateFest. All rights reserved.</p>
          <p>Made with 💜 for builders everywhere.</p>
        </div>
      </div>
    </footer>
  );
}
