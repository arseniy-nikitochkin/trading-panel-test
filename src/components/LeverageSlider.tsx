interface LeverageSliderProps {
  value: number | null
  onChange: (leverage: number) => void
}

/**
 * Slider component for selecting leverage from 0x to 20x
 * 
 * Displays current value and allows smooth selection via range input
 */
export function LeverageSlider({ value, onChange }: LeverageSliderProps) {
  const currentValue = value ?? 0

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseInt(e.target.value, 10)
    onChange(newValue)
  }

  return (
    <div className="percent-slider">
      <label htmlFor="leverage-slider">Плечо</label>
      <div className="percent-slider-label">
        <span>{currentValue}x</span>
      </div>
      <input
        type="range"
        min="1"
        max="20"
        value={currentValue}
        onChange={handleChange}
        className="percent-slider-input"
      />
    </div>
  )
}
