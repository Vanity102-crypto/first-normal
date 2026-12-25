/* picks the right size of film for the screen in front of it, and steps down by itself if the machine can not keep up */
window.FNV=(()=>{const VS='01fb9d',q='?v='+VS;const N=navigator.connection||{},W=()=>/2g|3g/.test(N.effectiveType||'');let low=0;try{low=+sessionStorage['fn.low']||0}catch(e){}
const pick=(b,el,card)=>{if(card||low||W())return b+'loop-s.mp4'+q;const r=el&&el.getBoundingClientRect(),w=r&&r.width||innerWidth,h=r&&r.height||innerHeight;return b+(w/h<.85?'loop-m.mp4':w*devicePixelRatio<820?'loop-s.mp4':'loop.mp4')+q};
const kill=v=>{if(!v)return;v.oncanplay=null;clearInterval(v._w);v.pause();v.removeAttribute('src');v.load();v.remove()};
const make=(src,on)=>{const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('muted','');v.setAttribute('aria-hidden','true');v.disablePictureInPicture=true;v.preload='auto';v.src=src;let d=0;const go=()=>{if(d)return;d=1;v.oncanplay=v.oncanplaythrough=null;on(v)};
 /* wait until it can run without stopping, but not forever */v.oncanplaythrough=go;v.oncanplay=()=>setTimeout(()=>v.getAttribute('src')&&go(),1500);v.load();return v};
/* count the frames it had to skip. too many and it swaps to the light film, for good */
const watch=v=>{if(!v.getVideoPlaybackQuality||/loop-s/.test(v.src))return;let a=null,bad=0,stall=0;let rf=0;const tk=()=>{rf++;v._w&&v.isConnected&&requestAnimationFrame(tk)};v.addEventListener('waiting',()=>{if(!v.paused&&v.currentTime>.5)stall++});
 v._w=setInterval(()=>{if(!v.isConnected)return clearInterval(v._w);if(v.paused||document.hidden){a=null;return}const q=v.getVideoPlaybackQuality(),b=[q.totalVideoFrames,q.droppedVideoFrames];const seen=rf>24;rf=0;/* a window nobody is looking at skips frames too. that does not count */if(a&&seen&&b[0]-a[0]>30)bad=(b[1]-a[1])/(b[0]-a[0])>.22?bad+1:0;a=b;
 if(bad>1||stall>2){clearInterval(v._w);low=1;try{sessionStorage['fn.low']=1}catch(e){}const s=v.src.replace(/loop(-m)?\.mp4.*/,'loop-s.mp4'+q),t=v.currentTime;v.src=s;v.onloadedmetadata=()=>{v.onloadedmetadata=null;v.currentTime=t%v.duration;v.play().catch(()=>{})}}},1000);requestAnimationFrame(tk)};
return{pick,kill,make,watch}})();
