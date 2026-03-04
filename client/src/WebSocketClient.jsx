import { useEffect, useRef, useState, useCallback } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

const WS_URL     = "http://localhost:8080/ws";
const UPLOAD_URL = "http://localhost:8080/api/upload";

/* ═══════════════════════════════════════════
   SVG ICONS
═══════════════════════════════════════════ */
const IconMic = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
    <rect x="9" y="2" width="6" height="12" rx="3"/>
    <path d="M5 10a7 7 0 0 0 14 0"/>
    <line x1="12" y1="19" x2="12" y2="22"/>
    <line x1="9" y1="22" x2="15" y2="22"/>
  </svg>
);
const IconMicRecording = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
    <rect x="9" y="2" width="6" height="12" rx="3"/>
    <path d="M5 10a7 7 0 0 0 14 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    <line x1="12" y1="19" x2="12" y2="22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    <line x1="9" y1="22" x2="15" y2="22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);
const IconMedia = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
    <rect x="3" y="3" width="18" height="14" rx="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </svg>
);
const IconSend = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
  </svg>
);
const IconReply = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" width="13" height="13">
    <polyline points="9 17 4 12 9 7"/>
    <path d="M20 18v-2a4 4 0 0 0-4-4H4"/>
  </svg>
);
const IconClose = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" width="12" height="12">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);
const IconPlay = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
);
const IconPause = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
    <rect x="6" y="4" width="4" height="16"/>
    <rect x="14" y="4" width="4" height="16"/>
  </svg>
);

