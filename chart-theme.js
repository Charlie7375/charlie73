/* 차트 공통 그림체 — 흰 바탕 FT · 검은 바탕 블룸버그 단말.
   생성: scripts/chart_theme.py · 이 파일이 그림체의 유일한 원본이다.

   ⚠ 이 파일은 **chart.umd.js 바로 뒤**에 실려야 한다.
     차트를 만드는 인라인 스크립트보다 앞이어야 생성자를 감쌀 수 있다.

   왜 생성자를 감싸나 — 두 번 틀리고 알아낸 것(2026-08-05)
     · beforeInit 에서 해석된 options 를 고쳤다 → 전 페이지 차트가 사라졌다
     · 다 그린 뒤 chart.options 를 고쳤다 → 아무것도 안 바뀌었다.
       Chart.js 4 의 chart.options 는 해석이 끝난 프록시라 update() 때 버려진다.
       게다가 프록시에 쓰다 내부가 꼬여 «Recursion detected» 로 마우스오버까지 죽었다.
     · 지금 — 페이지가 넘기는 «날것» 설정을 Chart 가 보기 전에 고친다.
       프록시가 아직 없으니 꼬일 것이 없다. 실패하면 원래 설정 그대로 넘긴다.

   손볼 때 여기만 고치면 된다. 고친 뒤엔 chart_theme.py 를 다시 돌려라(`?v=` 갱신). */
(function(){
'use strict';
var _C = window.Chart;
if (!_C || _C.__ct) return;          /* Chart.js 가 아직 없거나 이미 감쌌으면 그만 */

/* ⚠ 색은 «갈아 끼우지» 않는다. 색조(hue)를 그대로 두고 **밝기만** 올린다.
   처음엔 흰 바탕 FT · 검은 바탕 블룸버그로 팔레트를 통째로 바꿨는데,
   본문이 «신용융자(주황)», «파란 선», «붉은 점»처럼 **색을 말로 지칭한 곳이 209군데**였다.
   팔레트를 갈면 그 209군데가 전부 거짓말이 된다(실제로 주황 선이 청록이 됐다).
   → 주황은 주황으로, 파랑은 파랑으로 두고, 검은 배경에서만 밝게 띄운다.
     블룸버그 단말이 앰버·시안을 쓰는 이유도 «그 색이라서»가 아니라
     «검은 배경에서 뜨는 밝기라서»다. 우리는 밝기만 빌린다. */
function dark(){ return document.documentElement.classList.contains('theme-dark'); }

function _hsl(c){
  if (typeof c !== 'string') return null;
  var s = c.trim(), r, g, b, m;
  if (s.charAt(0) === '#') {
    if (s.length === 4) s = '#' + s[1]+s[1] + s[2]+s[2] + s[3]+s[3];
    if (s.length !== 7) return null;
    r = parseInt(s.substr(1,2),16); g = parseInt(s.substr(3,2),16); b = parseInt(s.substr(5,2),16);
  } else if ((m = s.match(/^rgba?\(([^)]+)\)$/i))) {
    var q = m[1].split(',');
    r = parseFloat(q[0]); g = parseFloat(q[1]); b = parseFloat(q[2]);
    if (q.length > 3 && parseFloat(q[3]) < .5) return null;   /* 반투명은 손대지 않는다 */
  } else return null;
  if (!isFinite(r) || !isFinite(g) || !isFinite(b)) return null;
  r/=255; g/=255; b/=255;
  var mx = Math.max(r,g,b), mn = Math.min(r,g,b), h = 0, sa = 0, l = (mx+mn)/2, d2 = mx-mn;
  if (d2) {
    sa = l > .5 ? d2/(2-mx-mn) : d2/(mx+mn);
    h = mx === r ? ((g-b)/d2 + (g<b?6:0)) : mx === g ? ((b-r)/d2 + 2) : ((r-g)/d2 + 4);
    h *= 60;
  }
  return [h, sa, l];
}
/* 검은 배경에서 뜨도록 밝기를 올린다. 색조는 그대로. */
function shade(c){
  if (!dark()) return c;                       /* 흰 바탕이면 페이지 색 그대로 */
  var v = _hsl(c);
  if (!v) return c;
  /* 2026-11-29 — 회색(채도 .25 미만)은 채도를 올리지 않는다. 올리면 회색 막대·선이 파랗게 됐다(us-panic-rates 다크) */
  var h = v[0], s = v[1] < .25 ? v[1] : Math.min(.92, Math.max(v[1], .55)), l = Math.max(v[2], .62);
  return 'hsl(' + Math.round(h) + ',' + Math.round(s*100) + '%,' + Math.round(l*100) + '%)';
}
function grid(){ return dark() ? 'rgba(255,255,255,.075)' : 'rgba(15,23,42,.07)'; }
function dim(){  return dark() ? '#8B949E' : '#5b6470'; }
function ink(){  return dark() ? '#E8E6E1' : '#0f172a'; }
function surf(){ return dark() ? '#0E1116' : '#ffffff'; }
function up(){   return dark() ? '#EF5350' : '#d21f3c'; }
function dn(){   return dark() ? '#4DD0E1' : '#1161c4'; }
function base(){ return dark() ? 'rgba(255,255,255,.22)' : 'rgba(15,23,42,.20)'; }
function line(){ return dark() ? 'rgba(255,255,255,.16)' : 'rgba(15,23,42,.14)'; }
/* 이름표 앞의 색딱지. 띠 계열(«인플레이션 시대»)은 화면에 7% 투명도로 깔리는데,
   그 값을 9px 딱지에 그대로 칠하면 **아무 색도 안 보인다** — 이름표가 셋인데
   딱지는 셋 다 빈칸이 된다. 색조는 그대로 두고 **불투명도만** 올린다.
   (팔레트를 갈지 않고 밝기만 올리는 shade() 와 같은 원칙이다.) */
function key(c){
  if (typeof c !== 'string') return dim();
  var m = c.match(/^rgba\(([^)]+)\)$/i);
  if (!m) return c;
  var q = m[1].split(',');
  if (q.length < 4 || !(parseFloat(q[3]) < .5)) return c;
  return 'rgba(' + q[0].trim() + ',' + q[1].trim() + ',' + q[2].trim() + ',.6)';
}

/* 소수 자리 — 값 크기에 맞춘다. 지수 2,900 에 소수 둘은 군더더기다. */
function nfmt(v){
  var a = Math.abs(v);
  if (a >= 1000) return v.toLocaleString('ko-KR', {maximumFractionDigits:0});
  if (a >= 100)  return v.toFixed(0);
  if (a >= 10)   return v.toFixed(1);
  return v.toFixed(2);
}
function num(q){
  if (typeof q === 'number') return q;
  if (q && typeof q.y === 'number') return q.y;
  return null;
}
function lastOf(d){
  for (var i = d.data.length - 1; i >= 0; i--) { var v = num(d.data[i]); if (v !== null) return v; }
  return null;
}
/* 시대 띠인가 — 축을 가득 채우려고 같은 값을 늘어놓은 배경 계열이다.
   (2026-09-03 상수님 «인플레이션·디플레이션 시기를 배경으로 구분»)
   ⚠ 이것을 «지금 값» 타일로 그리면 «인플레이션 시대 5.9» 같은 **뜻 없는 숫자**가 나온다.
     5.9 는 띠의 높이일 뿐이다. 실제로 us-credit-spread 에서 그렇게 나왔다.
     gold-rates 는 계열이 다섯을 넘어 이름표만 나오는 바람에 여태 안 보였다.
   → 띠가 하나라도 있으면 그 차트는 **숫자를 접고 이름표만** 낸다. 띠도 켜고 끌 수 있다. */
