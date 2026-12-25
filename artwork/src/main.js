import * as THREE from 'three/webgpu';
import { WebGPUPathTracer, OIDNDenoiser } from 'three-gpu-pathtracer/webgpu';
import { initUNetFromURL } from 'oidn-webgpu';
import * as jobs from './jobs.js';

let renderer, tracer;
window.renderJob = async ({ job, scale = 1, samples = 64, bounces = 5 }) => {
  if (!renderer) { renderer = new THREE.WebGPURenderer({ antialias: false, trackTimestamp: true, alpha: true }); renderer.toneMapping = THREE.NoToneMapping; renderer.setPixelRatio(1); document.body.append(renderer.domElement); await renderer.init(); if (!renderer.backend.isWebGPUBackend) throw Error('No WebGPU'); }
  const t0 = performance.now(), [base, crop] = job.split('@'), { scene, camera, width, height } = jobs.create(base), part = crop?.split(',').map(Number), w = part ? part[2] : Math.round(width * scale), h = part ? part[3] : Math.round(height * scale);
  if (part) camera.setViewOffset(width, height, ...part);
  renderer.setSize(w, h);
  tracer = new WebGPUPathTracer(renderer); Object.assign(tracer, { maxBounces: bounces, maxSamples: samples, dynamicLowRes: false, renderDelay: 0, fadeDuration: 0, targetFrameTime: 60, clampIndirect: 6, clampDirect: 0, synchronizeRenderSize: false }); tracer.setSize(w, h);
  const dn = new OIDNDenoiser({ initUNetFromURL, auxWeightsUrl: '/weights/rt_hdr_alb_nrm.tza' }); dn.addEventListener('error', (e) => console.error('denoise', String(e.error))); tracer.setDenoiser(dn);
  await tracer.setScene(scene, camera); const t1 = performance.now();
  let done = false, last = 0; tracer.addEventListener('complete', () => { done = true; });
  tracer.addEventListener('progress', (e) => { if (performance.now() - last > 15000) { last = performance.now(); console.log(job, e.stage, e.progress?.toFixed?.(2)); } });
  while (!done) { tracer.renderSample(); await new Promise(requestAnimationFrame); }
  const target = new THREE.RenderTarget(w, h, { type: THREE.FloatType, colorSpace: THREE.LinearSRGBColorSpace, depthBuffer: false });
  renderer.setRenderTarget(target); tracer.renderSample(); renderer.setRenderTarget(null);
  const px = await renderer.readRenderTargetPixelsAsync(target, 0, 0, w, h);
  const stride = px.length / h; const out = new Float32Array(w * h * 4); for (let y = 0; y < h; y++) out.set(px.subarray(y * stride, y * stride + w * 4), y * w * 4);
  await fetch(`/save?name=${job.replace('@', '.part-').replaceAll(',', '-')}&w=${w}&h=${h}`, { method: 'POST', body: out });
  tracer.setDenoiser(null); target.dispose();
  return { w, h, setup: Math.round(t1 - t0), render: Math.round(performance.now() - t1) };
};
window.ready = true;
