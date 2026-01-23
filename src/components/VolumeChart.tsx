import { useEffect, useRef } from 'react'
import { createChart } from 'lightweight-charts'
import { volumeData, candlestickData } from '@/data/candlesticks'
import { getCSSVar } from '@/utils/style'

interface VolumeChartProps {
  height?: number
}

/**
 * Volume chart component displaying trading volume as histogram bars
 */
export function VolumeChart({ height = 150 }: VolumeChartProps) {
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
        visible: false,
      },
      timeScale: {
        borderColor: getCSSVar('--border'),
      },
      height,
    };

    const chart = createChart(containerRef.current, chartOptions);

    // Add volume histogram series
    const volumeSeries = chart.addHistogramSeries({
      priceFormat: {
        type: 'volume',
      },
      priceScaleId: '',
      scaleMargins: {
        top: 0.2,
        bottom: 0,
      },
    });

    // Map volume data with CSS variable colors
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

    // Handle resize
    const resizeObserver = new ResizeObserver((entries) => {
      if (entries.length === 0 || entries[0].target !== containerRef.current) {
        return;
      }

      const newRect = entries[0].contentRect;
      if (chartRef.current && newRect.width > 0) {
        chartRef.current.applyOptions({ width: newRect.width, height });
        chart.timeScale().fitContent();
      }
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
  }, [height])

  return <div ref={containerRef} style={{ width: 'calc(100% - 80px)', height: `${height}px` }} />
}
