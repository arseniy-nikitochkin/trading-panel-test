interface PriceInputProps {
  value: string
  label?: string
  suffix?: string
  placeholder?: string
  onChange: (value: string) => void
}

/**
 * TODO: Реализовать компонент
 * 
 * Инпут с лейблом и суффиксом (например "USDC")
 * Только числовые значения
 * 
 * CSS классы готовы: .input-field, .input-wrapper, .input-suffix
 */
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
