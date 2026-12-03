export default function DecisionBrief({ brief }) {
  if (!brief) return null;

  return (
    <section className="v3-card decision-brief-card">
      <div className="v3-card-title">
        <h3>Why this score</h3>
      </div>

      <div className="decision-body">
        <p className="decision-summary">{brief.summary}</p>

        <dl className="decision-rows">
          {brief.rows.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>{row.text}</dd>
            </div>
          ))}
        </dl>

        <p className="decision-caveat">{brief.caveat}</p>
      </div>
    </section>
  );
}
