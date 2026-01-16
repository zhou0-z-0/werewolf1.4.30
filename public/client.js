const $ = (id) => document.getElementById(id);
const logEl = $('log');
function log(line){ logEl.textContent += line + '\n'; logEl.scrollTop = logEl.scrollHeight; }
const socket = io({ withCredentials: true });
let state=null, you=null, countdownTimer=null;

socket.on('connect', ()=> log(`[sys] connected: ${socket.id}`));
socket.on('disconnect', (r)=> log(`[sys] disconnected: ${r}`));
socket.on('errorMsg', ({text})=> log(`[error] ${text}`));
socket.on('sysMessage', ({text})=> log(`[系统] ${text}`));
socket.on('privateMessage', ({text})=> log(`[私聊] ${text}`));
socket.on('chat', ({from,text})=> log(`[${from}] ${text}`));
socket.on('endGame', ({reason})=> log(`[系统] 游戏结束：${reason}`));

socket.on('roomUpdate', (data)=>{ state=data; you=data.you; render(); });

$('btnCreate').onclick = ()=>{ const name=$('name').value.trim()||'玩家'; socket.emit('createRoom',{name}); }
$('btnJoin').onclick = ()=>{ const roomId=$('roomId').value.trim().toUpperCase(); const name=$('name').value.trim()||'玩家'; if(!roomId) return alert('请输入房间号'); socket.emit('joinRoom',{roomId,name}); }
$('btnSend').onclick = ()=>{ const text=$('msg').value; $('msg').value=''; socket.emit('chat',{text}); }
$('btnStart').onclick = ()=>{ const cfg={ wolves:+($('cfg_wolves').value||0), villagers:+($('cfg_villagers').value||0), seer: $('cfg_seer').checked?1:0, witch:$('cfg_witch').checked?1:0, guard:$('cfg_guard').checked?1:0, hunter:$('cfg_hunter').checked?1:0 }; socket.emit('startGame',{roleConfig:cfg}); }
$('btnVote').onclick = ()=>{ const t=$('voteTarget').value; if(!t) return; socket.emit('voteDay',{targetId:t}); }
$('btnHunter').onclick = ()=>{ const t=$('hunterTarget').value; if(!t) return; socket.emit('hunterShoot',{targetId:t}); }
$('btnWolf').onclick = ()=>{ const t=$('wolfTarget').value; if(!t) return; socket.emit('nightAction',{type:'wolf',targetId:t}); }
$('btnSeer').onclick = ()=>{ const t=$('seerTarget').value; if(!t) return; socket.emit('nightAction',{type:'seer',targetId:t}); }
$('btnGuard').onclick = ()=>{ const t=$('guardTarget').value; if(!t) return; socket.emit('nightAction',{type:'guard',targetId:t}); }
$('btnHeal').onclick = ()=>{ socket.emit('nightAction',{type:'witchHeal',use:true}); }
$('btnPoison').onclick = ()=>{ const t=$('poisonTarget').value; if(!t) return; socket.emit('nightAction',{type:'witchPoison',targetId:t}); }

function render(){ if(!state){ $('lobby').classList.remove('hidden'); $('room').classList.add('hidden'); return; }
  $('lobby').classList.add('hidden'); $('room').classList.remove('hidden');
  const isHost=(state.hostId===(you?.id)); $('hostPanel').classList.toggle('hidden', !isHost || state.phase!=='lobby');
  $('roomInfo').textContent = `${state.roomId}（${state.players.length} 人）`;
  $('phaseInfo').textContent= `${state.phase} / 第 ${state.dayCount} 天`;
  $('roleInfo').textContent = you?.role ? roleName(you.role) : '未分配';
  $('lifeInfo').textContent = you?.alive ? '（存活）' : '（死亡）';
  const ul=$('players'); ul.innerHTML=''; state.players.forEach(p=>{ const li=document.createElement('li'); li.textContent=`#${p.seat} ${p.name} ${p.alive?'':'[已死]'}`; ul.appendChild(li); });
  const aliveIds=state.players.filter(p=>p.alive).map(p=>p.id);
  updateSelect('voteTarget', aliveIds);
  updateSelect('hunterTarget', aliveIds.filter(id=>id!==you?.id));
  updateSelect('wolfTarget', aliveIds.filter(id=>id!==you?.id));
  updateSelect('seerTarget', aliveIds.filter(id=>id!==you?.id));
  updateSelect('guardTarget', aliveIds);
  updateSelect('poisonTarget', aliveIds.filter(id=>id!==you?.id));
  const isNight=state.phase==='night', isDay=state.phase==='day', alive=you?.alive;
  $('nightActions').classList.toggle('hidden', !(isNight && alive));
  $('dayActions').classList.toggle('hidden', !(isDay && alive));
  show('actWolf', isNight && alive && you?.role==='wolf');
  show('actSeer', isNight && alive && you?.role==='seer');
  show('actGuard', isNight && alive && you?.role==='guard');
  show('actWitch', isNight && alive && you?.role==='witch');
  show('hunterPanel', isDay && you?.role==='hunter');
  renderTimer(state.timers?.phaseEndsAt||null);
}
function updateSelect(id, ids){ const el=$(id); if(!el) return; el.innerHTML=''; if(!state) return; ids.forEach(pid=>{ const p=state.players.find(x=>x.id===pid); if(!p) return; const opt=document.createElement('option'); opt.value=p.id; opt.textContent=`#${p.seat} ${p.name}`; el.appendChild(opt); }); }
function show(id, flag){ const el=$(id); if(!el) return; if(flag) el.classList.remove('hidden'); else el.classList.add('hidden'); }
function roleName(r){ return ({wolf:'狼人', villager:'平民', seer:'预言家', witch:'女巫', guard:'守卫', hunter:'猎人'})[r]||r; }
function renderTimer(endsAt){ if(countdownTimer) clearInterval(countdownTimer); if(!endsAt){ $('timer').textContent='-'; return; } const tick=()=>{ const ms=Math.max(0, endsAt-Date.now()); const s=Math.ceil(ms/1000); $('timer').textContent=s+'s'; if(ms<=0) clearInterval(countdownTimer); }; tick(); countdownTimer=setInterval(tick,200); }

socket.emit('getState');