/* ═══════════════════════════════════════════
   STYLES
═══════════════════════════════════════════ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&family=Cormorant+Garamond:ital,wght@1,400;1,600&display=swap');
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
:root {
  --p100: #fce4ec; --p200: #f8bbd0; --p300: #f48fb1;
  --p400: #e8789a; --p500: #db7093; --p600: #c94f78; --p700: #9b3060;
  --td: #3d1a28; --tm: #8c4060; --ts: #c48aa4;
  --glass: rgba(255,255,255,0.74); --gb: rgba(255,182,193,0.38);
  --sp: rgba(201,79,120,0.16); --rb: 18px; --fn: 'Nunito', sans-serif;
}
html, body, #root { height: 100%; font-family: var(--fn); }
.app-bg {
  min-height: 100vh; display: flex; align-items: center; justify-content: center;
  background:
    radial-gradient(ellipse at 12% 12%, #fce4ec 0%, transparent 52%),
    radial-gradient(ellipse at 88% 88%, #f8bbd0 0%, transparent 52%),
    radial-gradient(ellipse at 55% 0%, #fff0f6 0%, transparent 42%),
    #fdf0f5;
  padding: 12px;
}
.join-wrap { width: 100%; max-width: 400px; animation: slideUp .6s cubic-bezier(.16,1,.3,1) both; }
.join-card {
  background: var(--glass); backdrop-filter: blur(24px);
  border: 1.5px solid var(--gb); border-radius: 28px;
  padding: 44px 36px 40px;
  box-shadow: 0 8px 52px var(--sp), inset 0 1px 0 rgba(255,255,255,.9);
  text-align: center;
}
.join-emoji { font-size: 3.2rem; display: block; margin-bottom: 10px; animation: bob 3s ease-in-out infinite; }
@keyframes bob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
.join-title { font-family:'Cormorant Garamond',serif; font-style:italic; font-size:2rem; color:var(--p700); margin-bottom:4px; }
.join-sub { font-size:.85rem; color:var(--ts); margin-bottom:28px; font-weight:600; }
.join-input {
  width:100%; padding:13px 20px; border:1.5px solid var(--p200); border-radius:50px;
  font-family:var(--fn); font-size:.95rem; color:var(--td);
  background:rgba(255,255,255,.9); outline:none;
  transition:border-color .2s,box-shadow .2s; margin-bottom:14px;
}
.join-input::placeholder { color:var(--ts); }
.join-input:focus { border-color:var(--p500); box-shadow:0 0 0 4px rgba(219,112,147,.12); }
.join-btn {
  width:100%; padding:13px; border:none; border-radius:50px;
  background:linear-gradient(135deg,var(--p400) 0%,var(--p600) 100%);
  color:#fff; font-family:var(--fn); font-size:.95rem; font-weight:800;
  cursor:pointer; box-shadow:0 4px 20px rgba(201,79,120,.3);
  transition:transform .2s,box-shadow .2s,opacity .2s;
}
.join-btn:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 8px 28px rgba(201,79,120,.4); }
.join-btn:disabled { opacity:.42; cursor:not-allowed; }
.chat-shell {
  width:100%; max-width:580px; height:94vh; max-height:800px;
  display:flex; flex-direction:column;
  background:var(--glass); backdrop-filter:blur(30px);
  border:1.5px solid var(--gb); border-radius:28px;
  box-shadow:0 14px 70px var(--sp),inset 0 1px 0 rgba(255,255,255,.95);
  overflow:hidden; animation:slideUp .6s cubic-bezier(.16,1,.3,1) both;
}
@keyframes slideUp { from{opacity:0;transform:translateY(32px)} to{opacity:1;transform:translateY(0)} }
.chat-header {
  display:flex; align-items:center; gap:12px; padding:15px 20px;
  border-bottom:1px solid rgba(255,182,193,.22);
  background:rgba(255,255,255,.58); flex-shrink:0;
}
.header-av {
  width:44px; height:44px; border-radius:50%;
  background:linear-gradient(135deg,var(--p300),var(--p600));
  display:flex; align-items:center; justify-content:center;
  font-size:1.3rem; box-shadow:0 2px 12px rgba(201,79,120,.22); flex-shrink:0;
}
.header-name { font-size:1rem; font-weight:900; color:var(--p700); line-height:1.1; }
.header-sub  { font-size:.72rem; color:var(--ts); font-weight:600; margin-top:2px; }
.header-right { margin-left:auto; }
.online-panel {
  display:flex; align-items:center; gap:6px; padding:7px 18px;
  border-bottom:1px solid rgba(255,182,193,.14);
  background:rgba(252,228,236,.28); overflow-x:auto; flex-shrink:0;
}
.online-panel::-webkit-scrollbar { display:none; }
.online-label { font-size:.68rem; color:var(--ts); font-weight:800; white-space:nowrap; margin-right:2px; }
.o-av-wrap { position:relative; flex-shrink:0; cursor:default; }
.o-av {
  width:32px; height:32px; border-radius:50%;
  display:flex; align-items:center; justify-content:center;
  font-size:.7rem; color:white; font-weight:800;
  border:2px solid white; box-shadow:0 1px 6px rgba(0,0,0,.1); transition:transform .2s;
}
.o-av:hover { transform:scale(1.12); }
.o-dot { position:absolute; bottom:0; right:0; width:9px; height:9px; border-radius:50%; border:2px solid white; }
.o-dot.on  { background:#5fd87a; }
.o-dot.off { background:#bbb; }
.o-name-tip {
  position:absolute; bottom:calc(100% + 6px); left:50%; transform:translateX(-50%);
  background:rgba(60,20,40,.82); color:white; font-size:.65rem; font-weight:700;
  border-radius:6px; padding:3px 8px; white-space:nowrap; pointer-events:none;
  opacity:0; transition:opacity .15s;
}
.o-av-wrap:hover .o-name-tip { opacity:1; }
.messages-area {
  flex:1; overflow-y:auto; padding:14px 14px 6px;
  display:flex; flex-direction:column; gap:2px; scroll-behavior:smooth;
}
.messages-area::-webkit-scrollbar { width:4px; }
.messages-area::-webkit-scrollbar-thumb { background:rgba(219,112,147,.18); border-radius:4px; }
.date-sep {
  text-align:center; font-size:.68rem; color:var(--ts); font-weight:800;
  margin:10px 0 4px; letter-spacing:.5px;
  display:flex; align-items:center; gap:8px;
}
.date-sep::before,.date-sep::after { content:''; flex:1; height:1px; background:rgba(255,182,193,.3); }
.sys-msg { text-align:center; font-size:.73rem; color:var(--ts); font-style:italic; margin:4px 0; font-weight:600; }
.msg-row {
  display:flex; align-items:flex-end; gap:6px; margin-bottom:1px;
  animation:msgIn .28s cubic-bezier(.16,1,.3,1) both;
}
@keyframes msgIn { from{opacity:0;transform:translateY(7px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
.msg-row.mine { flex-direction:row-reverse; }
.msg-av {
  width:28px; height:28px; border-radius:50%;
  display:flex; align-items:center; justify-content:center;
  font-size:.6rem; color:white; font-weight:800; flex-shrink:0; align-self:flex-end;
}
.msg-av.invisible { visibility:hidden; }
.msg-col { display:flex; flex-direction:column; max-width:68%; gap:2px; }
.mine   .msg-col { align-items:flex-end; }
.theirs .msg-col { align-items:flex-start; }
.msg-sender-name { font-size:.67rem; color:var(--ts); font-weight:800; padding:0 4px; }
.reply-preview {
  display:flex; flex-direction:column; padding:5px 10px; border-radius:10px;
  margin-bottom:2px; max-width:100%;
  border-left:3px solid var(--p400); background:rgba(232,120,154,.1); cursor:pointer;
}
.mine .reply-preview { border-left-color:rgba(255,255,255,.5); background:rgba(255,255,255,.15); }
.reply-preview-sender { font-size:.65rem; font-weight:800; color:var(--p600); margin-bottom:1px; }
.mine .reply-preview-sender { color:rgba(255,255,255,.85); }
.reply-preview-text { font-size:.72rem; color:var(--tm); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:200px; }
.mine .reply-preview-text { color:rgba(255,255,255,.75); }
.bubble { padding:9px 14px; border-radius:var(--rb); font-size:.9rem; line-height:1.45; word-break:break-word; }
.mine .bubble {
  background:linear-gradient(135deg,var(--p400) 0%,var(--p600) 100%);
  color:white; border-bottom-right-radius:5px;
  box-shadow:0 2px 12px rgba(201,79,120,.26);
}
.theirs .bubble {
  background:rgba(255,255,255,.94); color:var(--td);
  border:1px solid rgba(255,182,193,.3); border-bottom-left-radius:5px;
  box-shadow:0 2px 8px rgba(219,112,147,.09);
}
.mine   .bubble.top    { border-top-right-radius:var(--rb); }
.mine   .bubble.middle { border-top-right-radius:5px; }
.mine   .bubble.bottom { border-top-right-radius:5px; border-bottom-right-radius:var(--rb); }
.theirs .bubble.top    { border-top-left-radius:var(--rb); }
.theirs .bubble.middle { border-top-left-radius:5px; }
.theirs .bubble.bottom { border-top-left-radius:5px; border-bottom-left-radius:var(--rb); }
.bubble-wrap { position:relative; display:flex; align-items:center; gap:5px; }
.mine .bubble-wrap { flex-direction:row-reverse; }
.reply-btn {
  opacity:0; pointer-events:none;
  width:26px; height:26px; border-radius:50%; border:none;
  background:rgba(255,255,255,.85); color:var(--p500);
  display:flex; align-items:center; justify-content:center;
  cursor:pointer; flex-shrink:0; box-shadow:0 1px 6px rgba(0,0,0,.1);
  transition:opacity .15s,transform .15s,background .15s;
}
.bubble-wrap:hover .reply-btn { opacity:1; pointer-events:all; }
.reply-btn:hover { background:var(--p100); transform:scale(1.1); }
.bubble-time { font-size:.61rem; color:var(--ts); font-weight:600; padding:0 4px; }
.mine .bubble-time { text-align:right; }
.media-bubble {
  border-radius:var(--rb); overflow:hidden; max-width:240px;
  cursor:pointer; box-shadow:0 2px 14px rgba(201,79,120,.18); position:relative;
}
.mine   .media-bubble { border-bottom-right-radius:5px; }
.theirs .media-bubble { border-bottom-left-radius:5px; }
.media-bubble img   { display:block; width:100%; max-height:220px; object-fit:cover; }
.media-bubble video { display:block; width:100%; max-height:220px; object-fit:cover; }
.upload-overlay {
  position:absolute; inset:0; background:rgba(0,0,0,.38);
  display:flex; align-items:center; justify-content:center;
  color:white; font-size:.8rem; font-weight:700; gap:6px;
}
.spinner { width:18px; height:18px; border:2.5px solid rgba(255,255,255,.35); border-top-color:white; border-radius:50%; animation:spin .7s linear infinite; }
@keyframes spin { to{transform:rotate(360deg)} }
.voice-bubble {
  display:flex; align-items:center; gap:8px;
  padding:10px 14px; border-radius:var(--rb);
  min-width:180px; max-width:240px;
}
.mine   .voice-bubble { background:linear-gradient(135deg,var(--p400),var(--p600)); border-bottom-right-radius:5px; }
.theirs .voice-bubble { background:rgba(255,255,255,.94); border:1px solid rgba(255,182,193,.3); border-bottom-left-radius:5px; }
.voice-play-btn {
  width:30px; height:30px; border-radius:50%; border:none; flex-shrink:0;
  display:flex; align-items:center; justify-content:center; cursor:pointer;
  transition:transform .15s,background .15s;
}
.mine   .voice-play-btn { background:rgba(255,255,255,.25); color:white; }
.theirs .voice-play-btn { background:var(--p100); color:var(--p600); }
.voice-play-btn:hover { transform:scale(1.1); }
.voice-waveform { flex:1; display:flex; align-items:center; gap:2px; height:24px; }
.voice-bar { width:3px; border-radius:3px; flex-shrink:0; transition:height .1s; }
.mine   .voice-bar        { background:rgba(255,255,255,.55); }
.theirs .voice-bar        { background:var(--p300); }
.mine   .voice-bar.active { background:white; }
.theirs .voice-bar.active { background:var(--p600); }
.voice-duration { font-size:.72rem; font-weight:700; white-space:nowrap; }
.mine   .voice-duration { color:rgba(255,255,255,.8); }
.theirs .voice-duration { color:var(--ts); }
.recording-bar {
  display:flex; align-items:center; gap:10px; padding:10px 16px;
  background:rgba(252,228,236,.6); border-top:1px solid rgba(255,182,193,.2);
  animation:slideDown .2s ease both;
}
@keyframes slideDown { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
.rec-dot { width:10px; height:10px; border-radius:50%; background:#e8789a; animation:recPulse 1s ease-in-out infinite; flex-shrink:0; }
@keyframes recPulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.3);opacity:.7} }
.rec-label { font-size:.8rem; font-weight:800; color:var(--p700); flex:1; }
.rec-timer { font-size:.8rem; font-weight:700; color:var(--p500); font-variant-numeric:tabular-nums; }
.rec-cancel {
  width:26px; height:26px; border-radius:50%; border:none;
  background:rgba(201,79,120,.15); color:var(--p600);
  display:flex; align-items:center; justify-content:center; cursor:pointer; transition:background .15s;
}
.rec-cancel:hover { background:rgba(201,79,120,.25); }
.lightbox {
  position:fixed; inset:0; background:rgba(0,0,0,.87);
  display:flex; align-items:center; justify-content:center;
  z-index:1000; cursor:zoom-out; animation:fadeIn .2s ease both;
}
@keyframes fadeIn { from{opacity:0} to{opacity:1} }
.lightbox img   { max-width:92vw; max-height:90vh; border-radius:12px; object-fit:contain; }
.lightbox video { max-width:92vw; max-height:90vh; border-radius:12px; }
.lb-close {
  position:fixed; top:18px; right:20px; width:38px; height:38px; border-radius:50%;
  background:rgba(255,255,255,.18); border:1.5px solid rgba(255,255,255,.3);
  color:white; font-size:1.1rem; display:flex; align-items:center; justify-content:center;
  cursor:pointer; transition:background .2s;
}
.lb-close:hover { background:rgba(255,255,255,.3); }
.reply-bar {
  display:flex; align-items:center; gap:10px; padding:8px 16px;
  background:rgba(252,228,236,.5); border-top:1px solid rgba(255,182,193,.2);
  animation:slideDown .2s ease both;
}
.reply-bar-content { flex:1; min-width:0; }
.reply-bar-label { font-size:.68rem; font-weight:800; color:var(--p600); margin-bottom:1px; }
.reply-bar-text  { font-size:.75rem; color:var(--tm); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.reply-bar-close {
  width:22px; height:22px; border-radius:50%; border:none;
  background:rgba(201,79,120,.15); color:var(--p600);
  display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0;
  transition:background .15s;
}
.reply-bar-close:hover { background:rgba(201,79,120,.25); }
.preview-strip { display:flex; gap:8px; padding:10px 16px 2px; flex-wrap:wrap; border-top:1px solid rgba(255,182,193,.14); }
.preview-item {
  position:relative; width:64px; height:64px; border-radius:12px; overflow:hidden;
  border:2px solid var(--p300); flex-shrink:0;
}
.preview-item img,.preview-item video { width:100%; height:100%; object-fit:cover; }
.preview-remove {
  position:absolute; top:2px; right:2px; width:18px; height:18px; border-radius:50%;
  background:rgba(0,0,0,.55); color:white; font-size:.6rem;
  display:flex; align-items:center; justify-content:center; cursor:pointer; border:none;
}
.preview-badge {
  position:absolute; bottom:2px; left:3px; font-size:.5rem;
  background:rgba(0,0,0,.5); color:white; border-radius:3px; padding:1px 4px; font-weight:800;
}
.input-bar { padding:10px 14px 14px; border-top:1px solid rgba(255,182,193,.16); background:rgba(255,255,255,.42); flex-shrink:0; }
.input-row { display:flex; align-items:center; gap:8px; }
.icon-btn {
  width:38px; height:38px; border-radius:50%; border:none;
  background:transparent; color:var(--p500);
  display:flex; align-items:center; justify-content:center;
  cursor:pointer; flex-shrink:0; transition:background .2s,transform .15s,color .2s;
}
.icon-btn:hover { background:var(--p100); transform:scale(1.1); }
.icon-btn.recording { background:rgba(232,120,154,.15); color:var(--p600); animation:recPulse 1s ease-in-out infinite; }
.msg-input {
  flex:1; padding:10px 16px; border:1.5px solid var(--p200); border-radius:50px;
  font-family:var(--fn); font-size:.9rem; color:var(--td);
  background:rgba(255,255,255,.9); outline:none; transition:border-color .2s,box-shadow .2s;
}
.msg-input::placeholder { color:var(--ts); }
.msg-input:focus { border-color:var(--p500); box-shadow:0 0 0 3px rgba(219,112,147,.1); }
.send-btn {
  width:40px; height:40px; border-radius:50%; border:none;
  background:linear-gradient(135deg,var(--p400),var(--p600));
  color:white; display:flex; align-items:center; justify-content:center;
  cursor:pointer; flex-shrink:0; box-shadow:0 3px 14px rgba(201,79,120,.3);
  transition:transform .2s,box-shadow .2s,opacity .2s;
}
.send-btn:hover:not(:disabled) { transform:scale(1.1); box-shadow:0 5px 20px rgba(201,79,120,.4); }
.send-btn:disabled { opacity:.4; cursor:not-allowed; }
.file-input { display:none; }
.empty { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; color:var(--ts); }
.empty span { font-size:3rem; }
.empty p { font-size:.85rem; font-weight:700; }
`;

/* ═══════════════════════════════════════════
   HELPERS
═══════════════════════════════════════════ */
const GRAD = [
  "linear-gradient(135deg,#f48fb1,#c94f78)",
  "linear-gradient(135deg,#ce93d8,#8e24aa)",
  "linear-gradient(135deg,#80cbc4,#00897b)",
  "linear-gradient(135deg,#ffcc80,#ef6c00)",
  "linear-gradient(135deg,#90caf9,#1565c0)",
  "linear-gradient(135deg,#a5d6a7,#2e7d32)",
  "linear-gradient(135deg,#ffab91,#bf360c)",
  "linear-gradient(135deg,#b39ddb,#4527a0)",
];
const _cm = {}, _ci = { v: 0 };
const colorFor    = (n) => { if (!_cm[n]) _cm[n] = GRAD[_ci.v++ % GRAD.length]; return _cm[n]; };
const initials    = (n) => (n ? n.charAt(0).toUpperCase() : "?");
const fmtTime     = (ts) => new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const fmtDate     = (ts) => {
  const d = new Date(ts), t = new Date();
  const diff = new Date(t.getFullYear(), t.getMonth(), t.getDate()) -
               new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (diff === 0) return "Today";
  if (diff === 86400000) return "Yesterday";
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
};
const snippetOf   = (msg) => {
  if (!msg) return "";
  if (msg.type === "IMAGE") return "📷 Photo";
  if (msg.type === "VIDEO") return "🎥 Video";
  if (msg.type === "VOICE") return "🎤 Voice message";
  return msg.content?.slice(0, 60) || "";
};
const fmtDuration = (secs) => {
  const m = Math.floor(secs / 60), s = secs % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
};
const makeWave = (seed, count = 20) => {
  const bars = [];
  for (let i = 0; i < count; i++)
    bars.push(Math.round(4 + ((Math.sin(seed * 0.3 + i * 0.7) + 1) / 2) * 16));
  return bars;
};

