import React, { useEffect, useRef, useState } from 'react';
import { ImageAnalysisData, ImageClassification } from '../../types';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { useTheme } from '../../context/ThemeContext';

export function VisionClassifier({data,onResult}:{data:ImageAnalysisData;onResult:(r:ImageClassification)=>void}) {
  const {themeTokens}=useTheme();
  const [busy,setBusy]=useState(false),[status,setStatus]=useState('Ready. No image is uploaded to an inference service.');
  const worker=useRef<Worker|null>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  function stop(){worker.current?.terminate();worker.current=null;if(timer.current)clearTimeout(timer.current);timer.current=null;}
  useEffect(()=>()=>stop(),[]);
  async function run(){
    if(busy)return;
    stop();setBusy(true);setStatus('Preparing image…');
    try{
      const img=new Image();img.src=data.dataUrl;await img.decode();
      const scale=Math.min(1,512/Math.max(img.naturalWidth,img.naturalHeight));
      const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
      const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
      const w=new Worker('/vision-worker.mjs',{type:'module'});worker.current=w;
      const fail=(message:string)=>{if(worker.current!==w)return;stop();setBusy(false);setStatus('Classification unavailable: '+message);};
      timer.current=setTimeout(()=>fail('model timed out; try again or use Core Metrics.'),180000);
      w.onmessage=({data:msg})=>{
        if(worker.current!==w)return;
        if(msg.type==='progress')setStatus(msg.text);
        if(msg.type==='error')fail(msg.text);
        if(msg.type==='done'){onResult(msg.result);stop();setBusy(false);setStatus('Classification complete. Predictions are not verified facts.');}
      };
      w.onerror=()=>fail('worker failed to load');
      w.postMessage({image:canvas.toDataURL('image/jpeg',0.9)});
    }catch(e){stop();setBusy(false);setStatus('Classification unavailable: '+(e instanceof Error?e.message:'invalid image'));}
  }
  return <GlassCard padding="lg" className="space-y-4">
    <div><h3 className={`text-lg font-bold ${themeTokens.textPrimary}`}>On-device image classification</h3>
    <p className={`text-xs ${themeTokens.textSecondary}`}>Quantized Vision Transformer · ImageNet categories · First use downloads model weights. No API key required. Class probabilities are not object detections or validated accuracy estimates.</p></div>
    <div className="flex flex-wrap gap-2"><Button variant="primary" onClick={run} disabled={busy}>Run real AI classification</Button>{busy&&<Button variant="secondary" onClick={()=>{stop();setBusy(false);setStatus('Cancelled.');}}>Cancel</Button>}</div>
    <p role="status" data-testid="classification-status" className={`text-xs break-words ${themeTokens.textSecondary}`}>{status}</p>
    {data.classification&&<div data-testid="classification-results" className="space-y-3"><p className="text-xs">Model: {data.classification.model}</p>{data.classification.predictions.map((x,i)=><div key={i} className="space-y-1"><div className="flex justify-between gap-2 text-sm"><span className="break-words">{x.label}</span><span className="font-mono">{(x.score*100).toFixed(2)}%</span></div><div className="h-2 rounded-full bg-slate-500/20"><div className="h-2 rounded-full bg-cyan-500" style={{width:`${x.score*100}%`}}/></div></div>)}</div>}
    <p className={`text-xs ${themeTokens.textMuted}`}>For technical image quality, use measured Core Metrics. This classifier does not run OCR, YOLO, face identification or Gemini.</p>
  </GlassCard>
}
