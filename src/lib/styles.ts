import type { CSSProperties } from 'react';

export const inp = (bc = '#E4DFF5', extra: CSSProperties = {}): CSSProperties => ({
  width: '100%', padding: '12px 15px', border: `2px solid ${bc}`, borderRadius: 13,
  fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 15, outline: 'none',
  transition: 'border-color .2s, box-shadow .2s', background: '#FFF',
  boxSizing: 'border-box', ...extra,
});

export const lbl = (color = '#9B96B8'): CSSProperties => ({
  fontFamily: 'Plus Jakarta Sans,sans-serif', fontSize: 11, fontWeight: 800, color,
  textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 7, display: 'block',
});

export const cardSt = (bg = '#FFF', extra: CSSProperties = {}): CSSProperties => ({
  background: bg, borderRadius: 20, padding: 24,
  boxShadow: '0 4px 20px rgba(123,108,246,.07)', border: '1px solid #EDE9F8',
  marginBottom: 16, ...extra,
});

export const ghostBtn = (color = '#8880AA'): CSSProperties => ({
  background: 'transparent', border: '1.5px solid #E4DFF5', color,
  padding: '10px 18px', borderRadius: 11, fontFamily: 'Plus Jakarta Sans,sans-serif',
  fontSize: 14, fontWeight: 700, cursor: 'pointer', transition: 'all .2s',
});

export const dangerBtn: CSSProperties = {
  background: 'transparent', border: '1.5px solid #FCCECE', color: '#E55B5B',
  padding: '7px 12px', borderRadius: 9, fontFamily: 'Plus Jakarta Sans,sans-serif',
  fontSize: 13, fontWeight: 700, cursor: 'pointer',
};

export const globalCss = `
  *{box-sizing:border-box;margin:0;padding:0;}
  input,textarea,select{max-width:100%;}
  @keyframes fadeInUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fadeInDown{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes scaleIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}
  @keyframes scaleInFast{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:scale(1)}}
  @keyframes slideDown{from{opacity:0;max-height:0}to{opacity:1;max-height:400px}}
  @keyframes slideRight{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:translateX(0)}}
  @keyframes subtabIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
  @keyframes cardPop{from{opacity:0;transform:scale(.97) translateY(8px)}to{opacity:1;transform:scale(1) translateY(0)}}
  @keyframes highlightFade{0%{outline:3px solid rgba(123,108,246,.7);background-color:#EDE9FF;}60%{outline:3px solid rgba(123,108,246,.4);background-color:#EDE9FF;}100%{outline:3px solid rgba(123,108,246,0);background-color:transparent;}}
  .reg-highlight{animation:highlightFade 1.4s ease forwards!important;border-radius:14px!important;}
  @keyframes bellPulse{0%{transform:scale(1)}30%{transform:scale(1.25) rotate(-8deg)}60%{transform:scale(1.2) rotate(8deg)}100%{transform:scale(1)}}
  .bell-pulse{animation:bellPulse .6s ease!important;}
  .anim-fadein{animation:fadeIn .22s ease}
  .anim-fadeinup{animation:fadeInUp .28s cubic-bezier(.22,.68,0,1.2)}
  .anim-scalein{animation:scaleIn .22s cubic-bezier(.22,.68,0,1.1)}
  .anim-subtab{animation:subtabIn .25s cubic-bezier(.22,.68,0,1.15)}
  .anim-cardpop{animation:cardPop .28s cubic-bezier(.22,.68,0,1.2)}
  button{transition:transform .15s ease,box-shadow .15s ease,background .2s ease,opacity .2s ease!important}
  button:active{transform:scale(.97)!important}
  .card-hover{transition:box-shadow .2s ease,transform .2s ease}
  .card-hover:hover{box-shadow:0 8px 32px rgba(123,108,246,.13)!important;transform:translateY(-1px)}
  .admin-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:0 20px;}
  .subtab-scroll{display:flex;gap:4px;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding-bottom:2px;}
  .subtab-scroll::-webkit-scrollbar{display:none;}
  .subtab-scroll button{flex-shrink:0;}
  html,body{min-height:100vh;font-family:'Plus Jakarta Sans',sans-serif;touch-action:pan-x pan-y;user-select:none;-webkit-user-select:none;}
  html{touch-action:manipulation;}
  #root{min-height:100vh;}
  ::-webkit-scrollbar{width:5px;}
  ::-webkit-scrollbar-thumb{background:#D4CEEE;border-radius:3px;}
`;
