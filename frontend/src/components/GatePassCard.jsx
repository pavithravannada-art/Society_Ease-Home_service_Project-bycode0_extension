export default function GatePassCard({ code, bookingCode, date, timeSlot }) {
  return (
    <section className="gate-pass-card">
      <div>
        <span className="eyebrow">DIGITAL GATE PASS</span>
        <h3>{code || 'Pending approval'}</h3>
        <p>{bookingCode} · {date} · {timeSlot}</p>
      </div>
      <span className="pass-mark" aria-hidden="true">✓</span>
    </section>
  );
}
