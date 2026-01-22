import classNames from 'classnames'
import type { Side } from '@/types'

interface SubmitButtonProps {
  side: Side
  disabled?: boolean
  loading?: boolean
  onClick: () => void
}

/**
 * TODO: Реализовать компонент
 * 
 * Кнопка "Купить BTC" (зелёная) или "Продать BTC" (красная)
 * Показывает спиннер при loading
 * Блокируется при disabled или loading
 * 
 * CSS классы готовы: .submit-btn, .submit-btn.buy, .submit-btn.sell, .spinner
 */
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
