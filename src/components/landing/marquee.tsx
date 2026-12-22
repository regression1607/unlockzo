const ITEMS = [
  "ChatGPT prompt packs",
  "DSA sheets",
  "LeetCode patterns",
  "System design notes",
  "Next.js starter kits",
  "Interview cheat sheets",
  "Resume templates",
  "Notion dashboards",
  "SQL practice sets",
  "Midjourney prompts",
  "Cold email scripts",
  "Portfolio templates",
];

export function Marquee() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="relative z-10 -my-4 -rotate-[1.6deg] overflow-hidden bg-ink py-5 text-paper shadow-[0_30px_60px_-30px_rgba(22,21,18,.6)]">
      <div className="flex w-max animate-marquee items-center motion-reduce:animate-none">
        {row.map((item, i) => (
          <span
            key={i}
            className="flex items-center whitespace-nowrap font-serif text-[clamp(26px,3.4vw,44px)] italic"
          >
            <span className="px-7">{item}</span>
            <svg viewBox="0 0 20 20" className="h-4 w-4 text-ember" aria-hidden>
              <path
                d="M10 0v20M0 10h20M2.9 2.9l14.2 14.2M17.1 2.9 2.9 17.1"
                stroke="currentColor"
                strokeWidth="2.2"
              />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}
