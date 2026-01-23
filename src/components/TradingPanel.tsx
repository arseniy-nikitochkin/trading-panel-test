import { useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'
import type { CalculatedValues, Side } from '@/types'
import { calculatePosition, validatePosition } from '@/utils/calculations'
import { candlestickData } from '@/data/candlesticks';

// TODO: Import your components
import { SideTabs } from './SideTabs'
import { OrderType, OrderTypeSelector } from './OrderTypeSelector'
import { PriceInput } from './PriceInput'
import { SizeInput } from './SizeInput'
import { PercentSlider } from './PercentSlider'
import { SubmitButton } from './SubmitButton'
import { createOrder, getOrderStatus } from '@/api/mock';
import { LeverageSlider } from './LeverageSlider';

// Available balance (mock data)
const availableBalance = 10000 // USDC
const currentPrice = candlestickData[candlestickData.length - 1].close.toString();

export function TradingPanel() {
  const [side, setSide] = useState<Side>('long')
  const [entryPrice, setEntryPrice] = useState<string>(currentPrice);
  const [orderType, setOrderType] = useState<OrderType>('limit');
  const [size, setSize] = useState<string>('0');
  const [percent, setPercent] = useState<number>(0);
  const [calculatedValues, setCalculatedValues] = useState<CalculatedValues | null>(null);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [leverage, setLeverage] = useState<number>(1);

  const handleChangeOrderType = useCallback((type: OrderType) => {
    setOrderType(type);
    setEntryPrice(currentPrice);
  }, [orderType]);

  const handleSubmit = useCallback(async () => {
    setLoading(true);
    try {
      const result = await createOrder({
        side,
        entryPrice: Number(entryPrice),
        size: Number(size),
        leverage,
      });

      const toastId = toast.loading(`Order ${result.orderId} - Checking status...`, {
        description: 'Status: Pending'
      });

      // Poll order status
      const pollStatus = async () => {
        try {
          const status = await getOrderStatus(result.orderId);

          const statusMessages: Record<string, string> = {
            pending: 'Status: Pending',
            accepted: 'Status: Accepted',
            rejected: `Status: Rejected${status.reason ? ` - ${status.reason}` : ''}`,
            filled: `Status: Filled${status.filledSize ? ` - Size: ${status.filledSize}` : ''}`
          };

          const isFinal = status.status === 'filled' || status.status === 'rejected';

          if (status.status === 'rejected') {
            toast.error(`Order ${result.orderId}`, {
              id: toastId,
              description: statusMessages[status.status]
            });
          } else if (status.status === 'filled') {
            toast.success(`Order ${result.orderId}`, {
              id: toastId,
              description: statusMessages[status.status]
            });
          } else {
            toast.loading(`Order ${result.orderId}`, {
              id: toastId,
              description: statusMessages[status.status]
            });
          }

          // Continue polling if not final
          if (!isFinal) {
            setTimeout(pollStatus, 1000);
          }
        } catch (error) {
          toast.error(`Order ${result.orderId}`, {
            id: toastId,
            description: error instanceof Error ? error.message : 'Failed to get order status'
          });
        }
      };

      // Start polling after a short delay
      setTimeout(pollStatus, 500);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create order');
    } finally {
      setLoading(false);
    }
  }, [side, entryPrice, size, leverage]);

  const handleChangePercent = useCallback((percent: number) => {
    const newSize = (availableBalance * percent / 100 / Number(entryPrice)) * leverage;
    setPercent(percent);

    if (isNaN(Number(newSize)) || Number(newSize) <= 0 || newSize === Infinity) {
      setSize('0');
      return;
    }

    setSize(newSize.toString());
  }, [availableBalance, entryPrice, leverage]);

  const handleChangeSize = useCallback((size: string) => {
    setSize(size);

    const calculatedPercent = Math.round(Number(size) * Number(entryPrice) / leverage / availableBalance * 100);
    setPercent(Math.max(0, Math.min(100, calculatedPercent)));
  }, [availableBalance, entryPrice, leverage]);

  const handleChangeLeverage = useCallback((leverage: number) => {
    setLeverage(leverage);

    const newSize = (availableBalance * percent / 100 / Number(entryPrice)) * leverage;
    setSize(newSize.toString());
  }, [availableBalance, entryPrice, percent]);

  useEffect(() => {
    const input = {
      side,
      entryPrice: Number(entryPrice),
      size: Number(size),
      leverage,
    }

    const calculated = calculatePosition(input);

    const validation = validatePosition(input, calculated, availableBalance);
    if (validation.isValid) {
      setCalculatedValues(calculated);
      setValidationErrors([]);
    } else {
      if (!isNaN(Number(calculated.requiredMargin))) {
        setCalculatedValues(calculated);
      }

      setValidationErrors(validation.errors);
    }
  }, [side, entryPrice, orderType, size, leverage, percent])

  return (
    <div className="trading-panel">
      <div className="panel-header">
        <h2>Трейдинг</h2>
      </div>

      {/* 
        КОМПОНЕНТ 1: SideTabs
        Props: value: Side, onChange: (side: Side) => void
        Табы "Buy" (long) / "Sell" (short)
      */}
      <SideTabs
        value={side}
        onChange={setSide}
      />

      {/* 
        КОМПОНЕНТ 2: OrderTypeSelector
        Props: value: 'limit' | 'market', onChange: (type) => void
        Табы "Лимитный" / "Рыночный"
      */}
      <OrderTypeSelector
        value={orderType}
        onChange={handleChangeOrderType}
      />

      <div className="balance-row">
        <span>Доступно</span>
        <span className="balance-suffix">{availableBalance.toLocaleString()} USDC</span>
      </div>

      {/* 
        КОМПОНЕНТ 3: PriceInput
        Props: value: string, onChange: (value: string) => void, label: string
        Инпут для цены с лейблом
      */}
      {orderType === 'limit' && (
        <PriceInput
          value={entryPrice}
          onChange={setEntryPrice}
          label="Цена"
          suffix="USDC"
          placeholder="Введите цену"
        />
      )}

      {/* 
        КОМПОНЕНТ 4: SizeInput
        Props: value: string, onChange: (value: string) => void, currency: string
        Инпут для количества
      */}
      <SizeInput
        value={size}
        onChange={handleChangeSize}
        label="Количество"
        suffix="BTC"
        placeholder="Введите количество" />

      {/* 
        КОМПОНЕНТ 5: PercentSlider
        Props: value: number, onChange: (percent: number) => void
        Кнопки/слайдер 25% / 50% / 75% / 100%
      */}
      <PercentSlider value={percent} onChange={handleChangePercent} />

      <LeverageSlider value={leverage} onChange={handleChangeLeverage} />

      {/* Calculated values - will be shown after implementation */}
      <div className="summary">
        <div className="summary-row">
          <span>Стоимость ордера</span>
          <span>{calculatedValues?.requiredMargin.toLocaleString()} USDC</span>
        </div>
      </div>

      {/* 
        КОМПОНЕНТ 6: SubmitButton
        Props: side: Side, disabled: boolean, loading: boolean, onClick: () => void
        Кнопка "Купить BTC" / "Продать BTC"
      */}
      <SubmitButton
        side={side}
        disabled={validationErrors.length > 0}
        loading={loading}
        onClick={handleSubmit}
      />

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="validation-errors">
          {validationErrors.map((error, index) => (
            <div key={index} className="validation-error-item">
              {error}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
