import classNames from 'classnames'
import type { Side } from '@/types'

interface SubmitButtonProps {
  side: Side
  disabled?: boolean
  loading?: boolean
  onClick: () => void
}

export function SubmitButton({ side, disabled, loading, onClick }: SubmitButtonProps) {
  const buttonText = side === 'long' ? 'Купить BTC' : 'Продать BTC'
  const isDisabled = disabled || loading

  return (
    <button 
      className={classNames('submit-btn', {
        'buy': side === 'long',
        'sell': side === 'short',
      })}
      disabled={isDisabled}
      onClick={onClick}
    >
      {loading && <span className="spinner" />}
      {buttonText}
    </button>
  )
}