function isBand(d){
  /* ⚠ borderWidth 로 가리면 안 된다. 이 파일의 tweak() 이 **먼저 돌면서**
     선 계열의 borderWidth 를 2 로 덮어쓴다. 그래서 «0 이면 띠»는 언제나 거짓이었다.
     실제로 그렇게 짰다가 «인플레이션 시대 5.98» 이 그대로 나왔다.
     → 채움이 있고 값이 하나도 안 변하면 띠다. 선은 값이 변한다. */
  if (!d.fill) return false;
  var v = [], i;
  for (i = 0; i < d.data.length; i++) { var x = num(d.data[i]); if (x !== null) v.push(x); }
  if (v.length < 3) return false;
  for (i = 1; i < v.length; i++) if (v[i] !== v[0]) return false;
  return true;
}
/* 기준선(과열 110·과매도 90 처럼 값이 안 변하는 점선)인가.
   데이터가 아니라 눈금이므로 색을 가질 이유가 없다. */
function isBase(d){
  if (!d.borderDash || !d.borderDash.length) return false;
  var v = [], i;
  for (i = 0; i < d.data.length; i++) { var x = num(d.data[i]); if (x !== null) v.push(x); }
  if (v.length < 3) return false;
  for (i = 1; i < v.length; i++) if (v[i] !== v[0]) return false;
  return true;
}

/* ── 2026-12-11 그림체 개편 (상수님 «가독성이 높고, 다차원도 가능한 것으로 · 심플하고 세련되게» → 시안 2번)
   ① 선의 위계 — 생성기가 굵기로 주인공을 정해 둔 차트는 그 차이를 살린다(예전에는 전부 2 로 덮었다)
   ② 선 끝 이름표 — 계열 2~4개이고 오른쪽 축이 없으면 이름을 선 끝에 적는다(숫자는 위 읽기 줄에)
   ③ 세로 안내선 + 읽기 줄 — 마우스가 있는 날의 값을 차트 위 한 줄에 읽어 준다
   ④ 가로축 — 날짜 꼴 라벨은 달·해 단위로만 적는다
   색은 그대로다. 본문이 색을 말로 가리키는 곳이 많아 굵기·배치·읽는 방법만 바꾼다. */
var FONTS = '"Nanum Gothic","나눔고딕","Noto Sans KR",-apple-system,sans-serif';
var _mc = null;
function textw(t){
  try{
    if (!_mc) _mc = document.createElement('canvas').getContext('2d');
    _mc.font = '700 11.5px ' + FONTS;
    var w = +_mc.measureText(String(t)).width;
    if (isFinite(w) && w > 0) return w;
  }catch(e){}
  return String(t).length * 10;
}
/* 캔버스가 놓일 칸의 너비. 못 구하면 0(=넓은 화면으로 본다) */
function cwOf(item){
  try{
    var el = item;
    if (typeof el === 'string') el = document.getElementById(el);
    if (el && el.canvas) el = el.canvas;
    var w = (el && el.parentNode && el.parentNode.clientWidth) || (el && el.clientWidth) || 0;
    return (+w) || 0;
  }catch(e){ return 0; }
}
/* 가로축 글자 — 라벨이 날짜 꼴(YY-MM-DD · YYYY-MM-DD · YYYY-MM)이면 달·해가 바뀌는 칸에만 적는다.
   생성기가 눈금 글자를 직접 정한 차트(ticks.callback)는 건드리지 않는다. */
function xmap(L, cw){
  if (!L || L.length < 36) return null;
  var kind = null, i, step = Math.max(1, Math.floor(L.length / 24));
  var RE = {d2:/^\d\d-\d\d-\d\d$/, d4:/^\d{4}-\d\d-\d\d$/, m4:/^\d{4}-\d\d$/};
  for (var k in RE) { if (typeof L[0] === 'string' && RE[k].test(L[0])) { kind = k; break; } }
  if (!kind) return null;
  for (i = 0; i < L.length; i += step) if (typeof L[i] !== 'string' || !RE[kind].test(L[i])) return null;
  if (typeof L[L.length-1] !== 'string' || !RE[kind].test(L[L.length-1])) return null;
  function ym(s){ return kind === 'd2' ? [parseInt(s.substr(0,2),10), parseInt(s.substr(3,2),10)]
                                       : [parseInt(s.substr(0,4),10), parseInt(s.substr(5,2),10)]; }
  var marks = [], prev = -1;
  for (i = 0; i < L.length; i++) {
    var q = ym(L[i]), key = q[0]*12 + q[1]-1;
    if (key !== prev) { if (i > 0 || kind === 'm4') marks.push({i:i, y:q[0], m:q[1], k:key}); prev = key; }
  }
  if (marks.length < 3) return null;
  var cap = (cw && cw < 520) ? 5 : 9, steps = [1,2,3,6,12,24,60,120,240], st = 240, n, s;
  for (s = 0; s < steps.length; s++) {
    n = 0; for (i = 0; i < marks.length; i++) if (marks[i].k % steps[s] === 0) n++;
    if (n <= cap) { st = steps[s]; break; }
  }
  var map = {}, first = true;
  marks.forEach(function(mk){
    if (mk.k % st !== 0) return;
    var yy = kind === 'd2' ? (mk.y < 10 ? '0' + mk.y : '' + mk.y) : ('' + mk.y);
    map[mk.i] = st >= 12 ? (kind === 'd2' ? yy + '년' : yy)
              : ((first || mk.m === 1) ? (kind === 'd2' ? yy : yy.substr(2)) + '년 ' + mk.m + '월' : mk.m + '월');
    first = false;
  });
  return map;
}
function xticks(cfg, o, cw){
  var L = cfg.data && cfg.data.labels;
  if (o.indexAxis === 'y') return;
  var sx = o.scales.x;
  if (!sx || (sx.type && sx.type !== 'category')) return;
  if (sx.ticks && sx.ticks.callback && !sx.ticks.callback.__ct) return;
  if (!xmap(L, cw)) return;
  /* ⚠ 눈금 글자를 미리 계산해 두면 안 된다. 기간 버튼은 차트를 새로 만들지 않고 라벨만 갈아 끼우고 update() 한다 —
     그러면 옛 기간의 칸 번호로 글자를 찍는다(6개월을 눌렀는데 «25년 7월»이 나왔다, 2026-12-11 시험).
     → 그릴 때마다 살아 있는 라벨을 보고, 라벨이 바뀌었을 때만 다시 계산한다. */
  var cb = function(v){
    var LL = (this && this.chart && this.chart.data && this.chart.data.labels) || L;
    if (cb.__L !== LL || cb.__n !== LL.length) { cb.__L = LL; cb.__n = LL.length; cb.__m = xmap(LL, cw); }
    return cb.__m ? cb.__m[v] : LL[v];
  };
  cb.__ct = 1;
  sx.ticks = Object.assign({}, sx.ticks, {autoSkip:false, maxRotation:0, minRotation:0, callback:cb});
}

