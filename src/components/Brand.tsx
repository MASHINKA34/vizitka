export function Brand() {
  return (
    <a className="brand" href="#home" aria-label="VoiDteam - на главную">
      <svg
        className="brand-mark"
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <path d="M2 5h9l7 15-5 10L2 5Z" fill="currentColor" />
        <path d="M21 5h9L19 30h-6L21 5Z" fill="currentColor" opacity=".55" />
      </svg>
      <span>
        VoiD<span className="brand-suffix">team</span>
        <span className="brand-dot">.</span>
      </span>
    </a>
  );
}
