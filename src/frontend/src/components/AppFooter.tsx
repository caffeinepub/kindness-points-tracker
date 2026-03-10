export default function AppFooter() {
  const year = new Date().getFullYear();
  const hostname = window.location.hostname;
  const utmLink = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <footer className="py-6 text-center">
      <p className="text-xs text-muted-foreground font-body">
        © {year}. Built with <span className="text-accent">♥</span> using{" "}
        <a
          href={utmLink}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-primary transition-colors"
        >
          caffeine.ai
        </a>
      </p>
    </footer>
  );
}
