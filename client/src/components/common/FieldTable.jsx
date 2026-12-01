export default function FieldTable({ title, description, rows, action }) {
  return (
    <section className="record-section">
      <div className="record-section-heading">
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {action}
      </div>
      <table className="field-table">
        <caption className="sr-only">{title}</caption>
        <thead>
          <tr>
            <th scope="col">Field</th>
            <th scope="col">Details</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>
                {value == null || value === "" ? (
                  <span className="field-empty">Not provided</span>
                ) : (
                  value
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
