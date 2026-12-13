import { OWASP_CATEGORIES } from '@/data/owaspCategories.js';

export default function TheoryPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-bold font-mono text-slate-900 dark:text-slate-100 mb-2">
        Học lý thuyết — <span className="text-cyber-purple text-glow-purple">OWASP Top 10:2021</span>
      </h1>
      <p className="text-slate-600 dark:text-slate-400 mb-8">
        Tóm tắt ngắn gọn 10 hạng mục rủi ro bảo mật hàng đầu theo OWASP. Đọc trước phần này sẽ giúp bạn hiểu rõ hơn
        &ldquo;vì sao&rdquo; mỗi bài thực hành trong VulnLab lại nguy hiểm.
      </p>

      <div className="flex flex-col gap-4">
        {OWASP_CATEGORIES.map((cat) => (
          <div key={cat.code} className="glass rounded-xl border border-cyber-border p-5">
            <div className="flex items-baseline gap-3 flex-wrap">
              <h2 className="font-mono text-lg text-cyber-cyan">{cat.code}</h2>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">{cat.title}</h3>
              <span className="text-sm text-slate-500">— {cat.titleVi}</span>
            </div>
            <p className="mt-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{cat.summary}</p>
            <a
              href={cat.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-3 text-sm font-mono text-cyber-cyan hover:underline"
            >
              Tài liệu chính thức OWASP →
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
