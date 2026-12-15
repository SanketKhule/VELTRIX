import { whatsappLink } from "@/lib/site";

export function WhatsAppFab() {
  const href = whatsappLink(
    "Hello VELTRIX! I'm interested in your digital development services. I would like to discuss my project requirements.",
  );
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with VELTRIX on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-full border border-[var(--glass-border)] bg-[var(--surface-glass-strong)] p-2.5 pr-4 text-sm font-medium shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_55px_-20px_rgba(37,211,102,0.45)] sm:bottom-7 sm:right-7"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#25D366] text-white transition-transform duration-300 group-hover:scale-105">
        <svg
          viewBox="0 0 448 512"
          aria-hidden="true"
          focusable="false"
          className="h-5 w-5"
          fill="currentColor"
        >
          <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32 101.5 32 3.8 131.9 3.8 253.9c0 44.9 11.7 88.6 33.9 127L2 480l102.6-33.8c37.4 20.4 79.5 31.1 122.2 31.1h.1c122.3 0 224.1-99.8 224.1-222 0-59.3-25.2-116.2-67.1-158.2zM223.9 439.6c-38 0-75.2-10.2-107.7-29.5l-7.7-4.6-60.9 20.1L68 366.2l-5-8c-21.2-33.7-32.4-72.7-32.4-112.8 0-106.4 86.9-192.9 193.5-192.9 51.7 0 100.3 20.1 136.8 56.7 36.5 36.6 56.6 85.2 56.5 136.7-.1 106.5-87 193.7-193.5 193.7zm101.7-138.5c-5.6-2.8-33.1-16.3-38.2-18.2-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.4 18.2-17.6 21.9-3.2 3.7-6.5 4.2-12.1 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3s19.9 53.7 22.6 57.4c2.8 3.7 39.1 59.7 94.8 83.8 13.2 5.7 23.5 9.1 31.5 11.7 13.3 4.2 25.4 3.6 35 2.2 10.7-1.6 33.1-13.5 37.7-26.6 4.6-13 4.6-24.2 3.2-26.6-1.3-2.5-5-3.9-10.6-6.7z" />
        </svg>
      </span>
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
