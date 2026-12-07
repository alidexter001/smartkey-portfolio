(() => {
  const loader = document.currentScript;
  const assets = new URL('.', loader.src);
  const site = new URL('../', assets);
  const api = loader.dataset.api || '';
  const widget = document.createElement('aside');
  widget.className = 'micho';
  widget.setAttribute('aria-label', 'Micho portfolio assistant');
  widget.innerHTML = `<button type="button" class="mc-launch" aria-expanded="false" aria-controls="mc-panel"><img alt=""><span>Ask Micho</span></button>
    <section id="mc-panel" role="dialog" aria-labelledby="mc-title" aria-hidden="true" inert>
      <div class="mc-head"><img alt=""><div><strong id="mc-title">Micho</strong><small>Ali’s portfolio guide</small></div><button type="button" aria-label="Close chat">×</button></div>
      <p class="mc-availability" role="status" hidden></p>
      <div class="mc-scroll"><div class="mc-log" role="log" aria-live="polite" aria-relevant="additions"></div>
      <div class="mc-status" role="status" hidden><span class="mc-sr">Micho is typing…</span><span class="mc-dots" aria-hidden="true"><i></i><i></i><i></i></span></div>
      <div class="mc-prompts"><button type="button">What did Ali build at TWIN AI?</button><button type="button">Tell me about his infrastructure work.</button></div></div>
      <form><label class="mc-sr" for="mc-question">Your portfolio question</label><input autocomplete="off" maxlength="1600" id="mc-question" placeholder="Ask about Ali’s work…" required><button type="submit" aria-label="Send question">↑</button></form>
      <details class="mc-note" id="micho-story"><summary>In memory of Micho</summary><p>Micho was Ali’s tuxedo cat. After he passed away, Ali created this guide in his memory.</p></details>
    </section>`;
  document.body.append(widget);
  const el=s=>widget.querySelector(s);
  const launch=el('.mc-launch'), panel=el('#mc-panel'), input=el('input'), log=el('.mc-log');
  const avatar=(img,state)=>{img.src=new URL('micho.svg#'+state,assets).href;};
  avatar(launch.querySelector('img'),'idle');avatar(el('.mc-head img'),'idle');
  let timer, pollTimer, busy=false, checking=false, revision=0;
  let state='checking';
  let greeted=false, expanded=false;
  const welcomeDelayMs=5000;
  let welcomeTimer, welcomePending=true;
  const history=[];
  function controls() {
    el('form button').disabled=busy || state!=='awake';
    widget.querySelectorAll('.mc-prompts button').forEach(b=>b.disabled=busy || state!=='awake');
  }
  function availability(next) {
    const changed=state!==next;
    state=next;
    el('.mc-launch span').textContent=next==='sleeping'?'Micho is sleeping':'Ask Micho';
    const notice=el('.mc-availability');
    notice.hidden=next==='awake';
    notice.textContent=next==='awake'?'':next==='checking'?'Checking on Micho…':
      api?'Micho is asleep. He’ll wake up when chat is back. You can keep writing.':'Micho is asleep while his chat is being connected.';
    if(changed || next!=='awake') {
      clearTimeout(timer);
      avatar(launch.querySelector('img'),next==='sleeping'?'sleep':'idle');
      avatar(el('.mc-head img'),next==='sleeping'?'sleep':busy?'thinking':'idle');
    }
    controls();
  }
  function later(delay) {
    clearTimeout(pollTimer);
    if(api && !document.hidden)pollTimer=setTimeout(check,delay);
  }
  async function check() {
    if(document.hidden || !api || busy || checking)return;
    checking=true;
    const observed=revision, controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),18000);
    let delay=30000;
    try {
      const r=await fetch(api,{method:'GET',credentials:'omit',cache:'no-store',signal:controller.signal});
      if(!r.ok)throw Error();
      const {state:reported}=await r.json();
      if(observed===revision && !busy) {
        if(reported==='checking')delay=4000;
        else availability(reported==='awake'?'awake':'sleeping');
      }
    } catch {
      if(observed===revision && !busy)availability('sleeping');
    } finally {
      clearTimeout(timeout);checking=false;
      later(state==='awake' && delay!==4000?60000:delay);
    }
  }
  availability(api?'checking':'sleeping');
  check();
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(pollTimer);else check();});
  window.addEventListener('online',check);
  window.addEventListener('offline',()=>{revision++;availability('sleeping');later(30000);});
  function greet() {
    if(!expanded || greeted)return;
    greeted=true;
    add('assistant','Hi, I’m Micho! I can show you what Ali built or talk through a role you’re hiring for. What would you like to know?');
  }
  function open(value, focus=true) {
    clearTimeout(welcomeTimer);
    welcomePending=false;
    expanded=value;
    launch.inert=value;launch.setAttribute('aria-expanded',String(value));
    if(!value && focus)launch.focus({preventScroll:true});
    panel.inert=!value;
    panel.setAttribute('aria-hidden',String(!value));
    widget.classList.toggle('mc-is-open',value);
    if(value) {
      greet();
      if(focus)input.focus({preventScroll:true});
      check();
    }
  }
  launch.onclick=()=>open(true); el('.mc-head button').onclick=()=>open(false);
  function showMemorial() {
    if(location.hash!=='#micho-story')return;
    open(true,false);
    el('#micho-story').open=true;
    el('#micho-story summary').focus({preventScroll:true});
  }
  window.addEventListener('hashchange',showMemorial);
  function scheduleWelcome() {
    clearTimeout(welcomeTimer);
    if(welcomePending && !document.hidden)welcomeTimer=setTimeout(()=>open(true,false),welcomeDelayMs);
  }
  document.addEventListener('visibilitychange',scheduleWelcome);
  if(location.hash==='#micho-story')showMemorial();
  else scheduleWelcome();
  window.addEventListener('pageshow',event=>{
    if(event.persisted && !expanded){welcomePending=true;scheduleWelcome();}
  });
  launch.onpointerenter=()=>{if(state==='awake')avatar(launch.querySelector('img'),'wink');};
  launch.onpointerleave=()=>{if(state==='awake')avatar(launch.querySelector('img'),'idle');};
  widget.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded)open(false);});
  function add(role,text,links=[]) {
    const msg=document.createElement('div');msg.className='mc-msg '+role;
    const speaker=document.createElement('b');speaker.textContent=role==='user'?'You':'Micho';
    const body=document.createElement('p');body.textContent=text;msg.append(speaker,body);
    for(const ref of links){
      if(!/^(?:index|work)\.html#[\w-]+$/.test(ref.url))continue;
      const a=document.createElement('a');a.href=new URL(ref.url,site).href;a.textContent=ref.title+' ↗';
      a.target='_blank';a.rel='noopener';msg.append(a);
    }
    log.append(msg);el('.mc-scroll').scrollTop=el('.mc-scroll').scrollHeight;
  }
  async function ask(text) {
    if(!text||busy||state!=='awake')return;
    revision++;clearTimeout(pollTimer);clearTimeout(timer);busy=true;controls();input.focus({preventScroll:true});el('.mc-prompts').hidden=true;
    add('user',text);input.value='';avatar(el('.mc-head img'),'thinking');
    const status=el('.mc-status');status.hidden=false;
    el('.mc-scroll').scrollTop=el('.mc-scroll').scrollHeight;
    const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),60000);
    try {
      if(!api)throw Error('Micho’s live chat is being connected. You can explore Ali’s experience below.');
      const question={role:'user',content:text};
      const r=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',
        body:JSON.stringify({messages:[...history.slice(-8),question]}),signal:controller.signal});
      if(!r.ok){
        if(r.status>=500)availability('sleeping');
        throw Error(r.status===429?'Micho is busy. Please try again shortly.':'Micho couldn’t reach the live service. Please try again.');
      }
      const data=await r.json();
      if(typeof data.answer!=='string'||!Array.isArray(data.sources))throw Error('Micho couldn’t read that answer. Please try again.');
      add('assistant',data.answer,data.sources);history.push(question,{role:'assistant',content:data.answer.slice(0,2000)});
      if(history.length>8)history.splice(0,2);
      availability('awake');avatar(el('.mc-head img'),'wink');
    } catch(err) {
      if(err instanceof TypeError||err.name==='AbortError')availability('sleeping');
      const explanation=state==='sleeping'?'Your question didn’t go through. You can send it again when I wake up.':err.message;
      add('assistant',explanation,[{title:'Experience',url:'index.html#experience'}]);
      if(!input.value)input.value=text;
      if(state==='awake')avatar(el('.mc-head img'),'rest');
    } finally {
      clearTimeout(timeout);status.hidden=true;busy=false;controls();
      if(state==='awake')timer=setTimeout(()=>avatar(el('.mc-head img'),'idle'),1300);
      later(state==='awake'?60000:30000);
    }
  }
  el('form').onsubmit=e=>{e.preventDefault();ask(input.value.trim());};
  widget.querySelectorAll('.mc-prompts button').forEach(b=>b.onclick=()=>ask(b.textContent));
})();
