import * as THREE from 'three';
import { WEATHER_MODES } from './config.js';

export function createAtmosphere(scene, renderer, hooks = {}) {
  const modes = {
    day: { zenith:0x347fc2,horizon:0xb8d9e9,fog:0xb6d4e3,density:0.0018,hemi:0xd9ecff,ground:0x676451,sun:0xfff0cf,pos:[-25,42,18],night:0,rain:0 },
    sunset: { zenith:0x493c70,horizon:0xf5a071,fog:0xd49b87,density:0.0028,hemi:0xf9b98a,ground:0x504033,sun:0xff8750,pos:[-34,9,24],night:.48,rain:0 },
    night: { zenith:0x071126,horizon:0x34455b,fog:0x202b3c,density:0.0034,hemi:0x8195bd,ground:0x202631,sun:0xc9d7ff,pos:[-20,30,-30],night:1,rain:0 },
    rain: { zenith:0x343d4b,horizon:0x727d87,fog:0x6c7680,density:0.009,hemi:0xaeb8c1,ground:0x34383b,sun:0x9eacbd,pos:[-20,28,16],night:.18,rain:1 },
  };
  const pmrem = renderer ? new THREE.PMREMGenerator(renderer) : null;
  const pmremUniforms = { sky: { value: new THREE.Color() }, ground: { value: new THREE.Color() }, horizon: { value: new THREE.Color() } };
  const pmremScene = new THREE.Scene();
  pmremScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: pmremUniforms,
    vertexShader: 'varying vec3 vDir; void main(){ vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 sky; uniform vec3 ground; uniform vec3 horizon; varying vec3 vDir; void main(){ float h=normalize(vDir).y; float t=smoothstep(-0.18,0.72,h); vec3 c=mix(ground,horizon,smoothstep(-0.28,0.08,h)); c=mix(c,sky,t); gl_FragColor=vec4(c,1.0); }',
  })));
  let environmentTarget = null;
  function updateEnvironment(modeName) {
    if (!pmrem) return;
    const colors = modes[modeName];
    pmremUniforms.sky.value.set(colors.zenith);
    pmremUniforms.horizon.value.set(colors.horizon);
    pmremUniforms.ground.value.set(colors.ground);
    const nextTarget = pmrem.fromScene(pmremScene, 0.04);
    const previousTarget = environmentTarget;
    environmentTarget = nextTarget;
    scene.environment = nextTarget.texture;
    previousTarget?.dispose();
  }
  updateEnvironment('day');
  const uniforms={uZenith:{value:new THREE.Color()},uHorizon:{value:new THREE.Color()},uSun:{value:new THREE.Vector3(.3,.8,.1)}};
  const sky=new THREE.Mesh(new THREE.SphereGeometry(250,32,16),new THREE.ShaderMaterial({ side:THREE.BackSide,depthWrite:false,uniforms,vertexShader:'varying vec3 vWorld; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vWorld=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',fragmentShader:'uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uSun; varying vec3 vWorld; void main(){ float h=normalize(vWorld).y; float g=smoothstep(-0.12,0.82,h); vec3 c=mix(uHorizon,uZenith,g); float glow=pow(max(dot(normalize(vWorld),normalize(uSun)),0.0),48.0); c+=vec3(1.0,0.63,0.32)*glow*0.28; gl_FragColor=vec4(c,1.0); }'})); scene.add(sky);
  const hemi=new THREE.HemisphereLight(0xffffff,0x59604d,1.1);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xffefcf,2.1);sun.position.set(-25,42,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-50;sun.shadow.camera.right=50;sun.shadow.camera.top=50;sun.shadow.camera.bottom=-50;scene.add(sun);
  const count=1200, positions=new Float32Array(count*3), velocities=new Float32Array(count);const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xd5eaff,size:.095,transparent:true,opacity:.65,depthWrite:false}));rain.visible=false;scene.add(rain);
  let mode='day', target=modes.day, enabled=false,musicEnabled=true,volume=.24,ctx=null,master=null, rainNoise=null,noiseGain=null, lightning=0, chordTimer=0, birdTimer=0, popTimer=0;
  const color=new THREE.Color();
  function setMode(next){if(modes[next]){mode=next;target=modes[next];rain.visible=next==='rain';updateEnvironment(next);}}
  function audioInit(){if(ctx)return;const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return;ctx=new AC();master=ctx.createGain();master.gain.value=volume;master.connect(ctx.destination);const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=520;const osc1=ctx.createOscillator(),osc2=ctx.createOscillator(),g=ctx.createGain();osc1.type='sine';osc2.type='triangle';osc1.frequency.value=110;osc2.frequency.value=164.81;g.gain.value=0;osc1.connect(g);osc2.connect(g);g.connect(filter);filter.connect(master);osc1.start();osc2.start();
    const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;rainNoise=ctx.createBufferSource();rainNoise.buffer=buffer;rainNoise.loop=true;const nf=ctx.createBiquadFilter();nf.type='lowpass';nf.frequency.value=900;noiseGain=ctx.createGain();noiseGain.gain.value=0;rainNoise.connect(nf);nf.connect(noiseGain);noiseGain.connect(master);rainNoise.start();
    ctx._pad=g;ctx._filter=filter;ctx._osc=[osc1,osc2];ctx._chords=[[110,164.81,220],[130.81,164.81,196],[98,146.83,196],[116.54,174.61,233.08]];
  }
  function tone(freq,duration=.16,amp=.018,type='sine'){if(!ctx||!enabled)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.0001,ctx.currentTime);g.gain.exponentialRampToValueAtTime(amp,ctx.currentTime+.025);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);o.connect(g);g.connect(master);o.start();o.stop(ctx.currentTime+duration+.03);}
  function setAudioEnabled(on){enabled=!!on;if(enabled){audioInit();ctx?.resume().catch(()=>{});}else if(ctx)ctx.suspend().catch(()=>{});}
  function setMusicEnabled(on){musicEnabled=!!on;if(ctx)ctx._pad.gain.setTargetAtTime(musicEnabled?0.045:0,ctx.currentTime,.35);}
  function setVolume(v){volume=THREE.MathUtils.clamp(v,0,1);if(master&&ctx)master.gain.setTargetAtTime(volume,ctx.currentTime,.08);}
  return {setMode,getMode:()=>mode,setAudioEnabled,setMusicEnabled,setVolume,update(dt,elapsed){
    const lerp=(a,b,s)=>THREE.MathUtils.lerp(a,b,1-Math.exp(-s*dt));
    for(const [key,obj] of [['uZenith',null],['uHorizon',null]]){const c=key==='uZenith'?target.zenith:target.horizon;color.set(c);const current=uniforms[key].value;current.lerp(color,1-Math.exp(-1.5*dt));}
    sun.color.lerp(color.set(target.sun),1-Math.exp(-1.5*dt));hemi.color.lerp(color.set(target.hemi),1-Math.exp(-1.5*dt));hemi.groundColor.lerp(color.set(target.ground),1-Math.exp(-1.5*dt));sun.position.lerp(new THREE.Vector3(...target.pos),1-Math.exp(-1.5*dt));sun.intensity=lerp(sun.intensity,target.night?1.35:2.1,1.3);hemi.intensity=lerp(hemi.intensity,mode==='night'?.62:1.1,1.2);
    if(scene.fog instanceof THREE.FogExp2){scene.fog.color.lerp(color.set(target.fog),1-Math.exp(-1.5*dt));scene.fog.density=lerp(scene.fog.density,target.density,1.3);}else scene.fog=new THREE.FogExp2(target.fog,target.density);
    const sunDir=new THREE.Vector3(...target.pos).normalize();uniforms.uSun.value.lerp(sunDir,1-Math.exp(-1.5*dt));hooks.onNightIntensity?.(lerp(hooks._night??0,target.night,1.4));hooks._night=lerp(hooks._night??0,target.night,1.4);hooks.onRainFactor?.(lerp(hooks._rain??0,target.rain,1.4));hooks._rain=lerp(hooks._rain??0,target.rain,1.4);
    if(mode==='rain'){for(let i=0;i<count;i++){const j=i*3;positions[j]+=Math.sin(elapsed+i)*dt*.45;positions[j+1]-=(8+velocities[i]*4)*dt;positions[j+2]+=dt*1.6;if(positions[j+1]<0){positions[j]=Math.random()*80-40;positions[j+1]=Math.random()*35+6;positions[j+2]=Math.random()*90-45;velocities[i]=Math.random();}}rainGeo.attributes.position.needsUpdate=true;if(Math.random()<dt*.12){lightning=.16;}if(lightning>0){sun.intensity=5;lightning-=dt;} }
    if(enabled&&ctx?.state==='running'){chordTimer-=dt;birdTimer-=dt;popTimer-=dt;if(chordTimer<=0){chordTimer=3.6;if(musicEnabled){const chord=ctx._chords[Math.floor(Math.random()*4)];ctx._osc.forEach((o,i)=>o.frequency.setTargetAtTime(chord[i],ctx.currentTime,.6));ctx._pad.gain.setTargetAtTime(.035,ctx.currentTime,.5);}}if(mode==='day'&&birdTimer<=0){birdTimer=2+Math.random()*4;tone(1600+Math.random()*900,.09,.009,'sine');setTimeout(()=>tone(1300+Math.random()*800,.12,.007),110);}if(popTimer<=0){popTimer=2+Math.random()*3;tone(240+Math.random()*90,.055,.012,'triangle');}if(noiseGain)noiseGain.gain.setTargetAtTime(mode==='rain'?.055:0,ctx.currentTime,.5);}
  }};
}
