import { NavLink } from 'react-router-dom';
import { useProgress } from '../context/ProgressContext.jsx';
import { CHALLENGES } from '../data/challenges.js';

const linkClass = ({ isActive }) =>
  `px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
    isActive ? 'bg-cyber-cyan/10 text-cyber-cyan text-glow-cyan' : 'text-slate-400 hover:text-slate-100'
  }`;

export default function Navbar() {
  const { completed } = useProgress();
  const doneCount = Object.keys(completed).length;

  return (
    <header className="glass sticky top-0 z-40 border-b border-cyber-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        <NavLink to="/" className="flex items-center gap-2 shrink-0">
          <span className="text-2xl">🛡️</span>
          <span className="font-mono font-bold text-lg tracking-tight text-slate-100">
            Vuln<span className="text-cyber-cyan text-glow-cyan">Lab</span>
          </span>
        </NavLink>

        <nav className="flex items-center gap-1 sm:gap-2">
          <NavLink to="/" end className={linkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/theory" className={linkClass}>
            Học lý thuyết
          </NavLink>
        </nav>

        <div className="hidden sm:flex items-center gap-2 shrink-0 font-mono text-xs text-slate-400">
          <div className="w-28 h-2 rounded-full bg-cyber-panel2 border border-cyber-border overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyber-cyan to-cyber-purple"
              style={{ width: `${(doneCount / CHALLENGES.length) * 100}%` }}
            />
          </div>
          <span>
            {doneCount}/{CHALLENGES.length}
          </span>
        </div>
      </div>
    </header>
  );
}
