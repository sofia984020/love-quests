const games = [
  [
    "Kiss Attack",
    "Reflex",
    "Catch the moving target in 20 seconds.",
    "kiss-attack.webp",
  ],
  [
    "Tic-Tac-Love",
    "Two players",
    "Take turns on the same phone.",
    "tic-tac-love.webp",
  ],
  [
    "Know Your Partner",
    "Two players",
    "Guess what your partner would choose.",
    "couple.webp",
  ],
  [
    "Love Racing",
    "Racing",
    "Race rival cars or challenge your partner in a timed coastal sprint.",
    "race-cover.svg",
  ],
  [
    "Love Rush",
    "Runner",
    "Switch lanes, jump and collect hearts.",
    "love-rush.webp",
  ],
  [
    "Who’s More Likely To?",
    "Two players",
    "Find out how often you agree.",
    "wedding.webp",
  ],
  [
    "Penalty Showdown",
    "Sports",
    "Beat the keeper in five shots.",
    "penalty-showdown.webp",
  ],
  [
    "The Doll vs The Don",
    "Fighting",
    "Win a sparring match against the computer.",
    "fight-concept.webp",
  ],
];

const prompts = {
  "Know Your Partner": [
    ["Their ideal date?", "Beach", "Cinema", "Dinner at home"],
    ["Their favorite treat?", "Chocolate", "Chips", "Pastry"],
    ["Their perfect Saturday?", "Sleep in", "Go exploring", "Stay up late"],
    ["Their road-trip soundtrack?", "Old favorites", "New music", "A podcast"],
    ["Their dream gift?", "A letter", "A surprise weekend", "A handmade gift"],
  ],
  "Mind Reader": [
    ["Pick a time of day.", "Sunrise", "Sunset", "Midnight"],
    ["Pick a drink.", "Coffee", "Tea", "Fresh juice"],
    ["Pick a weekend escape.", "City", "Beach", "Mountains"],
    ["Pick a movie night.", "Horror", "Comedy", "Romance"],
    ["Pick a memory to keep.", "A photo", "A voice note", "A letter"],
  ],
  "Who’s More Likely To?": [
    ["Who steals fries from the other plate?", "Sofia", "Ismail"],
    ["Who apologizes first?", "Sofia", "Ismail"],
    ["Who packs at the last minute?", "Sofia", "Ismail"],
    ["Who turns a short drive into a road trip?", "Sofia", "Ismail"],
    ["Who plans the best surprises?", "Sofia", "Ismail"],
  ],
};

function element(tag, text, parent) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  parent?.append(node);
  return node;
}
function button(root, label, onClick) {
  const control = element("button", label, root);
  control.type = "button";
  control.onclick = onClick;
  return control;
}

