export default function SlotPicker({ slots = [], value, onChange }) {
  return (
    <div className="slot-grid" role="radiogroup" aria-label="Choose a time slot">
      {slots.map((slot) => (
        <button
          className={`slot-option ${value === slot.timeSlot ? 'selected' : ''}`}
          type="button"
          role="radio"
          aria-checked={value === slot.timeSlot}
          disabled={slot.available === 0}
          key={slot.timeSlot}
          onClick={() => onChange(slot.timeSlot)}
        >
          <strong>{slot.timeSlot}</strong>
          <span className={`slot-status ${slot.status.toLowerCase()}`}>{slot.status}</span>
          <small>{slot.available} available</small>
        </button>
      ))}
    </div>
  );
}
