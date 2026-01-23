import classNames from 'classnames';

export type OrderType = 'limit' | 'market'

interface OrderTypeSelectorProps {
  value: OrderType
  onChange: (type: OrderType) => void
}

/**
 * TODO: Реализовать компонент
 * 
 * Две кнопки: "Лимитный" и "Рыночный"
 * Активная кнопка выделена
 * 
 * CSS классы готовы: .order-types, .order-type, .order-type.active
 */
export function OrderTypeSelector({ value, onChange }: OrderTypeSelectorProps) {
  return (
    <div className="order-types">
      <button
        className={classNames('order-type', value === 'limit' && 'active')}
        onClick={() => onChange('limit')}
      >
        Лимитный
      </button>

      <button
        className={classNames('order-type', value === 'market' && 'active')}
        onClick={() => onChange('market')}
      >
        Рыночный
      </button>
    </div>
  )
}