/* ═══════════════════════════════════════════
   VOICE BUBBLE
═══════════════════════════════════════════ */
function VoiceBubble({ msg }) {
  const [playing,  setPlaying]  = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef(null);
  const bars = makeWave(msg.id?.charCodeAt(0) || 42);

  useEffect(() => {
    if (!msg.fileUrl && !msg.localUrl) return;
    const audio = new Audio(msg.fileUrl || msg.localUrl);
    audioRef.current = audio;
    audio.ontimeupdate = () => setProgress(audio.currentTime / (audio.duration || 1));
    audio.onended = () => { setPlaying(false); setProgress(0); };
    return () => { audio.pause(); audio.src = ""; };
  }, [msg.fileUrl, msg.localUrl]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) { audio.pause(); setPlaying(false); }
    else         { audio.play();  setPlaying(true);  }
  };

  const activeIdx = Math.floor(progress * bars.length);
  return (
    <div className="voice-bubble">
      <button className="voice-play-btn" onClick={togglePlay}>
        {playing ? <IconPause /> : <IconPlay />}
      </button>
      <div className="voice-waveform">
        {bars.map((h, i) => (
          <div key={i} className={`voice-bar${i <= activeIdx ? " active" : ""}`} style={{ height: h + "px" }} />
        ))}
      </div>
      <span className="voice-duration">{msg.duration ? fmtDuration(msg.duration) : "0:00"}</span>
    </div>
  );
}

