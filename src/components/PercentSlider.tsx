interface PercentSliderProps {
  value: number | null
  onChange: (percent: number) => void
}

/**
 * Slider component for selecting percentage from 0% to 100%
 * 
 * Displays current value and allows smooth selection via range input
 */
export function PercentSlider({ value, onChange }: PercentSliderProps) {
  const currentValue = value ?? 0

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseInt(e.target.value, 10)
    onChange(newValue)
  }

  return (
    <div className="percent-slider">
      <div className="percent-slider-label">
        <span>{currentValue}%</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={currentValue}
        onChange={handleChange}
        className="percent-slider-input"
      />
    </div>
  )
}
