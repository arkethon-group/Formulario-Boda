import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// iOS zoom prevention
const noZoom = (e: Event) => { e.preventDefault(); e.stopPropagation(); };
const noZoomIfMulti = (e: TouchEvent) => {
  if (e.touches && e.touches.length > 1) { e.preventDefault(); e.stopPropagation(); }
};
const opts = { passive: false, capture: true };
document.addEventListener('gesturestart', noZoom, opts);
document.addEventListener('gesturechange', noZoom, opts);
document.addEventListener('gestureend', noZoom, opts);
window.addEventListener('gesturestart', noZoom, opts);
window.addEventListener('gesturechange', noZoom, opts);
window.addEventListener('gestureend', noZoom, opts);
document.addEventListener('touchstart', noZoomIfMulti as EventListener, opts);
document.addEventListener('touchmove', noZoomIfMulti as EventListener, opts);
window.addEventListener('touchstart', noZoomIfMulti as EventListener, opts);
window.addEventListener('touchmove', noZoomIfMulti as EventListener, opts);

let lastTap = 0;
document.addEventListener('touchend', (e) => {
  const now = Date.now();
  if (now - lastTap < 300) { e.preventDefault(); e.stopPropagation(); }
  lastTap = now;
}, opts);

document.addEventListener('DOMContentLoaded', () => {
  document.body.style.touchAction = 'pan-x pan-y';
  document.documentElement.style.touchAction = 'pan-x pan-y';
});

// Global CSS animations
const style = document.createElement('style');
style.textContent = `
  *{box-sizing:border-box;margin:0;padding:0;}
  input,textarea,select{max-width:100%;}
  @keyframes fadeInUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fadeInDown{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes scaleIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}
  @keyframes scaleInFast{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:scale(1)}}
  @keyframes cardPop{from{opacity:0;transform:scale(.97) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
  @keyframes highlightFade{0%{outline:3px solid rgba(123,108,246,.7);background-color:#EDE9FF;}60%{outline:3px solid rgba(123,108,246,.4);background-color:#EDE9FF;}100%{outline:3px solid rgba(123,108,246,0);background-color:transparent;}}
  .reg-highlight{animation:highlightFade 1.4s ease forwards!important;border-radius:14px!important;}
  @keyframes bellPulse{0%{transform:scale(1)}30%{transform:scale(1.25) rotate(-8deg)}60%{transform:scale(1.2) rotate(8deg)}100%{transform:scale(1)}}
  .bell-pulse{animation:bellPulse .6s ease!important;}
  .anim-fadein{animation:fadeIn .22s ease}
  .anim-fadeinup{animation:fadeInUp .28s cubic-bezier(.22,.68,0,1.2)}
  .anim-scalein{animation:scaleIn .22s cubic-bezier(.22,.68,0,1.1)}
  .anim-subtab{animation:fadeIn .25s cubic-bezier(.22,.68,0,1.15)}
  .anim-cardpop{animation:cardPop .28s cubic-bezier(.22,.68,0,1.2)}
  button{transition:transform .15s ease,box-shadow .15s ease,background .2s ease,opacity .2s ease!important}
  button:active{transform:scale(.97)!important}
  .subtab-scroll{display:flex;gap:4px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding-bottom:2px;}
  .subtab-scroll::-webkit-scrollbar{display:none;}
  .subtab-scroll button{flex-shrink:0;}
  html,body{min-height:100vh;font-family:'Plus Jakarta Sans',sans-serif;touch-action:pan-x pan-y;user-select:none;-webkit-user-select:none;}
  html{touch-action:manipulation;}
  #root{min-height:100vh;}
  ::-webkit-scrollbar{width:5px;}
  ::-webkit-scrollbar-thumb{background:#D4CEEE;border-radius:3px;}
`;
document.head.appendChild(style);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
