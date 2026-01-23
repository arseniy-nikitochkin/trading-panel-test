import { Toaster } from 'sonner';
import { Chart } from './components/Chart';
import { TradingPanel } from './components/TradingPanel';
import { VolumeChart } from './components';

function App() {
  return (
    <div className="app">
      <div className="main-content">
        <Chart symbol="BTC/USDC" />
        <VolumeChart />
      </div>
      <aside className="sidebar">
        <TradingPanel />
      </aside>
      <Toaster position="bottom-right" />
    </div>
  )
}

export default App;
