import { Route, Routes } from 'react-router-dom';
import Banner from './components/Banner.jsx';
import Navbar from './components/Navbar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ChallengeDetail from './pages/ChallengeDetail.jsx';
import Theory from './pages/Theory.jsx';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Banner />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/challenge/:id" element={<ChallengeDetail />} />
          <Route path="/theory" element={<Theory />} />
        </Routes>
      </main>
      <footer className="border-t border-cyber-border py-4 text-center text-xs text-slate-600 font-mono">
        VulnLab — intentionally vulnerable, local-only. Không expose ra internet.
      </footer>
    </div>
  );
}
