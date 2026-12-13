(() => {
  const loader = document.currentScript;
  const assets = new URL('.', loader.src);
  const site = new URL('../', assets);
  const avatarUrl = loader.dataset.avatar
    ? new URL(loader.dataset.avatar, document.baseURI)
    : new URL('micho.svg', assets);
  const api = loader.dataset.api || '';
  const widget = document.createElement('aside');
  widget.className = 'micho';
  widget.setAttribute('aria-label', 'Micho portfolio assistant');
  widget.innerHTML = `<button type="button" class="mc-launch" aria-expanded="false" aria-controls="mc-panel"><img alt=""><span>Ask Micho</span></button>
    <section id="mc-panel" role="dialog" aria-labelledby="mc-title" aria-hidden="true" inert>
      <div class="mc-head"><img alt=""><div><strong id="mc-title">Micho</strong><small>Ali’s portfolio guide</small></div>
        <button type="button" class="mc-tools-toggle" aria-expanded="false" aria-controls="mc-ai-actions"><span>Copy &amp; MCP</span><svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button type="button" class="mc-close" aria-label="Close chat">×</button>
      </div>
      <div class="mc-ai-actions" id="mc-ai-actions" role="group" aria-label="Use the portfolio with your AI" hidden>
        <button type="button" class="mc-copy-portfolio">Copy portfolio for AI</button>
        <button type="button" class="mc-connect" aria-haspopup="dialog">Connect via MCP</button>
      </div>
      <p class="mc-availability" role="status" hidden></p>
      <div class="mc-scroll"><div class="mc-log" role="log" aria-live="polite" aria-relevant="additions"></div>
      <div class="mc-status" role="status" hidden><span class="mc-sr">Micho is typing…</span><span class="mc-dots" aria-hidden="true"><i></i><i></i><i></i></span></div>
      <div class="mc-prompts" role="group" aria-label="Suggested questions" hidden><button type="button"></button><button type="button"></button></div></div>
      <form><label class="mc-sr" for="mc-question">Your portfolio question</label><input autocomplete="off" maxlength="1600" id="mc-question" placeholder="Ask about Ali’s work…" required><button type="submit" aria-label="Send question">↑</button></form>
      <details class="mc-note" id="micho-story"><summary>In memory of Micho</summary><p>Micho was Ali’s tuxedo cat. After he passed away, Ali created this guide in his memory.</p></details>
    </section>
    <span class="mc-copy-status mc-sr" role="status"></span>
    <dialog class="mc-connect-dialog" aria-labelledby="mc-connect-title">
      <div class="mc-dialog-heading"><img alt="" width="48" height="51"><h2 id="mc-connect-title"></h2></div><p></p>
      <code class="mc-share-value" tabindex="-1"></code>
      <div><button type="button" class="mc-copy-address">Copy</button>
      <button type="button" class="mc-dismiss">Close</button></div>
    </dialog>`;
  document.body.append(widget);
  const el=s=>widget.querySelector(s);
  const launch=el('.mc-launch'), panel=el('#mc-panel'), input=el('input'), log=el('.mc-log');
  const connectDialog=el('.mc-connect-dialog'), copyPortfolio=el('.mc-copy-portfolio');
  const shareValue=el('.mc-share-value');
  const toolsToggle=el('.mc-tools-toggle'), actions=el('.mc-ai-actions');
  function showTools(show) {
    actions.hidden=!show;
    toolsToggle.setAttribute('aria-expanded',String(show));
  }
  toolsToggle.onclick=()=>showTools(actions.hidden);
  document.addEventListener('pointerdown',event=>{
    if(!actions.hidden && !actions.contains(event.target) && !toolsToggle.contains(event.target) && !connectDialog.open)showTools(false);
  });
  const portfolioPrompt='Read https://alialaoui.is-a.dev/llms-full.txt. Which of Ali’s projects best fits the role I’m hiring for? Ask me about the role if needed, then cite the relevant case studies and certificate verification links.';
  let returnFocus;
  function showConnection(title, instructions, value, trigger) {
    returnFocus=actions.contains(trigger)?toolsToggle:trigger;
    el('#mc-connect-title').textContent=title;
    connectDialog.querySelector('p').textContent=instructions;
    shareValue.textContent=value;
    el('.mc-copy-address').textContent='Copy';
    showTools(false);
    connectDialog.showModal();
  }
  connectDialog.addEventListener('close',()=>returnFocus?.focus({preventScroll:true}));
  function connectPortfolio(event) {
    event.preventDefault();
    showConnection('Connect via MCP',
    'In your AI app, add a remote MCP server. Choose Streamable HTTP, select no authentication, and paste this address.',
    'https://mchichou.duckdns.org/mcp',event.currentTarget);
  }
  el('.mc-connect').onclick=connectPortfolio;
  document.querySelector('[data-portfolio-connect]')?.addEventListener('click',connectPortfolio);
  el('.mc-dismiss').onclick=()=>connectDialog.close();
  el('.mc-copy-address').onclick=async()=>{
    try { await navigator.clipboard.writeText(shareValue.textContent); el('.mc-copy-address').textContent='Copied'; }
    catch {
      shareValue.focus();
      const range=document.createRange();
      range.selectNodeContents(shareValue);
      const selection=window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      connectDialog.querySelector('p').textContent='The text is selected. Use your device’s copy command.';
    }
  };
  const feedbackTimers=new Map();
  async function copyForAI(event) {
    event.preventDefault();
    const button=event.currentTarget;
    const label=button.querySelector('span') || button;
    try {
      await navigator.clipboard.writeText(portfolioPrompt);
      label.textContent='Copied!';
      el('.mc-copy-status').textContent='Portfolio link and question copied.';
      clearTimeout(feedbackTimers.get(button));
      feedbackTimers.set(button,setTimeout(()=>{label.textContent='Copy portfolio for AI';el('.mc-copy-status').textContent='';},2200));
    } catch { showConnection('Copy portfolio for AI','Copy this link and question into your AI chat.',portfolioPrompt,button); }
  }
  copyPortfolio.onclick=copyForAI;
  document.querySelector('[data-portfolio-copy]')?.addEventListener('click',copyForAI);
  const avatar=(img,state)=>{img.src=avatarUrl.href+'#'+state;};
  avatar(launch.querySelector('img'),'idle');avatar(el('.mc-head img'),'idle');
  avatar(el('.mc-dialog-heading img'),'smile');
  let timer, pollTimer, busy=false, checking=false, revision=0;
  let state='checking';
  let greeted=false, expanded=false;
  const welcomeDelayMs=5000;
  let welcomeTimer, welcomePending=true;
  document.querySelector('.hero-ai')?.addEventListener('focusin',()=>{
    clearTimeout(welcomeTimer);welcomePending=false;
  });
  const history=[];
  const questions=[
    'How does AK Streamers know which devices are still online?',
    'Where do WebSockets fit into an AK Streamers session?',
    'How does a spoken question become a video reply in TWIN AI?',
    'Which parts of TWIN AI run on the user’s own PC?',
    'How can Optiworld trace a cash correction after the till balances?',
    'What happens to MariaDB if a backup fails halfway through?',
    'How does Ali check that a downloaded backup is intact?',
    'How does an RBX Store payment become a receipt and a support ticket?',
    'What can Zenix staff do when a customer needs a bigger server?',
    'How does MogaDelivery hand an order from dispatcher to driver?',
    'How does Shorts Generator decide where a clip should start?',
    'What can Ali’s process watcher tell me after a program has closed?',
    'How does Third Eye use a screenshot to help with a coding question?',
    'What happens when the host locks an answer in Ali’s live quiz?',
    'How does a shopper go from browsing frames to booking at Optiraffiné?',
    'What does TriageKit check when a pull request comes in?',
    'How did Ali turn MovieBypass into a Windows app?',
    'How does Ali’s trading simulator track gains without spending money?',
    'Which two projects would you pick for a full-stack interview with Ali?',
    'What did Ali build that puts his cloud architecture credentials to work?'
  ];
  const prompts=el('.mc-prompts');
  const seenKey='micho:questions:'+site.pathname;
  let seen=[];
  function suggestPair() {
    try {
      const saved=JSON.parse(localStorage.getItem(seenKey));
      if(Array.isArray(saved))seen=[...new Set(saved.filter(q=>questions.includes(q)))];
    } catch {}
    const previousPair=seen.slice(-2);
    for(const button of prompts.querySelectorAll('button')) {
      if(seen.length===questions.length)seen=[];
      const pool=questions.filter(q=>!seen.includes(q) && !previousPair.includes(q));
      const question=pool[Math.floor(Math.random()*pool.length)];
      button.textContent=question;
      seen.push(question);
    }
    try {localStorage.setItem(seenKey,JSON.stringify(seen));} catch {}
    prompts.hidden=false;
  }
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
    if(value && !expanded && !busy)suggestPair();
    expanded=value;
    if(!value)showTools(false);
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
  launch.onclick=()=>open(true); el('.mc-close').onclick=()=>open(false);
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
  widget.addEventListener('keydown',e=>{
    if(e.key!=='Escape' || !expanded || connectDialog.open)return;
    if(actions.hidden)open(false);
    else {showTools(false);toolsToggle.focus();}
  });
  function add(role,text,links=[]) {
    const msg=document.createElement('div');msg.className='mc-msg '+role;
    const speaker=document.createElement('b');speaker.textContent=role==='user'?'You':'Micho';
    const body=document.createElement('p');body.textContent=text;msg.append(speaker,body);
    for(const ref of links){
      if(typeof ref?.url!=='string' || typeof ref.title!=='string')continue;
      let target;
      try {target=new URL(ref.url,site);} catch {continue;}
      if(!['https:','http:','mailto:'].includes(target.protocol) || target.username || target.password)continue;
      const a=document.createElement('a');a.href=target.href;a.textContent=ref.title+' ↗';
      a.target='_blank';a.rel='noopener';msg.append(a);
    }
    log.append(msg);
    const scroll=el('.mc-scroll');
    scroll.scrollTop=scroll.scrollHeight;
    if(role==='assistant') {
      const clipped=scroll.getBoundingClientRect().top-msg.getBoundingClientRect().top;
      if(clipped>0)scroll.scrollTop-=clipped;
    }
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
      if(expanded)suggestPair();
      add('assistant',data.answer,data.sources);history.push(question,{role:'assistant',content:data.answer.slice(0,2000)});
      if(history.length>8)history.splice(0,2);
      availability('awake');avatar(el('.mc-head img'),'wink');
    } catch(err) {
      prompts.hidden=false;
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
