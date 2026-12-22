import { Star1 } from 'iconsax-reactjs';

export function Stars({ value, size = 16 }) {
  return (
    <span className="stars" role="img" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => <Star1 key={n} size={size} className={n <= Math.round(value) ? 'on' : ''} />)}
    </span>
  );
}

export function StarInput({ value, onChange, legend }) {
  return (
    <fieldset className="star-input">
      <legend>{legend}</legend>
      {[1, 2, 3, 4, 5].map((n) => (
        <label key={n}>
          <input type="radio" name="rating" checked={value === n} onChange={() => onChange(n)} aria-label={`${n} out of 5`} />
          <Star1 size={28} className={n <= value ? 'on' : ''} />
        </label>
      ))}
    </fieldset>
  );
}
