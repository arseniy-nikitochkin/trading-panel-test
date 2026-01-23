import { useState, useEffect, useCallback, useRef } from 'react'
import type { CalculatedValues, Side } from '@/types'
import { calculatePosition, validatePosition } from '@/utils/calculations'
import { candlestickData } from '@/data/candlesticks';

import { SideTabs } from './SideTabs'
import { OrderType, OrderTypeSelector } from './OrderTypeSelector'
import { PriceInput } from './PriceInput'
import { SizeInput } from './SizeInput'
import { PercentSlider } from './PercentSlider'
import { SubmitButton } from './SubmitButton'
import { LeverageSlider } from './LeverageSlider';
import { useHandleSubmit } from '@/hooks/useHandleSubmit';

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
  const [leverage, setLeverage] = useState<number>(1);
  const [isPristine, setIsPristine] = useState<boolean>(true);
  const pristineTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const { handleSubmit, loading } = useHandleSubmit({ side, size, entryPrice, leverage });

  const handleChangeOrderType = useCallback((type: OrderType) => {
    setOrderType(type);
    setEntryPrice(currentPrice);
  }, [orderType]);

  const handleChangePercent = useCallback((percent: number) => {
    const newSize = (availableBalance * percent / 100 / Number(entryPrice)) * leverage;
    setPercent(percent);
    
    // Debounce isPristine to avoid flashing validation errors while sliding
    if (pristineTimeoutRef.current) {
      clearTimeout(pristineTimeoutRef.current);
    }
    pristineTimeoutRef.current = setTimeout(() => {
      setIsPristine(false);
    }, 200);
    
    if (isNaN(Number(newSize)) || Number(newSize) <= 0 || newSize === Infinity) {
      setSize('0');
      return;
    }
    
    setSize(newSize.toString());
  }, [availableBalance, entryPrice, leverage]);

  const handleChangeSize = useCallback((size: string) => {
    setSize(size);
    setIsPristine(false);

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
  }, [side, entryPrice, orderType, size, leverage, percent]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (pristineTimeoutRef.current) {
        clearTimeout(pristineTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="trading-panel">
      <div className="panel-header">
        <h2>Трейдинг</h2>
      </div>

      <SideTabs
        value={side}
        onChange={setSide}
      />

      <OrderTypeSelector
        value={orderType}
        onChange={handleChangeOrderType}
      />

      <div className="balance-row">
        <span>Доступно</span>
        <span className="balance-suffix">{availableBalance.toLocaleString()} USDC</span>
      </div>

      {orderType === 'limit' && (
        <PriceInput
          value={entryPrice}
          onChange={setEntryPrice}
          label="Цена"
          suffix="USDC"
          placeholder="Введите цену"
        />
      )}

      <SizeInput
        value={size}
        onChange={handleChangeSize}
        label="Количество"
        suffix="BTC"
        placeholder="Введите количество" />

      <PercentSlider value={percent} onChange={handleChangePercent} />

      <LeverageSlider value={leverage} onChange={handleChangeLeverage} />

      <div className="summary">
        <div className="summary-row">
          <span>Стоимость ордера</span>
          <span>{calculatedValues?.requiredMargin.toLocaleString()} USDC</span>
        </div>
      </div>

      <SubmitButton
        side={side}
        disabled={validationErrors.length > 0}
        loading={loading}
        onClick={handleSubmit}
      />

      {/* Validation Errors */}
      {validationErrors.length > 0 && !isPristine && (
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
