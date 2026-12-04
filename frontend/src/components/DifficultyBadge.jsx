const STYLES = {
  Easy: 'bg-cyber-green/10 text-cyber-green border-cyber-green/30',
  Medium: 'bg-cyber-yellow/10 text-cyber-yellow border-cyber-yellow/30',
  Hard: 'bg-cyber-red/10 text-cyber-red border-cyber-red/30',
};

const LABELS = { Easy: 'Dễ', Medium: 'Trung bình', Hard: 'Khó' };

export default function DifficultyBadge({ difficulty }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-mono font-medium ${
        STYLES[difficulty] || STYLES.Easy
      }`}
    >
      {LABELS[difficulty] || difficulty}
    </span>
  );
}
