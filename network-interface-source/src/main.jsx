import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Network } from 'lucide-react'
import SpeedTest from './SpeedTest'
import './styles.css'
import './visitor.css'

const types = { wifi: 'Wi-Fi', ethernet: 'Ethernet', cellular: 'Cellular', bluetooth: 'Bluetooth', mixed: 'Mixed' }

function readConnection() {
  const info = navigator.connection
  const online = navigator.onLine
  return [
    ['Browser status', online ? 'Online' : 'Offline'],
    ['Connection type', types[info?.type] || 'Unavailable'],
    ['Estimated download', online && Number.isFinite(info?.downlink) ? info.downlink + ' Mbps' : 'Unavailable'],
    ['Estimated latency', online && Number.isFinite(info?.rtt) ? info.rtt + ' ms' : 'Unavailable'],
  ]
}

function App() {
  const [speedView, setSpeedView] = useState(false)
  const [details, setDetails] = useState(readConnection)

  useEffect(() => {
    const refresh = () => setDetails(readConnection())
    const connection = navigator.connection
    connection?.addEventListener('change', refresh)
    window.addEventListener('online', refresh)
    window.addEventListener('offline', refresh)
    return () => {
      connection?.removeEventListener('change', refresh)
      window.removeEventListener('online', refresh)
      window.removeEventListener('offline', refresh)
    }
  }, [])

  return (
    <div className="app theme-matrix visitor-network">
      <header>
        <a className="brand" href="/" aria-label="WZXU Link Hub"><Network size={28} /><strong>WZXU</strong><span>/ NETWORK</span></a>
        <nav aria-label="Network views">
          <button aria-pressed={!speedView} onClick={() => setSpeedView(false)}>My connection</button>
          <button aria-pressed={speedView} onClick={() => setSpeedView(true)}>Speed test</button>
        </nav>
      </header>
      <main>
        {speedView ? <SpeedTest /> : (
          <section className="home-controls">
            <div className="home-intro">
              <h1><Network /> Your connection</h1>
              <p>See the connection details your browser shares for this device.</p>
            </div>
            <dl className="visitor-metrics" aria-live="polite">
              {details.map(([label, value]) => (
                <div className="home-card" key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            <section className="home-card">
              <h2>Devices on your network</h2>
              <p>To see the devices connected to your router, open your router’s app or admin page and look for Connected Devices.</p>
            </section>
          </section>
        )}
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