export function mountArcade(root, { name, saveScore, artURL, db }) {
  const hub = element("section", "", root);
  hub.className = "arcade-hub";
  element("h2", "The Doll & The Don Arcade", hub);
  element("p", "Earn 100 Love Coins for each completed round.", hub);
  const menu = element("div", "", hub);
  menu.className = "arcade-menu";
  const dialog = element("dialog", "", document.body);
  dialog.className = "arcade-dialog";
  dialog.setAttribute("aria-labelledby", "arcade-title");
  let stop = () => {};
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    stop();
    dialog.replaceChildren();
  });
  const scenery={
    "Kiss Attack":['#77bce5','#ffe3ad','#416d52','park'],
    "Tic-Tac-Love":['#91c9e8','#f8e2b5','#9c785a','cafe'],
    "Know Your Partner":['#5d87bb','#ffd4a5','#36445f','roof'],
    "Love Rush":['#63c8e8','#d9f5e5','#258b79','track'],
    "Who’s More Likely To?":['#d5c5ac','#fff1d6','#746052','room'],
    "Penalty Showdown":['#68b5e7','#d9f0ff','#39834d','stadium'],
    "The Doll vs The Don":['#172d50','#625c85','#282b40','arena']
  };
  function backdrop(game){
    const [sky,horizon,ground,type]=scenery[game];let detail='';
    if(type==='stadium'||type==='arena'){detail='<path d="M0 130Q400 235 800 130V300H0Z" fill="#26364c"/><path d="M0 155Q400 250 800 155M0 180Q400 275 800 180" fill="none" stroke="#b9c7d4" stroke-width="12" stroke-dasharray="9 5"/><path d="M260 280V210H540V280M260 210L540 280M540 210L260 280" fill="none" stroke="white" stroke-width="3" opacity=".7"/>';}
    else if(type==='room'){detail='<rect x="60" y="40" width="250" height="190" rx="8" fill="#b8d5e1" stroke="#fff0d7" stroke-width="12"/><path d="M185 40V230M60 135H310" stroke="#fff0d7" stroke-width="8"/><rect x="420" y="190" width="320" height="110" rx="25" fill="#a88c73"/><rect x="450" y="165" width="120" height="75" rx="14" fill="#c4a98b"/>';}
    else if(type==='roof'){detail=Array.from({length:12},(_,i)=>'<rect x="'+(i*70)+'" y="'+(120+(i*37)%100)+'" width="58" height="160" fill="#536b85"/>').join('')+'<path d="M0 265H800" stroke="#e4c8a9" stroke-width="12"/>';}
    else {detail=[65,180,640,745].map((x,i)=>'<path d="M'+x+' 280l8-150 8 150" fill="#695749"/><ellipse cx="'+(x+8)+'" cy="125" rx="'+(type==='track'?50:64)+'" ry="45" fill="'+(i%2?'#4a8866':'#36775b')+'"/>').join('');if(type==='cafe')detail+='<path d="M80 185l85-55 85 55zM550 185l85-55 85 55z" fill="#e9c5a0"/><path d="M165 185v100M635 185v100" stroke="#765d4b" stroke-width="5"/>';if(type==='track')detail+='<path d="M330 250H470L760 450H40Z" fill="#a97b70"/><path d="M400 250V450" stroke="#fff" stroke-width="4" stroke-dasharray="12 8"/>';}
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset="1" stop-color="'+horizon+'"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="650" cy="85" r="45" fill="#fff4d4" opacity=".7"/><path d="M0 270H800V450H0Z" fill="'+ground+'"/>'+detail+'</svg>';return 'data:image/svg+xml,'+encodeURIComponent(svg);
  }
  const coverCache=new Map();
  function themedCover(node,game,art){
    if(!scenery[game])return;
    const url=new URL(art,document.baseURI).href;
    if(!coverCache.has(game))coverCache.set(game,new Promise(resolve=>{
      const img=new Image();img.onload=()=>{try{
        const c=document.createElement('canvas');const scale=Math.min(1,900/img.width);c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);const ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height);const im=ctx.getImageData(0,0,c.width,c.height),d=im.data,w=c.width,h=c.height,seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;
        function add(i){if(seen[i])return;seen[i]=1;const k=i*4,r=d[k],g=d[k+1],b=d[k+2];if(d[k+3]<20||(r>125&&r-g>15&&b-g>5&&r>b*.9&&g>55)){queue[tail++]=i;}}
        for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}
        while(head<tail){const i=queue[head++];d[i*4+3]=0;const x=i%w;if(x>0)add(i-1);if(x<w-1)add(i+1);if(i>=w)add(i-w);if(i<w*(h-1))add(i+w);}
        if(tail<w*h*.025||tail>w*h*.7){resolve(null);return;}ctx.putImageData(im,0,0);resolve(c.toDataURL('image/png'));
      }catch{resolve(null);}};img.onerror=()=>resolve(null);img.src=url;
    }));
    coverCache.get(game).then(fg=>{if(fg){node.style.setProperty('--arcade-art','url("'+fg+'"), url("'+backdrop(game)+'")');}});
  }
  function racingCover(node){
    const layer=element("span","",node);layer.setAttribute("aria-hidden","true");layer.style.cssText="position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0;background:linear-gradient(0deg,#160c24 0%,transparent 38%)";
    for(const [who,left] of [["sofia","24%"],["ismail","52%"]]){const img=element("img","",layer);img.alt="";img.src=artURL(who+"-0-0.webp")||artURL(who+".webp")||"";img.style.cssText="position:absolute;left:"+left+";bottom:12%;width:29%;height:82%;object-fit:contain;object-position:bottom;filter:drop-shadow(3px 5px 4px #160c24aa)";}
    node.style.position="relative";node.style.isolation="isolate";
  }
  for (const [game, genre, description, art] of games) {
    const card = button(menu, "", () => open(game, genre, description, art));
    card.style.setProperty(
      "--arcade-art",
      `url("${new URL(art, document.baseURI).href}")`,
    );
    if(game==="Love Racing")racingCover(card);else themedCover(card,game,art);
    for(const label of [element("small", genre, card),element("strong", game, card)]){label.style.position="relative";label.style.zIndex="1";}
  }
  return {
    openPenalties: () =>
      open(...games.find(([game]) => game === "Penalty Showdown")),
    close: () => {
      if (dialog.open) dialog.close();
    },
  };

  function open(game, genre, description, art) {
    stop();
    dialog.replaceChildren();
    dialog.style.setProperty(
      "--arcade-art",
      `url("${new URL(art, document.baseURI).href}")`,
    );
    const header = element("header", "", dialog);
    header.className = "arcade-header";
    button(header, "Back to arcade", () => dialog.close());
    const heading = element("h2", game, header);
    heading.id = "arcade-title";
    const arena = element("div", "", dialog);
    arena.className = "arcade-arena";
    if (!dialog.open) dialog.showModal();

    function intro() {
      arena.replaceChildren();
      const cover = element("div", "", arena);
      cover.className = "arcade-cover";
      if(game==="Love Racing")racingCover(cover);else themedCover(dialog,game,art);
      for(const label of [element("small", genre, cover),element("p", description, cover),button(cover, "Start game", play)]){label.style.position="relative";label.style.zIndex="1";}cover.querySelector("button").focus();
    }

    function play() {
      stop();
      stop = () => {};
      arena.replaceChildren();
      const info = element("p", "", arena);
      info.className = "arcade-score";
      info.setAttribute("aria-live", "polite");
      const grid = element("div", "", arena);
      grid.className = "arcade-board";
      let finished = false;
      const roundId = crypto.randomUUID();

      function finish(score, summary) {
        if (finished) return;
        finished = true;
        stop();
        grid.replaceChildren();
        grid.className = "arcade-result";
        info.textContent = summary;
        if(game==="Love Racing"){
 const win=/Finished #1|You win|Sofia wins|Ismail wins/.test(summary);
 const who=/Ismail wins/.test(summary)?"Ismail":/Sofia wins/.test(summary)?"Sofia":name();
 const stage=element("div","",grid);stage.style.cssText="position:relative;isolation:isolate;overflow:hidden;width:100%;min-height:390px;border-radius:20px;background:linear-gradient(180deg,#24103c,#bd357e 48%,#ff9a65 65%,#18172c 66%);text-align:center;display:flex;flex-direction:column;align-items:center;padding:20px 8px;box-sizing:border-box";
 const skyline=element("div","",stage);skyline.style.cssText="position:absolute;inset:40% 0 0;z-index:-1;display:flex;align-items:flex-start;justify-content:space-around;opacity:.75";
 for(let i=0;i<12;i++){const tower=element("div","",skyline);tower.style.cssText="width:7%;height:"+(25+(i*17)%55)+"%;align-self:flex-end;background:repeating-linear-gradient(0deg,#27213e 0 10px,#ed76bd 11px 12px,#27213e 13px 18px);border-top:2px solid #63eaff";}
 const title=element("h2",win?"VICTORY":"RACE COMPLETE",stage);title.style.cssText="margin:0;font-size:clamp(32px,10vw,58px);font-weight:1000;letter-spacing:-2px;color:#fff3d5;text-shadow:3px 4px #24102d,0 0 20px #ffb54a;font-style:italic";
 const portrait=element("div","",stage);portrait.style.cssText="position:relative;width:220px;height:245px;max-width:100%";
 const avatar=element("img","",portrait);avatar.alt=who;avatar.src=artURL(who.toLowerCase()+"-0-0.webp")||artURL(who.toLowerCase()+".webp")||"";avatar.style.cssText="width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 8px 12px #170c27)";
 if(win){const trophy=element("div","🏆",portrait);trophy.style.cssText="position:absolute;left:48%;top:49%;font-size:76px;filter:drop-shadow(0 0 15px #ffcb55);transform:rotate(-8deg)";}
 element("h3",who+" · NEO MIAMI",stage).style.cssText="color:white;margin:0;font-weight:900;letter-spacing:2px";
 element("p",summary,stage).style.cssText="color:#fff3d5;margin:8px;font-size:18px;font-weight:800";
 }
 const reward = element("p", "Saving your round…", grid);
        reward.setAttribute("role", "status");
        async function collect() {
          retry.hidden = true;
          replay.disabled = true;
          try {
            const coins = await saveScore(game, score, roundId);
            reward.textContent = coins
              ? "+" + coins + " Love Coins"
              : "Score saved.";
          } catch (error) {
            reward.textContent = error.message || "Could not save your round.";
            retry.hidden = false;
          } finally {
            replay.disabled = false;
          }
        }
        const retry = button(grid, "Retry reward", collect);
        const replay = button(grid, "Play again", play);
        collect();
      }

      if (game === "Love Racing") {
        grid.className = "arcade-action";
        stop = mountRace(grid, info, finish, name, db, artURL);
      } else if (
        ["Love Rush", "Penalty Showdown", "The Doll vs The Don"].includes(game)
      ) {
        info.textContent = description;
        grid.className = "arcade-action";
        stop = window.actionGame(game, grid, { name, artURL }, (score) =>
          finish(
            score,
            game === "Penalty Showdown"
              ? `${score} of 5 goals`
              : game === "Love Rush"
                ? `${score} points`
                : score
                  ? "You won the match"
                  : "Your opponent won",
          ),
        );
      } else if (game === "Kiss Attack") {
        let target = -1;
        let score = 0;
        const end = performance.now() + 20000;
        const cells = Array.from({ length: 9 }, (_, index) =>
          button(grid, "", () => {
            if (index === target) {
              score += 10;
              move();
              showScore();
            }
          }),
        );
        function move() {
          target = (target + 1 + Math.floor(Math.random() * 8)) % 9;
          cells.forEach((cell, index) => {
            cell.dataset.target = String(index === target);
            cell.setAttribute(
              "aria-label",
              index === target ? "Heart target" : "Empty tile " + (index + 1),
            );
          });
        }
        function showScore() {
          const seconds = Math.max(
            0,
            Math.ceil((end - performance.now()) / 1000),
          );
          info.textContent = `${score} points · ${seconds}s`;
          if (!seconds) finish(score, `Final score · ${score}`);
        }
        move();
        showScore();
        const countdown = setInterval(showScore, 200);
        const shifts = setInterval(move, 900);
        stop = () => {
          clearInterval(countdown);
          clearInterval(shifts);
        };
      } else if (game === "Tic-Tac-Love") {
        const board = Array(9).fill("");
        const lines = [
          [0, 1, 2],
          [3, 4, 5],
          [6, 7, 8],
          [0, 3, 6],
          [1, 4, 7],
          [2, 5, 8],
          [0, 4, 8],
          [2, 4, 6],
        ];
        let turn = "X";
        info.textContent = "Sofia’s turn";
        const cells = board.map((_, index) => {
          const cell = button(grid, "", () => {
            if (board[index]) return;
            board[index] = turn;
            cell.textContent = turn;
            cell.dataset.mark = turn;
            cell.setAttribute(
              "aria-label",
              "Square " + (index + 1) + ", " + turn,
            );
            const winner = lines.find((line) =>
              line.every((place) => board[place] === turn),
            );
            if (winner || board.every(Boolean)) {
              const winnerName = turn === "X" ? "Sofia" : "Ismail";
              if (winner)
                winner.forEach((place) => {
                  cells[place].dataset.winner = "true";
                });
              cells.forEach((item) => {
                item.disabled = true;
              });
              info.textContent = winner ? winnerName + " wins" : "Draw";
              const actions = element("div", "", arena);
              actions.className = "arcade-result";
              button(actions, "Continue", () =>
                finish(
                  winner && winnerName === name() ? 10 : 0,
                  info.textContent,
                ),
              );
              return;
            }
            turn = turn === "X" ? "O" : "X";
            info.textContent = (turn === "X" ? "Sofia" : "Ismail") + "’s turn";
          });
          cell.setAttribute("aria-label", "Empty square " + (index + 1));
          return cell;
        });
      } else {
        grid.className = "arcade-quiz";
        let index = 0;
        let answer, guess;
        let points = 0;
        const questions = prompts[game];
        const guessing = game === "Know Your Partner";
        function question(player) {
          grid.replaceChildren();
          const [prompt, ...choices] = questions[index];
          info.textContent = `Round ${index + 1} of ${questions.length} · ${player}`;
          element("h3", prompt, grid);
          for (const choice of choices)
            button(grid, choice, () => {
              if (answer === undefined) {
                answer = choice;
                grid.replaceChildren();
                info.textContent =
                  "Pass the phone to " + (index % 2 === 0 ? "Ismail" : "Sofia");
                button(grid, "I’m ready", () =>
                  question(
                    (index % 2 === 0 ? "Ismail" : "Sofia") +
                      (guessing ? " guesses" : " chooses"),
                  ),
                ).focus();
              } else {
                guess = choice;
                if (answer === guess) points += 10;
                grid.replaceChildren();
                info.textContent =
                  answer === guess ? "Match · +10" : "Different choices";
                element("p", `${answer} / ${guess}`, grid);
                button(
                  grid,
                  index + 1 === questions.length ? "See results" : "Next round",
                  () => {
                    index++;
                    answer = undefined;
                    if (index === questions.length)
                      finish(
                        points,
                        `${points / 10} of ${questions.length} matches`,
                      );
                    else
                      question(
                        index % 2 === 0 ? "Sofia chooses" : "Ismail chooses",
                      );
                  },
                ).focus();
              }
            });
        }
        question("Sofia chooses");
      }
    }
    intro();
  }
}

