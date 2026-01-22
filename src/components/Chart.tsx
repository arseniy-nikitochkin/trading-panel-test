import { useEffect, useRef } from 'react'
import { createChart } from 'lightweight-charts';
import { candlestickData } from '@/data/candlesticks';

// ...

// Data is ready to use
// import { candlestickData, volumeData } from '@/data/candlesticks'

interface ChartProps {
  symbol?: string
}

/**
 * TODO: Реализовать компонент графика
 * 
 * Библиотека: lightweight-charts (уже установлена)
 * Документация: https://tradingview.github.io/lightweight-charts/
 * 
 * Требования:
 * 1. Создать chart с помощью createChart()
 * 2. Добавить candlestick series
 * 3. Загрузить данные из @/data/candlesticks
 * 4. Настроить тёмную тему (цвета в CSS переменных)
 * 5. Сделать chart responsive (resize при изменении окна)
 * 6. Cleanup при unmount
 * 
 * Пример базовой инициализации:
 * ```
 * import { createChart } from 'lightweight-charts'
 * 
 * const chart = createChart(container, { width, height })
 * const candlestickSeries = chart.addCandlestickSeries()
 * candlestickSeries.setData(data)
 * ```
 */
export function Chart({ symbol = 'BTC/USDC' }: ChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<ReturnType<typeof createChart> | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    
    const chartOptions = {
      layout: {
        background: { type: 'solid', color: '#0b0e11' },
        textColor: '#888',
      },
      grid: {
        vertLines: { color: '#2b3139' },
        horzLines: { color: '#2b3139' },
      },
      rightPriceScale: {
        borderColor: '#2b3139',
      },
      timeScale: {
        borderColor: '#2b3139',
      },
      autoSize: true,
    };
    
    const chart = createChart(containerRef.current, chartOptions);
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });
    candlestickSeries.setData(candlestickData);
    chart.timeScale().fitContent();
    
    chartRef.current = chart;
  
    return () => {
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    }
  }, [])


  return (
    <div className="chart-container">
      <div className="chart-header">
        <span className="chart-symbol">{symbol}</span>
      </div>
      <div className="chart-placeholder" ref={containerRef}>
      </div>
    </div>
  )
}