/* ═══════════════════════════════════════════
   LIGHTBOX
═══════════════════════════════════════════ */
function Lightbox({ src, type, onClose }) {
  return (
    <div className="lightbox" onClick={onClose}>
      <button className="lb-close" onClick={onClose}><IconClose /></button>
      {type === "IMAGE"
        ? <img src={src} alt="" onClick={e => e.stopPropagation()} />
        : <video src={src} controls autoPlay onClick={e => e.stopPropagation()} />}
    </div>
  );
}

/* ═══════════════════════════════════════════
   MESSAGE BUBBLE
═══════════════════════════════════════════ */
function MsgBubble({ msg, isMe, showAvatar, showName, pos, onMedia, onReply, allMessages }) {
  if (msg.type === "JOIN" || msg.type === "LEAVE")
    return <div className="sys-msg">🌸 <strong>{msg.sender}</strong> {msg.content}</div>;

  const isMedia  = msg.type === "IMAGE" || msg.type === "VIDEO";
  const isVoice  = msg.type === "VOICE";
  const bg       = colorFor(msg.sender);
  const replyMsg = msg.replyToId ? allMessages.find(m => m.id === msg.replyToId) : null;

  return (
    <div className={`msg-row ${isMe ? "mine" : "theirs"}`}>
      {!isMe && (
        <div className={`msg-av${showAvatar ? "" : " invisible"}`} style={{ background: bg }}>
          {initials(msg.sender)}
        </div>
      )}
      <div className="msg-col">
        {showName && !isMe && <div className="msg-sender-name">{msg.sender}</div>}
        {replyMsg && (
          <div className="reply-preview">
            <span className="reply-preview-sender">{replyMsg.sender}</span>
            <span className="reply-preview-text">{snippetOf(replyMsg)}</span>
          </div>
        )}
        <div className="bubble-wrap">
          {isMedia ? (
            <div className="media-bubble" onClick={() => !msg.uploading && onMedia(msg.fileUrl || msg.localUrl, msg.type)}>
              {msg.type === "IMAGE"
                ? <img src={msg.fileUrl || msg.localUrl} alt="media" />
                : <video src={msg.fileUrl || msg.localUrl} />}
              {msg.uploading && <div className="upload-overlay"><div className="spinner" /> Uploading…</div>}
            </div>
          ) : isVoice ? (
            <VoiceBubble msg={msg} isMe={isMe} />
          ) : (
            <div className={`bubble ${pos}`}>{msg.content}</div>
          )}
          <button className="reply-btn" title="Reply" onClick={() => onReply(msg)}><IconReply /></button>
        </div>
        <div className="bubble-time">{fmtTime(msg.timestamp)}</div>
      </div>
      {isMe && (
        <div className={`msg-av${showAvatar ? "" : " invisible"}`} style={{ background: bg }}>
          {initials(msg.sender)}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   MAIN
═══════════════════════════════════════════ */
export default function WebSocketClient() {
  const [name,         setName]         = useState("");
  const [joined,       setJoined]       = useState(false);
  const [connected,    setConnected]    = useState(false);
  const [messages,     setMessages]     = useState([]);
  const [input,        setInput]        = useState("");
  const [pendingFiles, setPendingFiles] = useState([]);
  const [lightbox,     setLightbox]     = useState(null);
  const [replyTo,      setReplyTo]      = useState(null);
  const [onlineUsers,  setOnlineUsers]  = useState([]);
  const [recording,    setRecording]    = useState(false);
  const [recSeconds,   setRecSeconds]   = useState(0);

  const clientRef    = useRef(null);
  const bottomRef    = useRef(null);
  const fileRef      = useRef(null);
  const inputRef     = useRef(null);
  const mediaRecRef  = useRef(null);
  const recChunks    = useRef([]);
  const recTimer     = useRef(null);

  // ── Stores fileUrls we uploaded ourselves so we can skip the WS bounce-back ──
  const sentFileUrls = useRef(new Set());

  /* ── WebSocket ── */
  useEffect(() => {
    if (!joined || !name.trim()) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      onConnect: () => {
        setConnected(true);

        client.subscribe("/topic/channel1", (frame) => {
          const body = JSON.parse(frame.body);

          // ── DEDUP: skip our own media/voice bounce-back ──
          // sentFileUrls is a ref (synchronous), so this check is instant
          // and does NOT depend on backend carrying any extra field
          if (
            body.sender === name &&
            (body.type === "IMAGE" || body.type === "VIDEO" || body.type === "VOICE") &&
            body.fileUrl &&
            sentFileUrls.current.has(body.fileUrl)
          ) {
            sentFileUrls.current.delete(body.fileUrl); // clean up
            return; // already have optimistic message — skip duplicate
          }

          const msg = {
            ...body,
            timestamp: body.timestamp || Date.now(),
            id: body.id || Math.random().toString(36).slice(2),
          };

          setMessages(prev => [...prev, msg]);

          if (msg.type === "JOIN") {
            setOnlineUsers(prev => {
              const exists = prev.find(u => u.name === msg.sender);
              if (exists) return prev.map(u => u.name === msg.sender ? { ...u, online: true } : u);
              return [...prev, { name: msg.sender, online: true }];
            });
          }
          if (msg.type === "LEAVE") {
            setOnlineUsers(prev => prev.map(u =>
              u.name === msg.sender ? { ...u, online: false } : u
            ));
          }
        });

        client.publish({
          destination: "/app/chat",
          body: JSON.stringify({
            sender: name, content: "joined the chat",
            type: "JOIN", timestamp: Date.now(),
          }),
        });

        setOnlineUsers(prev =>
          prev.find(u => u.name === name)
            ? prev.map(u => u.name === name ? { ...u, online: true } : u)
            : [...prev, { name, online: true }]
        );
      },
      onDisconnect: () => {
        setConnected(false);
        setOnlineUsers(prev => prev.map(u =>
          u.name === name ? { ...u, online: false } : u
        ));
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      client.publish({
        destination: "/app/chat",
        body: JSON.stringify({
          sender: name, content: "left the chat",
          type: "LEAVE", timestamp: Date.now(),
        }),
      });
      client.deactivate();
    };
  }, [joined, name]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* ── Send text ── */
  const sendText = useCallback(() => {
    if (!input.trim() || !clientRef.current?.connected) return;
    clientRef.current.publish({
      destination: "/app/chat",
      body: JSON.stringify({
        sender: name, content: input.trim(),
        type: "CHAT", timestamp: Date.now(),
        replyToId: replyTo?.id || null,
      }),
    });
    setInput("");
    setReplyTo(null);
  }, [input, name, replyTo]);

  /* ── File pick ── */
  const handleFilePick = (e) => {
    const files = Array.from(e.target.files);
    setPendingFiles(prev => [
      ...prev,
      ...files.map(f => ({
        file: f,
        localUrl: URL.createObjectURL(f),
        type: f.type.startsWith("video") ? "VIDEO" : "IMAGE",
      })),
    ]);
    e.target.value = "";
  };

  /* ── Upload + broadcast ── */
  const uploadAndSend = async (item, extraFields = {}) => {
    const tempId = Math.random().toString(36).slice(2);

    // Show local preview immediately
    setMessages(prev => [...prev, {
      id: tempId,
      sender: name,
      type: item.type,
      localUrl: item.localUrl,
      fileUrl: null,
      uploading: true,
      timestamp: Date.now(),
      replyToId: replyTo?.id || null,
      ...extraFields,
    }]);
    setReplyTo(null);

    try {
      const form = new FormData();
      form.append("file", item.file);
      form.append("sender", name);
      const res = await fetch(UPLOAD_URL, { method: "POST", body: form });
      const { fileUrl } = await res.json();

      // ── Register fileUrl BEFORE publishing so subscriber can match it instantly ──
      sentFileUrls.current.add(fileUrl);

      // Swap optimistic preview → real URL
      setMessages(prev => prev.map(m =>
        m.id === tempId ? { ...m, fileUrl, uploading: false } : m
      ));

      // Broadcast to everyone else
      clientRef.current?.publish({
        destination: "/app/chat",
        body: JSON.stringify({
          sender: name,
          type: item.type,
          content: "",
          fileUrl,
          timestamp: Date.now(),
          replyToId: extraFields.replyToId || null,
          duration:  extraFields.duration  || null,
        }),
      });

    } catch {
      setMessages(prev => prev.filter(m => m.id !== tempId));
      alert("Upload failed. Please try again.");
    }
  };

  /* ── Combined send ── */
  const handleSend = async () => {
    if (pendingFiles.length > 0) {
      for (const item of pendingFiles) await uploadAndSend(item);
      setPendingFiles([]);
    }
    if (input.trim()) sendText();
  };

  /* ── Voice recording ── */
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      recChunks.current = [];
      mr.ondataavailable = e => { if (e.data.size > 0) recChunks.current.push(e.data); };
      mr.onstop = async () => {
        const blob     = new Blob(recChunks.current, { type: "audio/webm" });
        const file     = new File([blob], `voice_${Date.now()}.webm`, { type: "audio/webm" });
        const localUrl = URL.createObjectURL(blob);
        const duration = recSeconds;
        stream.getTracks().forEach(t => t.stop());
        await uploadAndSend(
          { file, localUrl, type: "VOICE" },
          { duration, replyToId: replyTo?.id || null }
        );
        setRecSeconds(0);
      };
      mr.start();
      mediaRecRef.current = mr;
      setRecording(true);
      recTimer.current = setInterval(() => setRecSeconds(s => s + 1), 1000);
    } catch {
      alert("Microphone access denied.");
    }
  };

  const stopRecording = () => {
    mediaRecRef.current?.stop();
    clearInterval(recTimer.current);
    setRecording(false);
  };

  const cancelRecording = () => {
    if (mediaRecRef.current?.state !== "inactive") {
      mediaRecRef.current.ondataavailable = null;
      mediaRecRef.current.onstop = null;
      mediaRecRef.current.stop();
      mediaRecRef.current.stream?.getTracks().forEach(t => t.stop());
    }
    clearInterval(recTimer.current);
    setRecording(false);
    setRecSeconds(0);
    recChunks.current = [];
  };

  const handleReply = (msg) => {
    setReplyTo(msg);
    inputRef.current?.focus();
  };

  /* ── Group bubbles ── */
  const grouped = messages.map((msg, i) => {
    const prev = messages[i - 1], next = messages[i + 1];
    const sp = prev && prev.sender === msg.sender && prev.type !== "JOIN" && prev.type !== "LEAVE";
    const sn = next && next.sender === msg.sender && next.type !== "JOIN" && next.type !== "LEAVE";
    let pos = "single";
    if (sp && sn) pos = "middle";
    else if (sp)  pos = "bottom";
    else if (sn)  pos = "top";
    return { msg, showAvatar: !sn, showName: !sp, pos };
  });

  /* ── JOIN SCREEN ── */
  if (!joined) return (
    <>
      <style>{CSS}</style>
      <div className="app-bg">
        <div className="join-wrap">
          <div className="join-card">
            <span className="join-emoji">💬</span>
            <h1 className="join-title">Join the Chat</h1>
            <p className="join-sub">Pick a name and jump right in ✨</p>
            <input
              className="join-input"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && name.trim() && setJoined(true)}
              placeholder="Your name…"
              autoFocus
            />
            <button className="join-btn" disabled={!name.trim()} onClick={() => setJoined(true)}>
              Start Chatting 🌸
            </button>
          </div>
        </div>
      </div>
    </>
  );

  /* ── CHAT SCREEN ── */
  let lastDate = null;
  const onlineCount = onlineUsers.filter(u => u.online).length;

  return (
    <>
      <style>{CSS}</style>
      <div className="app-bg">
        <div className="chat-shell">

          {/* HEADER */}
          <div className="chat-header">
            <div className="header-av">🌷</div>
            <div>
              <div className="header-name">Petal Chat</div>
              <div className="header-sub">
                {connected ? `${onlineCount} online now` : "Reconnecting…"}
              </div>
            </div>
            <div className="header-right">
              <div className="msg-av" style={{ background: colorFor(name) }} title={name}>
                {initials(name)}
              </div>
            </div>
          </div>

          {/* ONLINE PANEL */}
          {onlineUsers.length > 0 && (
            <div className="online-panel">
              <span className="online-label">People:</span>
              {onlineUsers.map(u => (
                <div className="o-av-wrap" key={u.name}>
                  <div className="o-av" style={{ background: colorFor(u.name) }}>{initials(u.name)}</div>
                  <span className={`o-dot ${u.online ? "on" : "off"}`} />
                  <span className="o-name-tip">{u.name}{u.online ? " 🟢" : " ⚫"}</span>
                </div>
              ))}
            </div>
          )}

          {/* MESSAGES */}
          <div className="messages-area">
            {messages.length === 0
              ? <div className="empty"><span>💌</span><p>No messages yet — say something!</p></div>
              : grouped.map(({ msg, showAvatar, showName, pos }) => {
                  const d = fmtDate(msg.timestamp);
                  const sep = d !== lastDate
                    ? (lastDate = d, <div className="date-sep" key={`sep-${msg.id}`}>{d}</div>)
                    : null;
                  return (
                    <>
                      {sep}
                      <MsgBubble
                        key={msg.id}
                        msg={msg}
                        isMe={msg.sender === name}
                        showAvatar={showAvatar}
                        showName={showName}
                        pos={pos}
                        allMessages={messages}
                        onMedia={(src, type) => setLightbox({ src, type })}
                        onReply={handleReply}
                      />
                    </>
                  );
                })
            }
            <div ref={bottomRef} />
          </div>

          {/* PREVIEW STRIP */}
          {pendingFiles.length > 0 && (
            <div className="preview-strip">
              {pendingFiles.map((item, i) => (
                <div className="preview-item" key={i}>
                  {item.type === "IMAGE"
                    ? <img src={item.localUrl} alt="" />
                    : <video src={item.localUrl} />}
                  <span className="preview-badge">{item.type === "VIDEO" ? "VID" : "IMG"}</span>
                  <button
                    className="preview-remove"
                    onClick={() => setPendingFiles(p => p.filter((_, j) => j !== i))}
                  ><IconClose /></button>
                </div>
              ))}
            </div>
          )}

          {/* RECORDING BAR */}
          {recording && (
            <div className="recording-bar">
              <div className="rec-dot" />
              <span className="rec-label">Recording…</span>
              <span className="rec-timer">{fmtDuration(recSeconds)}</span>
              <button className="rec-cancel" onClick={cancelRecording}><IconClose /></button>
            </div>
          )}

          {/* REPLY BAR */}
          {replyTo && (
            <div className="reply-bar">
              <div className="reply-bar-content">
                <div className="reply-bar-label">↩ Replying to {replyTo.sender}</div>
                <div className="reply-bar-text">{snippetOf(replyTo)}</div>
              </div>
              <button className="reply-bar-close" onClick={() => setReplyTo(null)}><IconClose /></button>
            </div>
          )}

          {/* INPUT BAR */}
          <div className="input-bar">
            <input
              ref={fileRef}
              className="file-input"
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={handleFilePick}
            />
            <div className="input-row">
              <button
                className={`icon-btn${recording ? " recording" : ""}`}
                title={recording ? "Send voice" : "Voice message"}
                onClick={recording ? stopRecording : startRecording}
              >
                {recording ? <IconMicRecording /> : <IconMic />}
              </button>
              <input
                ref={inputRef}
                className="msg-input"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend()}
                placeholder={
                  recording ? "Recording… tap mic to send"
                  : replyTo  ? `Reply to ${replyTo.sender}…`
                  : "Aa"
                }
                disabled={recording}
              />
              <button className="icon-btn" title="Send photo or video" onClick={() => fileRef.current?.click()}>
                <IconMedia />
              </button>
              <button
                className="send-btn"
                onClick={handleSend}
                disabled={(!input.trim() && pendingFiles.length === 0) || recording}
              >
                <IconSend />
              </button>
            </div>
          </div>

        </div>
      </div>

      {lightbox && (
        <Lightbox src={lightbox.src} type={lightbox.type} onClose={() => setLightbox(null)} />
      )}
    </>
  );
}