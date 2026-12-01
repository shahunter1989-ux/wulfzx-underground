import {useEffect,useRef,useState} from 'react';
import SpeedTestEngine from '@cloudflare/speedtest';
import {Gauge,ArrowDown,ArrowUp,Activity} from 'lucide-react';

const measurements=[{type:'latency',numPackets:8},...['download','upload'].flatMap(type=>[1e5,1e6,1e7,2.5e7].map(bytes=>({type,bytes,count:2})))];
const value=(number,scale=1)=>Number.isFinite(number)?(number/scale).toFixed(1):'—';
export default function SpeedTest(){
 const engine=useRef(null),timer=useRef(null);
 const [status,setStatus]=useState('Ready'),[running,setRunning]=useState(false),[results,setResults]=useState({}),[error,setError]=useState('');
 function dispose(){clearTimeout(timer.current);const test=engine.current;engine.current=null;if(test){test.onFinish=()=>{};test.onResultsChange=()=>{};test.onError=()=>{};test.pause();}}
 useEffect(()=>()=>dispose(),[]);
 function read(test){const r=test.results;return {down:r.getDownloadBandwidth(),up:r.getUploadBandwidth(),latency:r.getUnloadedLatency(),jitter:r.getUnloadedJitter()};}
 function stop(){dispose();setRunning(false);setStatus('Stopped / partial results');}
 function start(){
  dispose();setResults({});setError('');setStatus('Starting');setRunning(true);
  try{
   const test=new SpeedTestEngine({autoStart:false,measurements,abortRequestDuration:10000,abortTestDuration:60000,measureDownloadLoadedLatency:false,measureUploadLoadedLatency:false});engine.current=test;
   test.onResultsChange=({type})=>{if(engine.current!==test)return;setResults(read(test));setStatus(`Measuring ${type}`);};
   test.onError=()=>{if(engine.current!==test)return;setResults(read(test));dispose();setRunning(false);setStatus('Test interrupted');setError('The test service could not complete a measurement. Check your connection or browser blocking settings, then retry. Partial results are not a complete speed test.');};
   test.onFinish=()=>{if(engine.current!==test)return;const final=read(test);setResults(final);setStatus(Number.isFinite(final.down)&&Number.isFinite(final.up)?'Finished':'Finished / incomplete results');clearTimeout(timer.current);setRunning(false);};
   timer.current=setTimeout(()=>{if(engine.current===test){setResults(read(test));dispose();setRunning(false);setStatus('Time limit reached / partial results');}},65000);
   test.play();
  }catch{dispose();setRunning(false);setStatus('Unable to start');setError('Speed testing is unavailable in this browser.');}
 }
 return <section className="home-controls speed-test" aria-label="Internet speed test"><div className="home-intro"><span className="home-eyebrow">WZXU / CONNECTION</span><h1><Gauge/>Internet speed test</h1><p>Measure this browser’s connection to Cloudflare. Your other devices may get different results.</p></div>
  <div className="speed-results">{[[ArrowDown,'Download',results.down,1e6,'Mbps'],[ArrowUp,'Upload',results.up,1e6,'Mbps'],[Activity,'Latency',results.latency,1,'ms'],[Activity,'Jitter',results.jitter,1,'ms']].map(([Icon,label,n,scale,unit])=><article className="home-card" key={label}><Icon size={23}/><h2>{label}</h2><strong>{value(n,scale)}</strong><span> {unit}</span></article>)}</div>
  <article className="home-card speed-actions"><p role="status">{status}</p>{error&&<p role="alert">{error}</p>}<button className="home-check" onClick={running?stop:start}>{running?'Stop test':'Start speed test'}</button><p>Runs only when you press Start. Exchanges up to about 145 MB of test payload, plus network overhead, and stops within about 65 seconds. Leaving this tab stops the test.</p><p>Cloudflare receives your public IP and test traffic; its engine reports completed measurements to Cloudflare. <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noreferrer">Cloudflare privacy policy</a></p><small>This is a bounded browser test, not a guarantee of your plan’s maximum speed. Latency is measured over HTTP. No packet-loss measurement is performed.</small></article>
 </section>;
}
