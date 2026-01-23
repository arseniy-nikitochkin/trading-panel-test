interface PriceInputProps {
  value: string
  label?: string
  suffix?: string
  placeholder?: string
  onChange: (value: string) => void
}

export function PriceInput({ value, onChange, label, suffix, placeholder }: PriceInputProps) {
  return (
    <div className="input-wrapper">
      <div>
        <label className="input-label">{label}</label>
        <input
          className="input-field"
          type="text" value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
        />
      </div>
      <span className="input-suffix">{suffix}</span>
    </div>
  )
}
