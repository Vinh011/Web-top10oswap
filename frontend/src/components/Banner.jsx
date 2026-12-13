export default function Banner() {
  return (
    <div className="w-full bg-gradient-to-r from-red-50 via-red-100/80 to-red-50 dark:from-red-950/80 dark:via-red-900/60 dark:to-red-950/80 border-b border-red-300 dark:border-red-500/30 text-red-900 dark:text-red-200 text-xs sm:text-sm px-4 py-2 text-center font-mono">
      <span className="font-bold text-red-700 dark:text-red-300">⚠ CẢNH BÁO:</span> Ứng dụng cố ý có lỗ hổng bảo mật — chỉ dùng trong môi
      trường cô lập/local, <span className="underline decoration-red-500/60 dark:decoration-red-400/60">không expose ra internet</span>, không
      dùng dữ liệu thật.
    </div>
  );
}