/* ── 날것 설정 고치기 ─ Chart 가 보기 전에. 여러 번 돌려도 같은 결과가 되게 한다 ── */
function tweak(cfg, cw){
  var o = cfg.options = cfg.options || {};
  o.plugins = o.plugins || {};
  o.plugins.legend = Object.assign({}, o.plugins.legend, {display:false});
  /* 읽기 줄이 값을 읽어 주는 선 차트는 떠다니는 말풍선을 끈다.
     생성기가 말풍선 글을 직접 쓴 차트(callbacks·external)와 막대·점 차트는 그대로 둔다. */
  var tp0 = o.plugins.tooltip || {};
  if (cfg.__tp0 === undefined) cfg.__tp0 = !!(tp0.callbacks || tp0.external);
  var isLine = (cfg.type || 'line') === 'line';
  var quiet = isLine && !cfg.__tp0 && !o.ctChips && o.indexAxis !== 'y';
  o.plugins.tooltip = Object.assign({}, o.plugins.tooltip, {
    enabled:(tp0.enabled === false) ? false : !quiet, mode:'index', intersect:false,
    backgroundColor: dark() ? 'rgba(14,17,22,.97)' : 'rgba(255,255,255,.97)',
    titleColor: ink(), bodyColor: ink(),
    borderColor: dark() ? 'rgba(255,255,255,.14)' : 'rgba(15,23,42,.12)',
    borderWidth:1, cornerRadius:10, padding:11,
    usePointStyle:true, boxWidth:8, boxHeight:8, boxPadding:6,
    titleFont:{size:12, weight:'600'}, bodyFont:{size:12.5}
  });
  o.interaction = {mode:'index', intersect:false};

  o.scales = o.scales || {};
  var rightAxis = false;
  Object.keys(o.scales).forEach(function(k){
    var s = o.scales[k] = Object.assign({}, o.scales[k]);
    s.border = {display:false};                                  /* 축 테두리 제거 */
    s.grid = Object.assign({}, s.grid, {color:grid(), drawTicks:false, lineWidth:1});
    if (/^x/.test(k)) s.grid.display = false;                    /* 세로 격자 없음 */
    s.ticks = Object.assign({}, s.ticks, {color:dim(), padding:8, font:{size:11.5}});
    if (/^y/.test(k) && s.ticks.maxTicksLimit === undefined) s.ticks.maxTicksLimit = 5;
    if (/^y/.test(k) && s.position === 'right' && s.display !== false) rightAxis = true;
  });
  try { xticks(cfg, o, cw); } catch(e) {}

  var bar0 = (cfg.type === 'bar'), lines = [];
  ((cfg.data && cfg.data.datasets) || []).forEach(function(d, i){
    /* 원래 색을 한 번만 보관한다. 테마를 오갈 때 이 값에서 다시 계산한다 */
    if (d.__c0 === undefined) d.__c0 = d.borderColor;
    if (d.__b0 === undefined) d.__b0 = d.backgroundColor;
    if (d.__w0 === undefined) d.__w0 = (typeof d.borderWidth === 'number') ? d.borderWidth : 2;
    if (isBase(d)) { d.borderColor = base(); d.borderWidth = 1; d.pointRadius = 0; return; }
    /* 점 계열(선을 끈 데이터셋)은 점이 자료다 — 점 크기를 지우지 않는다 (2026-09-09 flow-extremes 에서 점 132개가 사라졌다) */
    if (d.showLine === false || cfg.type === 'scatter') { d.borderColor = shade(d.__c0); if (typeof d.__b0 === 'string') d.backgroundColor = shade(d.__b0); if (!d.pointRadius) d.pointRadius = 3; return; }
    d.borderColor = shade(d.__c0);              /* 색조 유지 · 어두울 때만 밝기 ↑ */
    if (typeof d.__b0 === 'string') d.backgroundColor = shade(d.__b0);
    if (bar0 || d.type === 'bar') {
      d.borderRadius = 4; d.borderSkipped = false;
    } else {
      d.borderWidth = 2; d.pointRadius = 0;
      d.pointHoverRadius = 4; d.pointHitRadius = 10;
      if (d.tension === undefined) d.tension = .28;
      if (d.__w0 > 0) lines.push(d);            /* 굵기 0 은 배경 띠다 — 위계에 넣지 않는다 */
    }
  });

  /* ① 선의 위계 — 생성기가 굵기를 0.4 이상 다르게 준 차트만. 같게 준 차트는 예전 그대로 2 다. */
  var mx = -1, mn = 99;
  lines.forEach(function(d){ if (d.__w0 > mx) mx = d.__w0; if (d.__w0 < mn) mn = d.__w0; });
  var tiered = lines.length > 1 && (mx - mn) >= .4;
  lines.forEach(function(d){
    d.__hero = tiered && d.__w0 >= mx - .01;
    if (tiered) d.borderWidth = d.__hero ? 2.3 : Math.max(1.2, Math.min(1.7, d.__w0));
  });

  /* ② 선 끝 이름표 자리 — 오른쪽 여백을 벌린다. 조건이 안 맞으면 예전 그대로(끝 점만). */
  if (cfg.__lp0 === undefined) cfg.__lp0 = (o.layout && o.layout.padding !== undefined) ? o.layout.padding : null;
  var named = lines.filter(function(d){ return d.label && !isBand(d); });
  o.ctEnd = false;
  if (isLine && !rightAxis && o.indexAxis !== 'y' && named.length >= 2 && named.length <= 4) {
    var w = 0; named.forEach(function(d){ var t = textw(d.label); if (t > w) w = t; });
    if (w <= ((cw && cw < 520) ? 66 : 128)) {
      var p0 = cfg.__lp0, pad = Math.ceil(w) + 18, pp;
      if (typeof p0 === 'number') pp = {top:p0, bottom:p0, left:p0, right:Math.max(p0, pad)};
      else { pp = Object.assign({}, p0 || {}); pp.right = Math.max(+pp.right || 0, pad); }
      o.layout = Object.assign({}, o.layout, {padding:pp});
      o.ctEnd = true;
    }
  }
  if (!o.ctEnd && cfg.__lp0 !== undefined && o.layout) {
    if (cfg.__lp0 === null) { o.layout = Object.assign({}, o.layout); delete o.layout.padding; }
    else o.layout = Object.assign({}, o.layout, {padding:cfg.__lp0});
  }

  /* ③ 층 패널 (2026-12-11) — 축이 2개인 그림을 위아래 칸으로 나눈 것. 생성기가 칸마다 차트를 1개씩 만들고
     options.ctGroup(같은 이름끼리 한 묶음) · options.ctPanel('top'|'mid'|'bottom')을 준다.
     여기서 하는 일은 3가지다 — 왼쪽 축 폭과 오른쪽 여백을 맞춰 가로 위치를 칸끼리 같게 하고,
     맨 아래 칸에만 가로축 글자를 남기고, 0선을 진하게 긋는다(options.ctZero).
     마우스 칸은 afterEvent 가 묶음 전체에 전한다. */
  if (o.ctGroup) {
    var aw = (cw && cw < 520) ? 54 : (o.ctAxisW || 76);
    Object.keys(o.scales).forEach(function(k){
      var s = o.scales[k];
      if (/^y/.test(k) && s.position !== 'right' && s.display !== false) {   /* 숨은 축(yBand)은 폭을 잡지 않는다 */
        s.afterFit = function(a){ a.width = aw; };
        if (cw && cw < 520 && s.title) s.title = Object.assign({}, s.title, {display:false});
        if (o.ctZero) s.grid = Object.assign({}, s.grid, {
          color: function(c){ return (c.tick && c.tick.value === 0) ? base() : grid(); }});
      }
      if (/^x/.test(k) && o.ctPanel && o.ctPanel !== 'bottom')
        s.ticks = Object.assign({}, s.ticks, {display:false});
    });
    var lp = (o.layout && o.layout.padding), pr;
    if (typeof lp === 'number') lp = {top:lp, bottom:lp, left:lp, right:lp};
    lp = Object.assign({}, lp || {});
    pr = Math.max(+lp.right || 0, GPAD[o.ctGroup] || 0);
    GPAD[o.ctGroup] = pr; lp.right = pr;
    /* autoPadding 을 끈다 — 점 계열(반지름 5~7)이 있는 칸만 Chart.js 가 여백을 더 넣어 칸끼리 7px 어긋났다(2026-12-11 rcLong). */
    o.layout = Object.assign({}, o.layout, {padding:lp, autoPadding:false});
  }
}
var GPAD = {};
/* 여백을 같게 줘도 그림 영역이 어긋나는 칸이 있다(막대 칸의 기운 눈금 글자 등 — 2026-12-11 deleveraging 8px).
   만든 뒤에 실제 그림 영역을 재서, 넓은 칸에 그만큼 여백을 더한다. 화면 크기가 바뀌면 다시 잰다. */
