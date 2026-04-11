import Link from 'next/link';

const links = [
  { href: '/', label: 'Resume' },
  { href: '/interview', label: 'Interview Prep' },
  { href: '/job-match', label: 'Job Match' },
];

export default function Nav() {
  return (
    <nav className="w-full border-b border-slate-800 bg-slate-950 px-6 py-3 flex gap-6 items-center">
      <span className="text-indigo-400 font-bold text-sm tracking-wide mr-4">AI Career</span>
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className="text-slate-400 hover:text-white text-sm transition-colors"
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
