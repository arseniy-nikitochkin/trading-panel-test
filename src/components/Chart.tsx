import { useEffect, useRef } from 'react'
import { createChart } from 'lightweight-charts';
import { candlestickData, volumeData } from '@/data/candlesticks';
import { getCSSVar } from '@/utils/style';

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
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<ReturnType<typeof createChart> | null>(null);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const chartOptions = {
      layout: {
        background: { type: 'solid' as const, color: getCSSVar('--bg-primary') },
        textColor: getCSSVar('--text-secondary'),
      },
      grid: {
        vertLines: { color: getCSSVar('--border') },
        horzLines: { color: getCSSVar('--border') },
      },
      rightPriceScale: {
        borderColor: getCSSVar('--border'),
      },
      timeScale: {
        borderColor: getCSSVar('--border'),
      },
    };

    const chart = createChart(containerRef.current, chartOptions);
    
    // Configure right price scale for candlesticks with bottom margin
    chart.priceScale('right').applyOptions({
      scaleMargins: {
        top: 0.1,
        bottom: 0.3, // Leave space at bottom for volume
      },
    });
    
    // Add candlestick series
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: getCSSVar('--green'),
      downColor: getCSSVar('--red'),
      borderVisible: false,
      wickUpColor: getCSSVar('--green'),
      wickDownColor: getCSSVar('--red'),
      priceScaleId: 'right',
    });
    candlestickSeries.setData(candlestickData);

    // Add volume histogram series at the bottom
    const volumeSeries = chart.addHistogramSeries({
      priceFormat: {
        type: 'volume',
      },
      priceScaleId: 'left',
    });
    
    // Configure left price scale for volume to position it at bottom
    chart.priceScale('left').applyOptions({
      scaleMargins: {
        top: 0.7,
        bottom: 0,
      },
    });

    const volumeDataWithColors = volumeData.map((item, index) => {
      const candle = candlestickData[index];
      const isUp = candle.close >= candle.open;
      const greenColor = getCSSVar('--green') + '80'; // Add opacity
      const redColor = getCSSVar('--red') + '80'; // Add opacity
      
      return {
        time: item.time,
        value: item.value,
        color: isUp ? greenColor : redColor,
      };
    });

    volumeSeries.setData(volumeDataWithColors);
    chart.timeScale().fitContent();

    chartRef.current = chart;

    const resizeObserver = new ResizeObserver(entries => {
      if (entries.length === 0 || entries[0].target !== containerRef.current) {
        return;
      }

      const newRect = entries[0].contentRect;
      chart.applyOptions({ height: newRect.height - 10, width: newRect.width - 10 });
      chart.timeScale().fitContent();
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver.disconnect();

      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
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