var ALT = {};
function alignSoon(g){
  if (!g || typeof setTimeout !== 'function') return;
  if (ALT[g]) clearTimeout(ALT[g]);
  ALT[g] = setTimeout(function(){ ALT[g] = 0; try { align(g); } catch(e) {} }, 80);
}
function align(g){
  var cs = LIVE.filter(function(e){ return e.c && e.c.canvas && e.c.chartArea && e.cfg.options && e.cfg.options.ctGroup === g; });
  if (cs.length < 2) return;
  var R = Math.min.apply(null, cs.map(function(e){ return e.c.chartArea.right; }));
  var L = Math.max.apply(null, cs.map(function(e){ return e.c.chartArea.left; }));
  cs.forEach(function(e){
    var a = e.c.chartArea, dr = a.right - R, dl = L - a.left;
    if (dr < 0.5 && dl < 0.5) return;
    var lay = e.c.options.layout || (e.c.options.layout = {}), p = lay.padding;
    if (typeof p !== 'object' || !p) p = {top:+p || 0, bottom:+p || 0, left:+p || 0, right:+p || 0};
    lay.padding = {top:p.top || 0, bottom:p.bottom || 0, left:(+p.left || 0) + Math.max(0, dl), right:(+p.right || 0) + Math.max(0, dr)};
    e.c.__ctAligning = 1; e.c.update('none'); e.c.__ctAligning = 0;
  });
}
/* 묶음의 오른쪽 여백은 가장 넓은 칸을 따른다. 먼저 만든 칸이 좁으면 그 칸을 다시 만든다. */
function regroup(g, self){
  LIVE.forEach(function(e){
    try{
      if (e.c === self || !e.cfg.options || e.cfg.options.ctGroup !== g) return;
      var lp = e.cfg.options.layout && e.cfg.options.layout.padding;
      if (lp && +lp.right >= GPAD[g]) return;
      var cv = e.c.canvas, keep = e.cfg.options.animation;
      e.c.destroy(); tweak(e.cfg, cwOf(cv));
      e.cfg.options.animation = false; e.c = new _C(cv, e.cfg); e.cfg.options.animation = keep;
    }catch(err){}
  });
}

/* ── 칸 나누기 (2026-12-11) — options.ctSplit 을 준 차트에서 보조 세로축(y1·y2…)의 계열을 떼어 칸을 따로 만든다.
   'above'(기본) 는 보조 축 칸이 위, 'below' 는 아래다. 가로축 글자는 맨 아래 칸에만 남는다.
   생성기는 차트를 예전처럼 1개만 만든다 — 캔버스·설정·플러그인을 여기서 복제한다.
   ⚠ 나눈 칸은 말풍선을 끈다(읽기 줄이 묶음 전체 값을 읽는다).
   ⚠ 생성기가 차트에 직접 건 플러그인(표시·띠)은 원래 칸에만 남긴다 — 주 축 값으로 자리를 잡는 표시가 다른 칸에 엉뚱하게 찍힌다.
     띠처럼 모든 칸에 그려야 하는 것은 options.ctSplitKeep 에 플러그인 id 를 준다(['eraBands']).
   ⚠ 페이지가 chart.data.datasets[k] 를 번호로 고치는 차트(기간 버튼 등)는 번호가 바뀌므로 켜기 전에 확인한다. */