function mountRace(root, info, finish, name, db, artURL) {
  let renderer=null, trackSlope=()=>0, generation=0;let raf=0, stopped=false, running=false, mode='npc', round=0, times=[];
  const choose=element('div','',root);choose.style.cssText='display:grid;gap:12px;padding:16px;background:linear-gradient(145deg,#263e60,#121b2b);border-radius:18px;color:white';const hero=element('div','',choose);hero.style.cssText='position:relative;overflow:hidden;aspect-ratio:16/10;border-radius:14px;background:linear-gradient(0deg,#10182755,transparent),url(race-cover.svg?v=10) center/cover';for(const [who,left] of [['sofia','18%'],['ismail','48%']]){const img=element('img','',hero);img.alt=who;img.src=artURL(who+'-0-0.webp')||artURL(who+'.webp')||'';img.style.cssText='position:absolute;bottom:0;left:'+left+';width:34%;height:95%;object-fit:contain;object-position:bottom;filter:drop-shadow(0 5px 7px #1118)';}element('h2','Atlantic Coast Grand Prix',choose);element('p','1.8 KM · SUNSET CIRCUIT · 3 RIVALS',choose);
  button(choose,'Start · Solo race',()=>start('npc'));
  button(choose,'Multiplayer · Race together',join);button(choose,'Sofia vs Ismail · time trial',()=>start('duel'));
  info.textContent='Choose your race';
  let keys=new Set(), listeners=[], online=null, poll=0, busy=false, opponent=null, raceStart=0, local={distance:0,lane:0,finished:null};
  async function join(){
    if(online||stopped)return;
    choose.replaceChildren();element('h2','Waiting for your partner…',choose);const status=element('p','Connecting securely',choose);
    try{
      const {data,error}=await db.auth.getUser();if(error||!data.user)throw Error('Sign in first');
      const id=data.user.id,ticket=crypto.randomUUID(),joined=new Date().toISOString();
      online={player_id:id,ticket,joined_at:joined};
      const result=await db.from('lq_race_presence').upsert({...online,heartbeat:joined,...local});if(result.error)throw result.error;
      if(stopped){await db.from('lq_race_presence').delete().eq('player_id',id).eq('ticket',ticket);return;}
      async function sync(){
        if(stopped||busy)return;busy=true;
        try{
          const write=await db.from('lq_race_presence').update({...local,heartbeat:new Date().toISOString()}).eq('player_id',id).eq('ticket',ticket);if(write.error)throw write.error;
          const read=await db.from('lq_race_presence').select('*').neq('player_id',id).gt('heartbeat',new Date(Date.now()-3500).toISOString());if(read.error)throw read.error;
          const peer=read.data[0];if(peer){
            if(!raceStart){raceStart=Math.max(Date.parse(joined),Date.parse(peer.joined_at))+7000;opponent=peer;start('online');}
            else if(peer.ticket===opponent.ticket)opponent=peer;
          }else if(!raceStart)status.textContent='Ask your partner to open Race Together on their phone.';
          if(local.finished!==null&&opponent?.finished!=null){const win=local.finished<opponent.finished;finish(win?40:20,'You '+local.finished.toFixed(2)+'s · Partner '+opponent.finished.toFixed(2)+'s · '+(win?'You win':local.finished===opponent.finished?'Draw':'Partner wins'));}
        }catch(e){status.textContent=e.message||'Connection interrupted';}finally{busy=false;}
      }
      poll=setInterval(sync,250);sync();
    }catch(e){status.textContent=e.message;online=null;button(choose,'Retry',join);}
  }
  function listen(target,event,fn){target.addEventListener(event,fn);listeners.push(()=>target.removeEventListener(event,fn));}
  function cleanup(){root.style.cssText='';generation++;renderer?.dispose();renderer=null;cancelAnimationFrame(raf);keys.clear();listeners.splice(0).forEach(fn=>fn());running=false;}
  async function start(selected){
    cleanup();mode=selected;root.replaceChildren();
    const canvas=element('canvas','',root);canvas.width=480;canvas.height=640;root.style.cssText='position:fixed;inset:0;z-index:9999;display:block;background:#181022;color:#fff;overflow:hidden';
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;background:#182436;touch-action:none';
    const ctx=null;const token=generation;try{const module=await import('./race-3d.js?v=neo-miami-hypercar11');trackSlope=module.trackSlope;const view=await module.createRaceScene(canvas);if(stopped||token!==generation){view.dispose();return;}renderer=view;}catch(error){root.style.cssText='';info.textContent='3D racing could not start on this device: '+(error.message||'WebGL unavailable');return;}
    const exit=button(root,'✕ Exit',()=>{cleanup();finish(0,'Race exited');});exit.style.cssText='position:absolute;top:calc(env(safe-area-inset-top) + 10px);left:12px;z-index:2;background:#170e2880;color:white;border:1px solid #ffffff55;border-radius:20px;padding:8px 14px';const brand=element('div','LOVE RACING ♡',root);brand.style.cssText='position:absolute;top:calc(env(safe-area-inset-top) + 18px);right:15px;color:#fff;font-weight:900;letter-spacing:2px;text-shadow:0 0 12px #ff269e';const hud=element('div','',root);hud.style.cssText='position:absolute;top:calc(env(safe-area-inset-top) + 58px);left:12px;right:12px;display:grid;grid-template-columns:repeat(4,1fr);gap:5px;text-align:center;font-variant-numeric:tabular-nums;pointer-events:none';const meters=['SPEED','TIME','DISTANCE','NITRO'].map(label=>{const tile=element('div','',hud);tile.style.cssText='background:#170e2870;border:1px solid #ffffff35;border-radius:14px;padding:7px 2px;backdrop-filter:blur(8px)';const small=element('small',label,tile);small.style.cssText='display:block;color:#c2bfd1;font-size:10px;letter-spacing:1px';const val=element('strong','0',tile);val.style.cssText='font-size:15px;color:white';return val;});
    const progress=element('div','',root);progress.style.cssText='position:absolute;top:calc(env(safe-area-inset-top) + 120px);left:12px;right:12px;height:7px;background:#ffffff35;border-radius:8px;overflow:hidden';const fill=element('div','',progress);fill.style.cssText='height:100%;width:0%;background:linear-gradient(90deg,#ff48b8,#65eaff)';const notice=element('div','',root);notice.style.cssText='position:absolute;top:calc(env(safe-area-inset-top) + 138px);left:12px;right:12px;text-align:center;color:white;font-weight:900;font-size:17px;text-shadow:0 2px 8px #000;pointer-events:none';const countdown=element('div','',root);countdown.style.cssText='position:absolute;top:38%;left:0;right:0;text-align:center;font-size:72px;font-weight:900;color:white;text-shadow:0 0 25px #ff269e;pointer-events:none';const nitroTrack=element('div','',meters[3].parentElement);nitroTrack.style.cssText='height:5px;margin:5px 5px 0;background:#ffffff25;border-radius:8px;overflow:hidden';const nitroFill=element('div','',nitroTrack);nitroFill.style.cssText='height:100%;width:100%;background:#a66cff';let boostButton;const controls=element('div','',root);controls.style.cssText='position:absolute;bottom:calc(env(safe-area-inset-bottom) + 20px);left:12px;right:12px;display:grid;grid-template-columns:repeat(6,1fr);gap:7px;touch-action:none';
    for(const [label,key] of [['◀','left'],['▶','right'],['NITRO','boost'],['BRAKE','brake'],['ACCELERATE','gas']]){
      const b=button(controls,label,()=>{});b.style.cssText='min-width:0;padding:15px 2px;font-size:13px;font-weight:800;touch-action:none;user-select:none;border:1px solid #ffffff25;border-radius:28px;color:white;backdrop-filter:blur(8px);background:'+(key==='gas'?'#247d6270':key==='brake'?'#a33c5370':key==='boost'?'#7153b580':'#35445c70')+';grid-column:span '+(key==='gas'?2:1);
      if(key==='boost')boostButton=b;listen(b,'pointerdown',e=>{e.preventDefault();keys.add(key);try{b.setPointerCapture(e.pointerId)}catch{};});
      for(const ev of ['pointerup','pointercancel','lostpointercapture'])listen(b,ev,()=>keys.delete(key));
    }
    const map={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'gas',ArrowDown:'brake',' ':'boost'};
    listen(window,'keydown',e=>{if(map[e.key]){e.preventDefault();keys.add(map[e.key])}});
    listen(window,'keyup',e=>{if(map[e.key])keys.delete(map[e.key])});listen(window,'blur',()=>keys.clear());
    let throttle=false;let x=0,speed=0,distance=0,nitro=100,elapsed=0,prev=performance.now(),count=3,hit=0;let boostActive=false,boostLocked=false,rechargeDelay=0;
    const length=1800, rivals=[{x:-.65,d:12,v:36,c:'#f6a9c9'},{x:0,d:28,v:40,c:'#f5d279'},{x:.65,d:45,v:43,c:'#7bd9ed'}];
    const driver=mode==='duel'?(round===0?'Sofia':'Ismail'):name();
    info.textContent=driver+' · Neo Miami · 1.8 km · Hold accelerate';
    function car(cx,cy,w,h,color){
      ctx.save();ctx.translate(cx,cy+h*.55);ctx.scale(w/100,h/100);
      function shape(points,fill){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
      ctx.shadowColor=color;ctx.shadowBlur=18;ctx.fillStyle='#090b16';ctx.beginPath();ctx.ellipse(0,38,54,15,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
      for(const x of [-48,34]){ctx.fillStyle='#080910';ctx.fillRect(x,-8,14,49);}
      const paint=ctx.createLinearGradient(-48,0,48,0);paint.addColorStop(0,'#262238');paint.addColorStop(.23,color);paint.addColorStop(.55,color);paint.addColorStop(1,'#362139');
      shape([[-46,35],[-48,8],[-34,-23],[-24,-46],[24,-46],[34,-23],[48,8],[46,35],[34,47],[-34,47]],paint);
      shape([[-27,-24],[-20,-43],[20,-43],[27,-24]],'#19243b');
      shape([[-34,-19],[34,-19],[39,7],[-39,7]],'#111b2e');
      shape([[-29,-16],[29,-16],[32,3],[-32,3]],'#344b68');
      shape([[-44,20],[-31,10],[31,10],[44,20],[39,37],[-39,37]],paint);
      shape([[-44,36],[44,36],[35,47],[-35,47]],'#10131e');
      ctx.fillStyle='#171a27';ctx.fillRect(-48,12,96,5);
      ctx.shadowColor='#ff315d';ctx.shadowBlur=12;ctx.fillStyle='#ff315d';ctx.fillRect(-41,25,28,5);ctx.fillRect(13,25,28,5);ctx.shadowBlur=0;
      ctx.fillStyle='#ffb4bc';ctx.fillRect(-39,25,24,1.5);ctx.fillRect(15,25,24,1.5);
      ctx.fillStyle='#b5b9c5';ctx.fillRect(-10,32,20,7);ctx.fillStyle='#242733';ctx.fillRect(-8,34,16,3);
      ctx.fillStyle='#9ca3b5';ctx.fillRect(-32,42,12,4);ctx.fillRect(20,42,12,4);ctx.restore();
    }
    function draw(){
      const sky=ctx.createLinearGradient(0,0,0,260);sky.addColorStop(0,'#100b30');sky.addColorStop(1,'#b32b89');ctx.fillStyle=sky;ctx.fillRect(0,0,480,260);
      ctx.fillStyle='#ffe3aa';ctx.beginPath();ctx.arc(350,105,35,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#152b48';ctx.fillRect(0,205,480,435);for(let i=0;i<18;i++){const h=20+(i*37)%95;ctx.fillStyle='#211b40';ctx.fillRect(i*29,210-h,23,h);ctx.fillStyle=i%2?'#ed65cd':'#57dfff';for(let j=0;j<h-8;j+=12)ctx.fillRect(i*29+5,215-h+j,3,5);}
      for(let i=0;i<80;i++){const t=i/80,y=210+t*t*430,yy=210+((i+1)/80)**2*430,w=18+t*225,center=240+Math.sin(distance/230+t*2)*35*t;
        ctx.fillStyle=Math.floor((1/Math.max(.035,t))*5+distance/5)%2?'#3c414d':'#414651';ctx.fillRect(center-w,y,w*2,yy-y+1);
        ctx.fillStyle=Math.floor((1/Math.max(.035,t))*5+distance/5)%2?'#55e8ff':'#f34ecb';ctx.fillRect(center-w-5*t,y,5*t,yy-y+1);ctx.fillRect(center+w,y,5*t,yy-y+1);
        if(Math.floor((1/Math.max(.035,t))*5+distance/5)%2){ctx.fillStyle='#fff9dd';for(const lane of [-1/3,1/3])ctx.fillRect(center+w*lane-1.5*t,y,3*t,yy-y+1);}
      }
      if(mode==='npc')for(const rival of [...rivals].sort((a,b)=>b.d-a.d)){const gap=rival.d-distance;if(gap< -15||gap>180)continue;const t=Math.max(.08,1-gap/180),y=210+t*t*340;car(240+Math.sin(distance/230+t*2)*35*t+rival.x*(18+t*200),y,18+40*t,28+58*t,rival.c);}
      if(mode==='online'&&opponent){const gap=opponent.distance-distance;if(gap>=-15&&gap<=180){const t=Math.max(.08,1-gap/180);car(240+Math.sin(distance/230+t*2)*35*t+opponent.lane*(18+t*200),210+t*t*340,18+40*t,28+58*t,'#65eaff');}}
      car(240+Math.sin(distance/230+2)*35+x*190,510,116,118,driver==='Sofia'?'#ff54bb':'#4bdcff');
      if(keys.has('boost')&&nitro>0&&speed>5){ctx.fillStyle='#65eaff';ctx.shadowColor='#65eaff';ctx.shadowBlur=18;const px=240+Math.sin(distance/230+2)*35+x*190;ctx.fillRect(px-19,623,9,15);ctx.fillRect(px+10,623,9,15);ctx.shadowBlur=0;}if(count>0){ctx.fillStyle='#fff';ctx.font='bold 72px sans-serif';ctx.textAlign='center';ctx.fillText(Math.ceil(count),240,350);}
    }
    function tick(now){
      if(stopped||!running)return;
      const dt=Math.min(.05,(now-prev)/1000);prev=now;
      if(mode==='online'&&raceStart>Date.now())count=(raceStart-Date.now())/1000;else if(count>0){count=mode==='online'?0:count-dt;}else{
        elapsed+=dt;const requested=keys.has('boost');if(!requested&&nitro>=25)boostLocked=false;const boosting=requested&&!boostLocked&&nitro>0&&speed>5&&!keys.has('brake');boostActive=boosting;
        speed=Math.max(0,Math.min(boosting?76:57,speed+(keys.has('brake')?-42:throttle||keys.has('gas')||boosting?22:-9)*dt));
        if(boosting){speed=Math.min(76,speed+30*dt);nitro=Math.max(0,nitro-25*dt);rechargeDelay=2;if(nitro<=0){boostLocked=true;boostActive=false;}}else{rechargeDelay=Math.max(0,rechargeDelay-dt);if(rechargeDelay===0)nitro=Math.min(100,nitro+10*dt);}
        const turn=(trackSlope(distance+8)-trackSlope(distance))/8;const steer=((keys.has('right')?1:0)-(keys.has('left')?1:0));const next=x+steer*dt*1.55-turn*speed*speed*dt*.075;if(Math.abs(next)>.88&&speed>8){speed=Math.max(8,speed-24*dt);hit=Math.max(hit,.15);}x=Math.max(-.88,Math.min(.88,next));
        distance+=speed*dt;if(mode==='online'){local.distance=Math.min(length,distance);local.lane=x;}hit=Math.max(0,hit-dt);
        if(mode==='npc')for(const rival of rivals){rival.d+=rival.v*dt;if(hit===0&&Math.abs(rival.d-distance)<6&&Math.abs(rival.x-x)<.24){speed*=.58;hit=1;}}
        if(distance>=length||elapsed>=100){renderer.draw({x,distance:Math.min(distance,length),driver,boost:false,rivals:[]});
          cleanup();const time=elapsed.toFixed(2);if(mode==='online'){local.finished=distance>=length?elapsed:100;root.replaceChildren();element('h3','Waiting for your partner to finish…',root);return;}
          if(mode==='duel'){times.push(elapsed);if(round===0){round=1;root.replaceChildren();info.textContent='Sofia: '+time+'s · Pass the phone to Ismail';button(root,'Start Ismail’s race',()=>start('duel'));return;}finish(Math.max(0,Math.round(100-Math.min(...times))), 'Sofia '+times[0].toFixed(2)+'s · Ismail '+times[1].toFixed(2)+'s · '+(times[0]<times[1]?'Sofia wins':times[1]<times[0]?'Ismail wins':'Draw'));return;}
          const rank=1+rivals.filter(r=>r.d>distance).length;finish(Math.max(0,50-rank*10),distance>=length?'Finished #'+rank+' · '+time+'s':'Time limit reached');return;
        }
      }
      [Math.round(speed*3.6)+' km/h',elapsed.toFixed(2)+'s',Math.min(100,Math.round(distance/length*100))+'%',Math.round(nitro)+'%'].forEach((v,i)=>meters[i].textContent=v);meters[3].style.color=nitro>=25?'#d5baff':'#ff9d9d';nitroFill.style.width=nitro+'%';nitroFill.style.background=boostActive?'#65eaff':nitro<25?'#ff607d':'#a66cff';if(boostButton){boostButton.textContent=boostActive?'BOOST!':boostLocked?(nitro<25?'CHARGING':'RELEASE'):rechargeDelay>0?'COOLDOWN':'NITRO';boostButton.style.opacity=boostLocked?'.6':'1';}
      fill.style.width=Math.min(100,distance/length*100)+'%';const rank=mode==='npc'?1+rivals.filter(r=>r.d>distance).length:mode==='online'&&opponent?1+Number(opponent.distance>distance):1;const turnAhead=trackSlope(distance+45)-trackSlope(distance);notice.textContent=(mode==='npc'?'P'+rank+'/4 · ':mode==='online'?'P'+rank+'/2 · ':'')+Math.max(0,Math.ceil(length-distance))+' m to finish'+(length-distance<200?' · FINAL STRETCH':Math.abs(turnAhead)>.18?' · '+(turnAhead>0?'RIGHT CURVE →':'← LEFT CURVE'):'');countdown.textContent=count>0?Math.ceil(count):elapsed<.7?'GO!':'';renderer.draw({x,distance,driver,boost:boostActive,rivals:mode==='npc'?rivals:mode==='online'&&opponent?[{x:opponent.lane,d:opponent.distance}]:[]});if(count>0)info.textContent='Starting in '+Math.ceil(count)+'…';else info.textContent=driver+' · Neo Miami · '+(mode==='online'?'Online race':'1.8 km');raf=requestAnimationFrame(tick);
    }
    running=true;raf=requestAnimationFrame(tick);
  }
  return ()=>{stopped=true;cleanup();clearInterval(poll);if(online)db.from('lq_race_presence').delete().eq('player_id',online.player_id).eq('ticket',online.ticket).then(()=>{});};
}
