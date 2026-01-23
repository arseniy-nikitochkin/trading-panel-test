interface SizeInputProps {
  value: string
  label?: string
  suffix?: string
  placeholder?: string
  onChange: (value: string) => void
}

export function SizeInput({ value, onChange, label, suffix, placeholder }: SizeInputProps) {
  return (
    <div className="input-wrapper">
      <div>
        <label className="input-label">{label}</label>
        <input
          className="input-field"
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder} />
      </div>
      <span className="input-suffix">{suffix}</span>
    </div>
  )
}