var GID = 0;
/* ctSplitKeep — true 면 전부, 배열이면 그 id 의 플러그인만 보조 칸에도 건다(예: ['eraBands'] 국면 띠). */
function keepPl(pl, keep){
  if (!pl || !keep) return [];
  if (keep === true) return pl;
  return pl.filter(function(p){ return p && keep.indexOf(p.id) >= 0; });
}
/* 표시(dpmarks)는 전역 플러그인이라 모든 칸에서 돈다 — 칸마다 그 축의 표시만 남긴다(2026-12-11 dollar-kospi: 달러의 최고·최저 점이 코스피 칸에도 찍혔다). */
function marksFor(pl, k){
  if (!pl || !pl.dpmarks || !pl.dpmarks.M) return pl;
  var M = {}, src = pl.dpmarks.M;
  Object.keys(src).forEach(function(l){ var m = src[l]; if (m && (m.ax || 'y') === k) M[l] = Object.assign({}, m, {ax:'y'}); });
  return Object.assign({}, pl, {dpmarks:Object.assign({}, pl.dpmarks, {M:M})});
}
/* 보조 칸에는 차트 제목(plugins.title)을 다시 적지 않는다 — 칸마다 같은 제목이 찍혔다(2026-12-11 foreign-share · experts). */
function noTitle(pl){
  if (!pl || !pl.title) return pl;
  return Object.assign({}, pl, {title:Object.assign({}, pl.title, {display:false})});
}
function split(item, cfg){
  var o = cfg.options;
  if (!o || !o.ctSplit || cfg.__split || !document.createElement) return null;
  var cv = (item && item.canvas) ? item.canvas : (typeof item === 'string' ? document.getElementById(item) : item);
  var box = cv && cv.parentNode;
  if (!box || !box.parentNode || !box.parentNode.insertBefore) return null;
  var sc = o.scales || {}, ds = (cfg.data && cfg.data.datasets) || [], used = {};
  ds.forEach(function(d){ used[d.yAxisID || 'y'] = 1; });
  var ys = Object.keys(used).filter(function(k){ return /^y/.test(k); });
  var main = used.y ? 'y' : ys[0];
  var others = ys.filter(function(k){ return k !== main; });
  if (!others.length) return null;
  cfg.__split = 1;
  var above = (o.ctSplit !== 'below');
  var g = 'ct-' + (cv.id || ('g' + (++GID)));
  var h = box.clientHeight || 360, out = [], ref = above ? box : box.nextSibling;
  var noTip = function(pl){ return Object.assign({}, pl, {tooltip:{enabled:false}}); };
  /* 배경 띠 계열(ctBand:true) — 시대·공황 구간을 «가득 채운 계열»로 그리는 그림은 칸을 나누면
     띠가 한 칸에만 남는다. 다른 칸에는 숨은 축 yBand 에 사본을 깔아 모든 칸에 같은 띠가 보이게 한다.
     사본은 범례에서 뺀다(같은 이름이 칸마다 되풀이된다). */
  var bset = ds.filter(function(d){ return d.ctBand; });
  var bandCopies = function(k){ return bset.filter(function(d){ return (d.yAxisID || 'y') !== k; }).map(function(d){
    var c = Object.assign({}, d); c.yAxisID = 'yBand'; c.ctBandCopy = 1; return c; }); };
  var bandScale = function(){ var mx = 1, mn = 0; bset.forEach(function(d){
      (d.data || []).forEach(function(v){ if (typeof v === 'number' && v > mx) mx = v; });
      if (d.fill && typeof d.fill === 'object' && typeof d.fill.value === 'number' && d.fill.value < mn) mn = d.fill.value; });
    return {display:false, position:'left', min:mn, max:mx, grid:{display:false}}; };
  var noCopyLegend = function(pl){ var lg = Object.assign({}, (pl && pl.legend) || {}), lb = Object.assign({}, lg.labels || {}), f0 = lb.filter;
    lb.filter = function(it, data){ var d = data && data.datasets && data.datasets[it.datasetIndex];
      return !(d && d.ctBandCopy) && (f0 ? f0(it, data) : true); };
    lg.labels = lb; return Object.assign({}, pl, {legend:lg}); };
  others.forEach(function(k, j){
    var id = (cv.id || g) + '__' + k, cv2 = document.getElementById(id), b2;
    if (cv2) { try { var p = _C.getChart(cv2); if (p) p.destroy(); } catch(e) {} }
    else {
      b2 = document.createElement('div'); b2.className = box.className || '';
      b2.style.cssText = 'position:relative;min-height:0;height:' + Math.round(Math.max(150, h * .42)) + 'px;margin:' + (above ? '0 0 10px' : '10px 0 0');
      cv2 = document.createElement('canvas'); cv2.id = id; cv2.setAttribute('role', 'img');
      b2.appendChild(cv2); box.parentNode.insertBefore(b2, ref);
    }
    var s2 = Object.assign({}, sc[k] || {}, {position:'left', display:true});
    s2.grid = Object.assign({}, s2.grid, {display:true, drawOnChartArea:true});
    var sc2 = {y:s2}; Object.keys(sc).forEach(function(x){ if (!/^y/.test(x)) sc2[x] = sc[x]; });
    var pan = above ? (j === 0 ? 'top' : 'mid') : (j === others.length - 1 ? 'bottom' : 'mid');
    var bc = bandCopies(k); if (bc.length) sc2.yBand = bandScale();
    var o2 = Object.assign({}, o, {ctSplit:false, ctGroup:g, ctPanel:pan, scales:sc2, plugins:noTitle(marksFor(noTip(o.plugins), k))});
    if (bc.length) o2.plugins = noCopyLegend(o2.plugins);
    var d2 = bc.concat(ds.filter(function(d){ return (d.yAxisID || 'y') === k; }).map(function(d){ var c = Object.assign({}, d); c.yAxisID = 'y'; return c; }));
    out.push({cv:cv2, cfg:{type:cfg.type, data:{labels:cfg.data.labels, datasets:d2}, options:o2, plugins:keepPl(cfg.plugins, o.ctSplitKeep), __tp0:false, __split:1}});
  });
  var bc0 = bandCopies(main);
  cfg.data.datasets = bc0.concat(ds.filter(function(d){ return (d.yAxisID || 'y') === main; }));
  var sc1 = {}; Object.keys(sc).forEach(function(x){ if (!/^y/.test(x) || x === main) sc1[x] = sc[x]; });
  if (bc0.length) sc1.yBand = bandScale();
  o.scales = sc1; o.ctGroup = g; o.ctPanel = above ? 'bottom' : 'top';
  o.plugins = noTip(o.plugins); cfg.__tp0 = false;
  if (bc0.length) o.plugins = noCopyLegend(o.plugins);
  if (main === 'y') o.plugins = marksFor(o.plugins, 'y');
  return out;
}

/* ── 생성자 감싸기 ── */
var LIVE = [];
function Wrapped(item, cfg){
  /* ★★ 2026-09-01 — 그 캔버스에 이미 물려 있는 차트를 **먼저 부순다.**
     Chart.js 는 캔버스 하나에 차트 둘을 허용하지 않고
     «Canvas is already in use ...» 로 던진다.
     페이지들은 대개 자기 변수(chart / CH.a)가 가리키는 것만 부수는데,
     그 변수가 실제로 캔버스에 물린 차트와 어긋나면 부수지 못한 채 새로 만들다 터진다.
     터지면 그 변수는 null 로 남고 **그 뒤로는 영영 못 그린다** — 화면에는
     «버튼을 눌러도 그림이 그대로»로만 보인다(kospi-dotcom 에서 실제로 그랬다).
     → 변수가 아니라 **캔버스를 기준으로** 부순다. 129장 중 94장은 이미 페이지에서
       Chart.getChart 로 이렇게 하고 있었고, 나머지 35장이 이 한 줄로 함께 낫는다.
     ⚠ 그림체는 건드리지 않는다 — 부수고 다시 만드는 순서만 바로잡는 것이다. */
  try { var prev = _C.getChart(item); if (prev) prev.destroy(); } catch(e) {}
  var extra = null;
  try { extra = split(item, cfg); } catch(e) { extra = null; }
  try { tweak(cfg, cwOf(item)); } catch(e) { /* 실패해도 원래 설정 그대로 만든다 */ }
  var c = new _C(item, cfg);
  try { LIVE.push({c:c, cfg:cfg}); } catch(e) {}
  try { if (cfg.options && cfg.options.ctGroup) { regroup(cfg.options.ctGroup, c); alignSoon(cfg.options.ctGroup); } } catch(e) {}
  if (extra) extra.forEach(function(x){ try { Wrapped(x.cv, x.cfg); } catch(e) {} });
  return c;
}
Object.setPrototypeOf(Wrapped, _C);
Object.assign(Wrapped, _C);
Wrapped.prototype = _C.prototype;
Wrapped.__ct = 1;
window.Chart = Wrapped;

/* ① 선 끝 — 끝 점, 이름표, 세로 안내선
   ★ 2026-12-04 상수님 «관심종목이나 코스피 코스닥 등의 차트 끝의 숫자를 지워줘. 마우스 오버하면 나타나게»
     → 끝 점은 늘 그린다. 숫자는 늘 보이게 두지 않는다.
   ★ 2026-12-11 — 이름표 자리가 있는 차트(options.ctEnd)는 선 끝에 **이름**을 적는다. 숫자는 차트 위 읽기 줄이 읽어 준다.
     자리가 없는 차트(계열 1개·5개 이상·오른쪽 축)는 예전대로 마우스를 올렸을 때만 끝 숫자를 띄운다.
     마우스가 있는 칸에는 세로 안내선을 긋고, 읽기 줄을 그 칸의 값으로 바꾼다. */
