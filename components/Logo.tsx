export function Logo({ className = "h-8" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 100 100" className="h-full w-auto" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="auraGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
        <rect width="100" height="100" rx="24" fill="url(#auraGrad)" />
        <path d="M50 20C54 20 57 22 59 26L76 68C78 73 74 78 69 78C66 78 63 76 62 73L56 58H40L34 73C33 76 30 78 27 78C22 78 18 73 20 68L37 26C39 22 42 20 46 20H50ZM48 35L43 50H53L48 35Z" fill="white" />
      </svg>
      <span className="text-2xl font-bold text-[#6d28d9] tracking-tight">Aura</span>
    </div>
  );
}
