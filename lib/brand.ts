// ═══════════════════════════════════════════════════════════════
// BrainMatch — identidade oficial do guia de marca
// Paleta: #02F296 / #CFEAE9 / #346569 / #1D313A / #211F25 · Montserrat
// ═══════════════════════════════════════════════════════════════

export const GREEN = "#02F296";
export const DARKTEXT = "#0C271C";

export const C = {
  deep: "#0C181D", bg: "#15272E", elevated: "#1D313A", surface: "#24414A", surface2: "#2D4E58",
  border: "rgba(255,255,255,0.07)", line: "rgba(207,234,233,0.22)", borderGreen: "rgba(2,242,150,0.30)",
  text: "#EAF4F2", muted: "#8AA4A7", faint: "#5C7479", green: GREEN, mint: "#CFEAE9", teal: "#346569",
};

export const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@200;300;400;500;600;700;800&display=swap');
* { -webkit-tap-highlight-color: transparent; box-sizing: border-box; }
@keyframes bmFloat { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
@keyframes bmAura { 0%,100%{transform:translate(-50%,-50%) scale(1); opacity:.4} 50%{transform:translate(-50%,-50%) scale(1.28); opacity:.72} }
@keyframes bmIn { from{opacity:0; transform:translateY(10px)} to{opacity:1; transform:translateY(0)} }
@keyframes bmUp { from{opacity:0; transform:translateY(100%)} to{opacity:1; transform:translateY(0)} }
@keyframes bmDraw { to { stroke-dashoffset: 0 } }
.bm-fade { animation: bmIn .4s ease both; }
.bm-sheet { animation: bmUp .32s cubic-bezier(.22,1,.36,1) both; }
@media (prefers-reduced-motion: reduce){ *{animation:none!important} }
::-webkit-scrollbar{width:0;height:0}
input, textarea, select { font-family: inherit; }
input::placeholder, textarea::placeholder { color: #5C7479; }
input:focus-visible, textarea:focus-visible, select:focus-visible, button:focus-visible { outline: 2px solid ${GREEN}; outline-offset: 3px; }
`;