try{
_C.register({
  id: 'charttheme-endlabel',
  resize: function(ch){ var g = ch.options && ch.options.ctGroup; if (g && !ch.__ctAligning) alignSoon(g); },
  afterEvent: function(ch, args){
    try{
      var t = args.event && args.event.type, h = !!ch.__ctHover, idx = (ch.__ctIdx === undefined ? null : ch.__ctIdx);
      if (t === 'mousemove' || t === 'touchstart' || t === 'touchmove' || t === 'click') h = true;
      else if (t === 'mouseout') h = false;
      if (h && ((ch.config.type || 'line') === 'line' || (ch.config.options && ch.config.options.ctGroup)) && args.inChartArea !== false) {
        try{
          var els = ch.getElementsAtEventForMode(args.event.native || args.event, 'index', {intersect:false}, false);
          idx = els && els.length ? els[0].index : null;
        }catch(e){ idx = null; }
      } else idx = null;
      if (h !== !!ch.__ctHover) { ch.__ctHover = h; args.changed = true; }
      if (idx !== (ch.__ctIdx === undefined ? null : ch.__ctIdx)) { ch.__ctIdx = idx; args.changed = true; readout(ch, idx);
        var g = ch.config.options && ch.config.options.ctGroup;
        if (g) LIVE.forEach(function(e){
          try{
            if (e.c === ch || !e.cfg.options || e.cfg.options.ctGroup !== g) return;
            e.c.__ctIdx = idx; readout(e.c, idx); e.c.draw();
          }catch(err){}
        }); }
    }catch(e){}
  },
  afterDatasetsDraw: function(ch){
    try{
      var grp = !!(ch.config.options && ch.config.options.ctGroup);
      if ((ch.config.type || 'line') !== 'line' && !grp) return;
      var cx = ch.ctx, area = ch.chartArea, put = [];
      var names = !!(ch.config.options && ch.config.options.ctEnd);
      var n = (ch.data.labels || []).length;
      /* 세로 안내선 */
      if (ch.__ctIdx !== null && ch.__ctIdx !== undefined) {
        var gx = null;
        (ch.data.datasets || []).forEach(function(d, i){
          if (gx !== null || !ch.isDatasetVisible(i)) return;
          var e0 = ch.getDatasetMeta(i).data[ch.__ctIdx];
          if (e0 && isFinite(e0.x)) gx = e0.x;
        });
        if (gx !== null && gx >= area.left - 1 && gx <= area.right + 1) {
          cx.save(); cx.strokeStyle = base(); cx.lineWidth = 1;
          cx.beginPath(); cx.moveTo(Math.round(gx) + .5, area.top); cx.lineTo(Math.round(gx) + .5, area.bottom); cx.stroke();
          cx.restore();
        }
      }
      if ((ch.config.type || 'line') !== 'line') return;      /* 층 패널의 막대 칸 — 안내선만 */
      (ch.data.datasets || []).forEach(function(d, i){
        if (!ch.isDatasetVisible(i) || isBase(d) || d.showLine === false) return;   /* 점 계열엔 끝값을 안 찍는다 (2026-09-09) */
        var meta = ch.getDatasetMeta(i);
        if (!meta || !meta.data || !meta.data.length) return;
        /* ⚠ meta.data[j] 는 **값이 null 이어도 좌표가 유한하다.** 그래서 예전 코드는
           끝이 빈 계열(예: 2000년에 끝나는 LTGOVTBD)의 라벨을 축 오른쪽 바닥에 찍었다.
           숫자는 6.23 인데 위치는 0 근처였다(2026-08-21에 실제로 그랬다).
           → 좌표가 아니라 **자료**가 있는 마지막 칸을 먼저 찾는다. */
        var li = -1;
        for (var j = d.data.length - 1; j >= 0; j--) { if (num(d.data[j]) !== null) { li = j; break; } }
        var el = (li >= 0) ? meta.data[li] : null;
        if (el && !(isFinite(el.x) && isFinite(el.y))) el = null;
        var v = lastOf(d);
        if (!el || v === null) return;
        put.push({y: el.y, y0: el.y, x: el.x, v: v, l: d.label, hero: !!d.__hero, band: isBand(d),
                  edge: n ? (li >= n - 3) : true,
                  c: (typeof d.borderColor === 'string' ? d.borderColor : dim())});
      });
      put = put.filter(function(p){ return !p.band; });
      if (!put.length || put.length > 4) return;   /* 다섯 개부터는 그게 더 안 읽힌다 */
      put.sort(function(a,b){ return a.y - b.y; });
      var k, gap = 15;
      for (k = 1; k < put.length; k++)
        if (put[k].y - put[k-1].y < gap) put[k].y = put[k-1].y + gap;
      var over = put[put.length-1].y - (area.bottom - 4);
      if (over > 0) {                               /* 바닥을 넘으면 통째로 올린다 */
        put[put.length-1].y -= over;
        for (k = put.length - 2; k >= 0; k--)
          if (put[k+1].y - put[k].y < gap) put[k].y = put[k+1].y - gap;
      }

      cx.save();
      cx.textBaseline = 'middle';
      put.forEach(function(p){
        cx.beginPath(); cx.arc(p.x, p.y0, p.hero ? 3.4 : 3, 0, 6.284);
        cx.fillStyle = p.c; cx.fill();
        if (names) {
          if (!p.edge || !p.l) return;              /* 일찍 끝난 선은 점만 */
          var nx = area.right + 10;
          cx.strokeStyle = p.c; cx.lineWidth = 1; cx.globalAlpha = .5;
          cx.beginPath(); cx.moveTo(p.x + 4, p.y0); cx.lineTo(nx - 3, p.y); cx.stroke();
          cx.globalAlpha = 1; cx.textAlign = 'left';
          cx.font = (p.hero ? '800' : '700') + ' 11.5px ' + FONTS;
          cx.fillStyle = p.hero ? ink() : dim();
          cx.fillText(p.l, nx, p.y);
          return;
        }
        if (!ch.__ctHover) return;                 /* 숫자는 마우스를 올렸을 때만 */
        cx.font = '600 12px ' + FONTS;
        var t = nfmt(p.v), w = cx.measureText(t).width;
        var x = Math.min(p.x + 9, area.right - w - 5);
        cx.fillStyle = surf(); cx.globalAlpha = .88;
        cx.fillRect(x - 3, p.y - 8, w + 6, 16);
        cx.globalAlpha = 1;
        cx.fillStyle = p.c; cx.fillText(t, x, p.y);
      });
      cx.restore();
    }catch(e){}
  }
});
}catch(e){}

/* 읽기 줄에 적을 «쉬는 값» — 마지막 칸의 값. 한두 칸 늦는 자료(월간 물가 등)는 그 마지막 값을 쓰고,
   오래전에 끝난 선은 오늘 날짜 옆에 옛 값을 세우지 않는다(–). 라벨이 없는 차트는 마지막 값. */
function restVal(d, n){
  if (!n) return lastOf(d);
  for (var j = n - 1; j >= Math.max(0, n - 3); j--) { var v = num(d.data[j]); if (v !== null) return v; }
  return null;
}
/* 읽기 줄을 idx 칸의 값으로 바꾼다. idx 가 null 이면 쉬는 값으로 되돌린다. */
function readout(ch, idx){
  try{
    var box = ch.canvas && ch.canvas.parentNode, row = box && box.previousElementSibling;
    if (!row || !row.classList || !row.classList.contains('ct-now') || !row.querySelector) return;
    var L = ch.data.labels || [], n = L.length;
    var de = row.querySelector('.ct-date');
    if (de && n) de.textContent = String(L[idx === null ? n - 1 : idx]);
    row.querySelectorAll('.ct-tile').forEach(function(el){
      var b = el.querySelector && el.querySelector('.ct-v'); if (!b) return;
      var d = ch.data.datasets[parseInt(el.getAttribute('data-i'), 10)]; if (!d) return;
      var v = idx === null ? restVal(d, n) : num(d.data[idx]);
      b.textContent = (v === null) ? '–' : nfmt(v);
    });
  }catch(e){}
}

