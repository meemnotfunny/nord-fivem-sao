(function () {
  'use strict';
  const D = window.DATA, KEY = 'climber-notes-v1', $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const VIEWS = [['map', 'แผนที่'], ['life', 'ไลฟ์สกิล'], ['me', 'ตัวละครของเรา'], ['missing', 'ข้อมูลที่ยังขาด']];
  let S = { lv: 15, rows: [['พลังชีวิต', ''], ['ความชำนาญอาวุธหลัก', ''], ['เลเวลไลฟ์สกิล', '']] };
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && Array.isArray(d.rows)) S = d; } catch (e) { /* ไม่มีที่เก็บก็ยังใช้ได้ */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ไม่เป็นไร */ } };
  const U = { view: 'map', mon: null, zoom: innerWidth < 700 ? 3 : 1 };
  // เทียบเลเวลอย่างเดียว ไม่ได้คำนวณความเก่งจริง
  const near = m => { const d = m.lv - S.lv; return d > 3 ? [3, 'สูงกว่าเรา ' + d] : d < -5 ? [1, 'ต่ำกว่าเรา ' + -d] : [0, 'ใกล้เลเวลเรา']; };
  const pct = (v, t) => (v / t * 100).toFixed(3) + '%', cq = v => (v / D.map.w * 100).toFixed(2) + 'cqw';
  const V = {};
  V.map = () => {
    const W = D.map.w, H = D.map.h, list = D.monsters, pick = list.find(m => m.id === U.mon) || list.slice().sort((a, b) => Math.abs(a.lv - S.lv) - Math.abs(b.lv - S.lv))[0];
    const cards = list.map(m => { const [x, y, w, h] = m.card, [px, py, pw, ph] = m.pic, f = near(m);
      return `<button class="card ${pick === m ? 'sel' : ''}" id="m-${m.id}" data-a="mon" data-v="${m.id}" style="left:${pct(x, W)};top:${pct(y, H)};width:${pct(w, W)};height:${pct(h, H)};padding-left:${cq(px - x + pw + 8)}"><span class="pic" style="left:${pct(px - x, w)};top:${pct(py - y, h)};width:${pct(pw, w)};height:${pct(ph, h)};background-size:100cqw auto;background-position:-${cq(px)} -${cq(py)}"></span><b>${m.name}</b><small>Lv.${m.lv}${m.boss ? ' มินิบอส' : ' เกิด ' + m.n + ' ตัว'}</small><small class="r${f[0]}">${f[1]}</small></button>`; }).join('');
    const rows = list.map(m => { const f = near(m); return `<button class="mrow ${pick === m ? 'sel' : ''}" id="r-${m.id}" data-a="go" data-v="${m.id}"><span class="num dim">Lv.${m.lv}</span><b>${m.name}</b><span class="small ${['good', 'dim', '', 'warn'][f[0]]}">${m.boss ? 'มินิบอส' : f[1]}</span></button>`; }).join('');
    return `<div class="head"><div><h2>แผนที่มอนสเตอร์</h2><p>กดป้ายบนแผนที่หรือเลือกจากรายการ ใส่เลเวลของเราด้านบนเพื่อดูว่าตัวไหนเลเวลใกล้กัน</p></div></div>
      <div class="two"><div class="mapbox" id="mapbox"><div class="map" style="width:${U.zoom * 100}%">${cards}<button class="zoom" style="top:2.4%" data-a="zoom" data-v="1" aria-label="ขยายแผนที่"></button><button class="zoom" style="top:6.7%" data-a="zoom" data-v="-1" aria-label="ย่อแผนที่"></button></div></div>
      <aside class="side gap"><div class="panel first"><div><span class="small dim">${pick.boss ? 'มินิบอส' : 'มอนสเตอร์'} เลเวล ${pick.lv}</span><h2>${pick.name}</h2></div><p>${pick.at}</p><p class="dim">${pick.n ? 'เกิดครั้งละ ' + pick.n + ' ตัว' : 'จำนวนที่เกิดอ่านจากแผนที่ไม่ชัด'}</p></div><div class="mlist">${rows}</div></aside></div>`;
  };
  V.life = () => `<div class="head"><div><h2>ไลฟ์สกิลทำงานยังไง</h2><p>สรุปจากคู่มือทางการ ตรวจเมื่อ ${D.checked}</p></div></div><div class="two"><ol class="steps">${D.life.steps.map(s => `<li><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join('')}</ol>
      <aside class="panel side"><h3>ตัวเลขที่ต้องจำ</h3><dl class="facts">${D.life.facts.map(f => `<div><dt class="dim">${f[0]}</dt><dd class="num">${f[1]}</dd></div>`).join('')}</dl><p class="small dim">จุดขุดแร่ ตัดไม้ ทำอาหาร และสูตรอาหาร ยังไม่มีข้อมูลที่ยืนยันได้</p><a href="${D.life.source}" target="_blank" rel="noopener">เปิดคู่มือทางการ</a></aside></div>`;
  V.me = () => `<div class="head"><div><h2>ตัวละครของเรา</h2><p>จดค่าจากในเกมไว้เทียบก่อนและหลังอัป เก็บในเบราว์เซอร์เครื่องนี้เท่านั้น</p></div></div><div class="notes">${S.rows.map((r, i) => `<div class="note"><input id="k${i}" data-i="${i}" data-c="0" value="${esc(r[0])}" aria-label="ชื่อรายการที่ ${i + 1}" placeholder="ชื่อค่า"><input id="v${i}" data-i="${i}" data-c="1" value="${esc(r[1])}" aria-label="ค่าของรายการที่ ${i + 1}" placeholder="ยังไม่ได้ใส่"><button class="btn" data-a="del" data-v="${i}">ลบ</button></div>`).join('')}</div><button class="btn main" id="add" data-a="add" style="margin-top:24px">เพิ่มรายการ</button>`;
  V.missing = () => `<div class="head"><div><h2>ข้อมูลที่ยังขาด</h2><p>ส่วนนี้ยังไม่มีแหล่งที่ยืนยันได้ จึงเว้นไว้ ไม่ใส่ตัวเลขเดา</p></div></div><div class="scroll"><table><thead><tr><th>เรื่อง</th><th>สิ่งที่ต้องรู้</th><th>ภาพจากในเกมที่ช่วยได้</th></tr></thead><tbody>${D.missing.map(m => `<tr><td><b>${m[0]}</b></td><td>${m[1]}</td><td>${m[2]}</td></tr>`).join('')}</tbody></table></div><h3 class="sec">ลิงก์ทางการ</h3><ul class="links">${D.links.map(l => `<li><a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a></li>`).join('')}</ul>`;
  function draw() {
    const f = document.activeElement && document.activeElement.id, b = $('mapbox'), p = b && [b.scrollLeft, b.scrollTop], ml = document.querySelector('.mlist'), mp = ml && ml.scrollTop;
    $('nav').innerHTML = '<div>' + VIEWS.map(([id, t]) => `<button id="n-${id}" data-a="view" data-v="${id}" ${U.view === id ? 'aria-current="page"' : ''}>${t}</button>`).join('') + '</div>';
    $('view').innerHTML = V[U.view]();
    if (p && $('mapbox')) { $('mapbox').scrollLeft = p[0]; $('mapbox').scrollTop = p[1]; document.querySelector('.mlist').scrollTop = mp; }
    if (f && $(f)) $(f).focus({ preventScroll: true });
  }
  const A = {
    view(v) { U.view = v; history.replaceState(null, '', '#' + v); draw(); },
    mon(v) { U.mon = v; draw(); },
    go(v) { U.mon = v; draw(); const m = D.monsters.find(x => x.id === v).card, b = $('mapbox'), i = b.firstElementChild; b.scrollLeft = m[0] / D.map.w * i.offsetWidth - b.clientWidth / 3; b.scrollTop = m[1] / D.map.h * i.offsetHeight - b.clientHeight / 2; },
    zoom(v) { U.zoom = Math.max(1, Math.min(4.2, U.zoom + v * .6)); draw(); },
    add() { S.rows.push(['', '']); save(); draw(); $('k' + (S.rows.length - 1)).focus(); },
    del(v) { S.rows.splice(+v, 1); save(); draw(); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b.dataset.v); });
  document.addEventListener('input', e => { const t = e.target; if (t.id === 'mylv') { const n = parseInt(t.value, 10); if (n > 0) { S.lv = n; save(); if (U.view === 'map') draw(); } } else if (t.dataset.i) { S.rows[t.dataset.i][t.dataset.c] = t.value; save(); } });
  const route = () => { const h = location.hash.slice(1); if (V[h]) U.view = h; draw(); };
  $('mylv').value = S.lv; addEventListener('hashchange', route); route();
})();
