import {useEffect,useRef,useState} from 'react';
import SpeedTestEngine from '@cloudflare/speedtest';
import {Gauge,ArrowDown,ArrowUp,Activity} from 'lucide-react';

const measurements=[{type:'latency',numPackets:8},...['download','upload'].flatMap(type=>[1e5,1e6,1e7,2.5e7].map(bytes=>({type,bytes,count:2})))];
const value=(number,scale=1)=>Number.isFinite(number)?(number/scale).toFixed(1):'—';
const phases = {
 latency: 'Checking latency and jitter',
 download: 'Testing download speed',
 upload: 'Testing upload speed',
};
const metricGuide = [
 ['Download','How fast data reaches your device.'],
 ['Upload','How fast your device sends data.'],
 ['Latency','How long a request takes to make a round trip.'],
 ['Jitter','How much that round-trip time varies.'],
];

export default function SpeedTest(){
 const [openMetric,setOpenMetric]=useState(null);
 const [phase,setPhase]=useState('latency');
 const engine=useRef(null),timer=useRef(null);
 const [status,setStatus]=useState('Ready'),[running,setRunning]=useState(false),[results,setResults]=useState({}),[error,setError]=useState('');
 function dispose(){clearTimeout(timer.current);const test=engine.current;engine.current=null;if(test){test.onFinish=()=>{};test.onResultsChange=()=>{};test.onError=()=>{};test.pause();}}
 useEffect(()=>()=>dispose(),[]);
 function read(test){const r=test.results;return {down:r.getDownloadBandwidth(),up:r.getUploadBandwidth(),latency:r.getUnloadedLatency(),jitter:r.getUnloadedJitter()};}
 function stop(){dispose();setRunning(false);setStatus('Test stopped');}
 function start(){
  dispose();setResults({});setError('');setPhase('latency');setRunning(true);
  try{
   const test=new SpeedTestEngine({autoStart:false,measurements,abortRequestDuration:10000,abortTestDuration:60000,measureDownloadLoadedLatency:false,measureUploadLoadedLatency:false});engine.current=test;
   test.onResultsChange=({type})=>{if(engine.current!==test)return;setResults(read(test));if (Object.hasOwn(phases,type)) setPhase(type);};
   test.onError=()=>{if(engine.current!==test)return;setResults(read(test));dispose();setRunning(false);setStatus('Test interrupted');setError('The test service could not complete a measurement. Check your connection or browser blocking settings, then retry.');};
   test.onFinish=()=>{if(engine.current!==test)return;const final=read(test);setResults(final);setStatus(Number.isFinite(final.down)&&Number.isFinite(final.up)?'Finished':'Finished / incomplete results');clearTimeout(timer.current);setRunning(false);};
   timer.current=setTimeout(()=>{if(engine.current===test){setResults(read(test));dispose();setRunning(false);setStatus('Time limit reached');}},65000);
   test.play();
  }catch{dispose();setRunning(false);setStatus('Unable to start');setError('Speed testing is unavailable in this browser.');}
 }
 return <section className="home-controls speed-test" data-running={running} data-phase={running ? phase : undefined} data-finished={!running && status==='Finished'} aria-labelledby="speed-test-title">
  <header className="brand-bar">
    <strong>WZXU</strong>
    <nav className="site-links" aria-label="WZXU website">
      <a href="/main/">Home</a>
      <a href="/">Link Hub</a>
    </nav>
  </header>
  <div className="home-intro"><h1 id="speed-test-title">Speed Test</h1><p>Measures your connection to Cloudflare.</p></div>
  <div className="speed-actions">
    <div className="meter">
      <i className="ring-sweep" aria-hidden="true" />
      <div className="meter-face">
        {running && <div className="live-readings" aria-label="Live transfer speeds">
          {[[ArrowDown,'Download',results.down],[ArrowUp,'Upload',results.up]].map(([Icon,label,rate]) => (
            <div key={label} data-live-active={phase===label.toLowerCase()}>
              <span><Icon size={14} aria-hidden="true" />{label}</span>
              <div><strong>{rate>0 ? value(rate,1e6) : '—'}</strong><small>Mbps</small></div>
            </div>
          ))}
        </div>}
        <button className="home-check" onClick={running?stop:start}>
          {running ? 'Stop test' : status==='Finished' ? 'Test again' : 'Start speed test'}
        </button>
      </div>
    </div>
    <p className="test-phase" role="status">{running ? phases[phase] : status==='Ready' ? '' : status==='Finished' ? 'Test complete' : status}</p>
    <p className="data-note">Uses up to about 145 MB of test data.</p>
    {error && <p role="alert">{error}</p>}
  </div>
  <div className="speed-results" aria-label="Speed test results">
    {[[ArrowDown,results.down,1e6,'Mbps'],[ArrowUp,results.up,1e6,'Mbps'],[Activity,results.latency,1,'ms'],[Activity,results.jitter,1,'ms']].map(([Icon,n,scale,unit],index) => {
      const [label,description] = metricGuide[index];
      const id = 'metric-tip-'+label.toLowerCase();
      const hasResult = !running && status==='Finished' && Number.isFinite(n);
      return (
        <article className="home-card" key={label} data-tip-open={openMetric===label} data-throughput={index<2}
          onMouseLeave={() => setOpenMetric(current => current===label ? null : current)}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setOpenMetric(current => current===label ? null : current);
          }}>
          <button type="button" className="metric-label" aria-describedby={id}
            onClick={() => setOpenMetric(openMetric===label ? null : label)}
            onKeyDown={event => {
              if (event.key==='Escape') {
                setOpenMetric(null);
                event.currentTarget.blur();
              }
            }}>
            <Icon size={23} aria-hidden="true" />{label}
          </button>
          <div className="metric-reading"><strong>{hasResult ? value(n,scale) : '—'}</strong>{hasResult && <span>{unit}</span>}</div>
          <span className="metric-tip" id={id} role="tooltip">{description}</span>
        </article>
      );
    })}
  </div>
  <details className="about-test">
    <summary>About this test</summary>
    <p>This test measures your browser’s connection to Cloudflare. It runs for up to about 65 seconds. You can stop it any time.</p>
    <p>Cloudflare receives your IP address and test traffic and records completed measurements. <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noreferrer">Cloudflare privacy policy</a></p>
    <p>Latency is measured over HTTP. This test doesn’t measure packet loss.</p>
  </details>
 </section>;
}