/* ② 차트 위 읽기 줄 ─ 날짜와 계열별 값 한 줄. 범례 노릇도 겸한다(눌러서 켜고 끈다).
   2026-12-11 전에는 큰 숫자 타일이었다. */
function tiles(ch){
  try{
    var box = ch.canvas.parentNode;
    if (!box) return;
    var prev = box.previousElementSibling;
    if (prev && prev.classList.contains('ct-now')) prev.remove();   /* 테마 바뀌면 다시 */

    var items = [];
    (ch.data.datasets || []).forEach(function(d, i){
      /* ⚠ 숨긴 계열을 여기서 빼면 «다시 켤 방법»이 사라진다.
         남겨 두고 흐리게만 그린다 (2026-08-21 상수님 «클릭해서 지우고 나타나게»). */
      if (isBase(d) || !d.label) return;
      var v = lastOf(d);
      if (v === null) return;
      /* ⚠ 이전 값은 «마지막 유효칸 앞»에서 찾는다. length-2 에서 시작하면 끝이 빈 계열은
         널을 건너뛰다 자기 자신에 닿아 변화가 늘 0 이 된다(«– 0.00»). */
      var li = -1;
      for (var j = d.data.length - 1; j >= 0; j--) { if (num(d.data[j]) !== null) { li = j; break; } }
      var p = null;
      for (var j = li - 1; j >= 0; j--) { p = num(d.data[j]); if (p !== null) break; }
      /* ⚠ 색은 «선 색 → 채움 색» 순으로 찾는다. 막대와 띠는 borderColor 가 없어서
         예전에는 전부 같은 회색으로 나왔다 — 세 개가 같은 회색이면 그건 범례가 아니다.
         gold-rates 의 «10년물·30년물·Aaa 회사채» 세 타일이 실제로 그랬다(2026-09-03). */
      /* ⚠ 채움 색이 **배열**인 계열이 있다(막대를 부호별로 초록·빨강으로 칠한 것).
         그건 딱지 하나로 대신할 색이 없다 — 첫 칸 색을 쓰면 거짓말이 된다. 회색으로 둔다. */
      var col = key((typeof d.borderColor === 'string') ? d.borderColor
                  : (typeof d.backgroundColor === 'string') ? d.backgroundColor : dim());
      if (!d.ctBandCopy) items.push({l: d.label, v: v, p: p, i: i, on: ch.isDatasetVisible(i), c: col,
                  band: isBand(d)});
    });
    if (!items.length) return;

    /* ★★ 2026-09-03 상수님 «1·4 내용 차트가 범례별로 버튼이 없네»
       예전에는 계열이 다섯이면 여기서 **그냥 돌아갔다**(`items.length > 4` return).
       그런데 이 파일은 Chart.js 의 기본 범례도 꺼 놓는다(tweak 의 legend.display:false).
       둘이 겹치면 **범례도 타일도 없는 차트**가 된다 — 어느 선이 무엇인지 알 방법이
       사라지고, 본문이 «범례를 눌러 선을 끄고 켤 수 있다»고 적어 둔 것은 거짓말이 된다.
       gold-rates 의 1·4번 차트(5계열·9계열)가 그랬다. 전수로 세니 **차트 6개**였다 —
       gold-rates 둘, 코스피·코스닥의 «바닥 7단계»(p7), leadlag g2, liquidity c1.
       ⚠ 그림체를 안 입힌 장은 여기 안 든다. 거기는 Chart.js 기본 범례가 켜져 있다.
         (그때 «자료 페이지 90장은 원래 그림체가 없다»고 적었는데 그것도 틀렸다.
          벤더링 뒤 닻이 안 걸려 빠져 있었을 뿐이고, 같은 날 닻을 고쳐 되돌렸다.)
       → 다섯부터는 **큰 숫자를 접고 이름표만 남긴다.** 27px 숫자 아홉 개는 못 읽지만
         이름표 아홉 개는 읽힌다. 켜고 끄는 동작은 넷 이하와 똑같다.
       ⚠ 넷 이하는 지금 그림 그대로다 — 쓰고 계신 디자인을 바꾸지 않는다.
       ⚠ 값을 안 적는 이유 — 계열이 다섯을 넘으면 축도 여럿이라 서로 다른 기준으로 측정한 값이
         한 줄에 서게 되고, «인플레이션 시대» 같은 띠는 애초에 값이 뜻을 갖지 않는다. */
    /* 2026-11-07 — 가로축이 시간이 아닌 차트(구간·상대 일수)는 마지막 값과 그 앞 값의 차이가 뜻이 없다.
       생성기가 options.ctChips 로 알리면 이름표만 남긴다. */
    /* ★ 2026-12-11 — 큰 숫자 타일을 **읽기 줄** 한 줄로 바꿨다(시안 2번).
       날짜 · 계열마다 [색 선] 이름 값. 마우스가 차트 위에 있으면 그 칸의 날짜와 값으로 바뀐다(readout).
       값을 적지 않는 것 — 배경 띠(값이 뜻이 없다) · options.ctChips(가로축이 날짜가 아닌 차트) · 점 차트.
       ⚠ 계열 이름표는 여전히 class="ct-tile" 이고 눌러서 켜고 끈다 — 범례 점검(⑯-m2)이 이 이름을 센다. */
    var ty = (ch.config && ch.config.type) || 'line';
    var vals = !(ch.config && ch.config.options && ch.config.options.ctChips) &&
               ty !== 'scatter' && ty !== 'bubble';
    var L = ch.data.labels || [], nL = L.length;
    var dateTxt = (vals && ty === 'line' && nL && (typeof L[nL-1] === 'string' || typeof L[nL-1] === 'number')) ? String(L[nL-1]) : '';
    var _o = (ch.config && ch.config.options) || {};
    if (_o.ctGroup && _o.ctPanel && _o.ctPanel !== 'top') dateTxt = '';   /* 층 패널 — 날짜는 맨 위 칸에만 */

    function chip(it, d){
      var isBar = (ty === 'bar' && d.type !== 'line') || d.type === 'bar' || it.band;
      var dash = d.borderDash && d.borderDash.length;
      var sw = isBar
        ? '<span style="width:9px;height:9px;border-radius:2px;flex:none;align-self:center;background:' + it.c + '"></span>'
        : '<span style="width:14px;height:0;flex:none;align-self:center;border-top:2.5px ' + (dash ? 'dashed ' : 'solid ') + it.c + '"></span>';
      var v = restVal(d, nL);
      return '<div class="ct-tile" role="button" tabindex="0" data-i="' + it.i + '"' +
        ' aria-pressed="' + (it.on ? 'true' : 'false') + '"' +
        ' title="눌러서 이 계열을 켜고 끕니다"' +
        ' style="cursor:pointer;user-select:none;display:inline-flex;align-items:baseline;gap:6px;white-space:nowrap;' +
        'color:' + dim() + ';transition:opacity .15s;opacity:' + (it.on ? '1' : '.34') + '">' +
        sw + it.l +
        ((vals && !it.band) ? ' <b class="ct-v" style="font-weight:700;color:' + ink() + '">' + (v === null ? '–' : nfmt(v)) + '</b>' : '') +
        '</div>';
    }

    var row = document.createElement('div');
    row.className = 'ct-now';
    row.style.cssText = 'display:flex;flex-wrap:wrap;align-items:baseline;gap:3px 16px;margin:0 0 10px;padding:7px 2px;' +
      'border-top:1px solid ' + line() + ';border-bottom:1px solid ' + line() + ';' +
      'font-size:12.5px;letter-spacing:-.01em;font-variant-numeric:tabular-nums';
    var html = dateTxt ? '<span class="ct-date" style="font-weight:700;color:' + ink() + ';margin-right:2px">' + dateTxt + '</span>' : '';
    items.forEach(function(it){ html += chip(it, ch.data.datasets[it.i]); });
    row.innerHTML = html;
    /* 켜고 끄기. 그림을 먼저 바꾸고 타일 모양은 그다음이다 —
       앞줄이 실패해도 그림은 바뀌어야 한다(기간 전환에서 배운 것과 같은 규칙). */
    /* ⚠ 여기서 바깥의 ch 를 붙잡으면 안 된다 (2026-08-21).
       테마 토글이나 기간 전환이 차트를 부수고 다시 만들면 클로저는 죽은 객체를 들고 있게 되고,
       setDatasetVisibility 는 조용히 아무 일도 하지 않는다.
       화면의 흐리기만 바뀌고 선은 그대로여서 «눌러도 안 된다»로 보인다.
       → 캔버스 id 만 기억하고 **누를 때마다 살아 있는 차트를 다시 찾는다.** */
    var cid = ch.canvas && ch.canvas.id;
    function live(){
      try { return (window.Chart && Chart.getChart) ? Chart.getChart(cid) : null; }
      catch(e){ return null; }
    }
    function toggle(el){
      var c = live(); if (!c) return;
      var i = parseInt(el.getAttribute('data-i'), 10);
      if (isNaN(i)) return;
      var on = c.isDatasetVisible(i);
      /* 마지막 하나까지 끄면 빈 차트가 된다. 그건 고장으로 보인다. */
      var n = 0;
      c.data.datasets.forEach(function(_, k){ if (c.isDatasetVisible(k)) n++; });
      if (on && n <= 1) return;
      try { c.setDatasetVisibility(i, !on); c.update(); } catch(e){}
      try {
        el.style.opacity = on ? '.34' : '1';
        el.setAttribute('aria-pressed', on ? 'false' : 'true');
      } catch(e){}
    }
    row.querySelectorAll('.ct-tile').forEach(function(el){
      el.addEventListener('click', function(){ toggle(el); });
      el.addEventListener('keydown', function(e){
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(el); }
      });
    });
    box.parentNode.insertBefore(row, box);
  }catch(e){}
}

