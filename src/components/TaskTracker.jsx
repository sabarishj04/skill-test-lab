export default function TaskTracker({ title, subtitle, summary, children }) {
  return (
    <section className="tracker-card">
      <header className="tracker-header">
        <div>
          <h1>{title}</h1>
          {subtitle ? <p className="tracker-subtitle">{subtitle}</p> : null}
        </div>
        {summary ? <span className="tracker-summary" aria-live="polite">{summary}</span> : null}
      </header>
      <div className="tracker-body">{children}</div>
    </section>
  );
}