function paint(){ LIVE.forEach(function(e){ tiles(e.c); }); }

/* 테마를 바꾸면 팔레트가 통째로 갈린다.
   만들어진 차트의 옵션은 못 고친다(프록시) — 그래서 **다시 만든다.**
   날것 설정을 들고 있으니 가능하다. */
var t0 = null;
function repaint(){
  /* ⚠ 애니메이션을 끄고 다시 만든다. 켜 두면 차트 5장을 한꺼번에 새로 그리느라
     테마 버튼 한 번에 화면이 수 초 멎는다(2026-08-05 실측). 되돌려 놓는 것도 잊지 않는다. */
  /* ⚠ 2026-10-06 — 페이지가 제 손으로 차트를 destroy 하고 새로 만들면(kospi-dotcom 의 buildChart) 옛 항목이 LIVE 에 남는다.
     그 차트는 canvas 가 null 이라 new Chart(null) 이 «can't acquire context» 를 콘솔에 찍었다(⑯-m3 가 처음 잡음).
     → 이미 destroy 됐거나 문서에서 떨어진 캔버스는 건너뛰고 목록에서 뺀다. */
  /* ⚠ isConnected === false 일 때만 뺀다. 처음엔 !cv.isConnected 로 걸렀더니 isConnected 가 없는 환경(범례 점검 ⑯-m2 의 가짜 DOM)에서
     차트가 전부 빠져 «범례 없음 88개»로 22:06 사슬이 섰다(2026-10-06). 진짜 브라우저는 isConnected 를 갖는다. */
  LIVE = LIVE.filter(function(e){ var cv = e.c && e.c.canvas; return !!cv && cv.isConnected !== false; });
  GPAD = {};
  LIVE.forEach(function(e){
    try{
      var cv = e.c.canvas;
      var keep = e.cfg.options ? e.cfg.options.animation : undefined;
      e.c.destroy();
      tweak(e.cfg, cwOf(cv));
      e.cfg.options.animation = false;
      e.c = new _C(cv, e.cfg);
      e.cfg.options.animation = keep;      /* 다음 생성 때는 원래대로 */
      if (e.cfg.options.ctGroup) alignSoon(e.cfg.options.ctGroup);
    }catch(err){}
  });
  paint();
}
try{
  new MutationObserver(function(){
    clearTimeout(t0); t0 = setTimeout(repaint, 60);
  }).observe(document.documentElement, {attributes:true, attributeFilter:['class']});
}catch(e){}

if (document.readyState === 'complete') setTimeout(paint, 120);
else window.addEventListener('load', function(){ setTimeout(paint, 120); });
})();

/* ── 바닥 7단계 표기 플러그인 (2026-08-21 상수님 «실제 차트에도 7단계를 표기해줘») ──
   차트 위에 ①~⑦이 «언제 켜졌는지»를 점과 번호로 직접 찍는다.

   왜 여기인가 — 이 파일은 Chart.js 다음, 차트를 만드는 렌더러 **앞**에 실린다.
   생성기가 내보내는 <script> 는 Chart.js 보다 먼저라 거기서는 Chart.register 를 못 부른다.
   자료는 생성기가 window.__B7MARK[캔버스id] 에 담아 두고, 그리기는 여기서 한다.

   ⚠ 자료가 없으면 아무것도 하지 않는다. 7단계가 없는 차트 130여 장에 영향이 없다. */
try{
if (window.Chart && !window.__B7PLUG) {
  window.__B7PLUG = 1;
  Chart.register({
    id: 'b7marks',
    afterDatasetsDraw: function(ch){
      var M = (window.__B7MARK||{})[ch.canvas && ch.canvas.id];
      if (!M || !M.length) return;
      var g = ch.ctx, xa = ch.scales.x, ya = ch.scales.y;
      if (!xa || !ya) return;
      var dark = document.documentElement.className.indexOf('dark') >= 0;
      var on  = dark ? '#4da3ff' : '#0071e3';
      var ink = dark ? '#0b0b0d' : '#ffffff';
      g.save();
      M.forEach(function(m){
        var x = xa.getPixelForValue(m.i), y = ya.getPixelForValue(m.y);
        if (!isFinite(x) || !isFinite(y)) return;
        var top = y - 26;
        g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x, top + 11);
        g.strokeStyle = on; g.lineWidth = 1.2; g.globalAlpha = .55; g.stroke();
        g.globalAlpha = 1;
        g.beginPath(); g.arc(x, top, 10, 0, Math.PI*2);
        g.fillStyle = on; g.fill();
        g.lineWidth = 2; g.strokeStyle = ink; g.stroke();
        g.fillStyle = ink; g.font = '700 12px system-ui, sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(String(m.s), x, top + 0.5);
      });
      g.restore();
    }
  });
}
}catch(e){}
