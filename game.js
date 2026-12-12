(()=>{
"use strict";
const COLORS=["red","green","yellow","blue"];
const NAMES={red:"Red",green:"Green",yellow:"Yellow",blue:"Blue"};
const START={red:0,green:13,yellow:26,blue:39};
const SAFE=[0,8,13,21,26,34,39,47];
const TRACK=[[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
const LANES={red:[[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],green:[[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],yellow:[[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]],blue:[[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]]};
const BASES={red:[0,0],green:[0,9],yellow:[9,9],blue:[9,0]};
const $=id=>document.getElementById(id);
let state,toastTimer=0,sound=true,audio=null;
function freshState(count=4,mode="friends"){const colors=count===2?["red","yellow"]:count===3?["red","green","yellow"]:COLORS;return{players:colors.map((color,i)=>({color,name:mode==="computer"&&i>0?"CPU "+NAMES[color]:NAMES[color]+" Player",tokens:[-1,-1,-1,-1],finished:false})),current:0,dice:null,legal:[],moves:0,captures:0,round:1,sixes:0,mode,gameOver:false};}
function tone(freq=480,duration=.08){if(!sound)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=freq;o.type="sine";g.gain.setValueAtTime(.07,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+duration);}catch(e){}}
function notify(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),1900);}
function player(){return state.players[state.current];}
function absPos(color,progress){return(START[color]+progress)%52;}
function makeBoard(){const board=$("board");board.innerHTML="";const cells=new Map();TRACK.forEach(([r,c],i)=>cells.set(r+","+c,i));
for(let r=0;r<15;r++)for(let c=0;c<15;c++){const key=r+","+c,idx=cells.get(key),cell=document.createElement("div");cell.className="cell";if(idx!==undefined){cell.classList.add("track");if(SAFE.includes(idx))cell.classList.add("safe");cell.dataset.track=idx;}board.appendChild(cell);}
Object.entries(BASES).forEach(([color,[r,c]])=>{const base=document.createElement("div");base.className="base "+color;base.style.gridArea=(r+1)+"/"+(c+1)+"/span 6/span 6";const inner=document.createElement("div");inner.className="base-inner";for(let i=0;i<4;i++){const slot=document.createElement("div");slot.className="yard-slot";slot.dataset.yard=color+":"+i;inner.appendChild(slot);}base.appendChild(inner);board.appendChild(base);});
Object.entries(LANES).forEach(([color,coords])=>coords.forEach(([r,c],i)=>{const cell=document.createElement("div");cell.className="cell track "+color;cell.style.gridArea=(r+1)+"/"+(c+1);cell.dataset.lane=color+":"+i;board.appendChild(cell);}));
const center=document.createElement("div");center.className="home-center";const label=document.createElement("span");label.textContent="HOME";center.appendChild(label);board.appendChild(center);
}
function cellForToken(color,progress,index){if(progress<0)return document.querySelector('[data-yard="'+color+":"+index+'"]');if(progress>=57)return null;if(progress>=51){const cell=document.querySelector('[data-lane="'+color+":"+(progress-51)+'"]');return cell;}const pos=absPos(color,progress);return document.querySelector('[data-track="'+pos+'"]');}
function render(){const p=player();$("playerCountLabel").textContent=state.players.length+" PLAYERS";$("playerList").innerHTML=state.players.map((pl,i)=>'<div class="player-row '+(i===state.current?'active':'')+'"><span class="player-swatch" style="background:var(--'+pl.color+')">'+pl.color[0].toUpperCase()+'</span><span class="player-info"><b>'+pl.name+'</b><small>'+(pl.finished?"Finished":pl.tokens.filter(t=>t===57).length+" home · "+pl.tokens.filter(t=>t>=0&&t<57).length+" on track")+'</small></span><span class="player-pieces">'+pl.tokens.filter(t=>t===57).length+'/4</span></div>').join("");
$("turnDot").style.background="var(--"+p.color+")";$("turnName").textContent=p.color.toUpperCase()+"'S TURN";$("turnAvatar").textContent=p.color[0].toUpperCase();$("turnAvatar").style.background="var(--"+p.color+")";$("turnCardName").textContent=p.name;$("roundLabel").textContent="GAME "+String(state.round).padStart(2,"0");$("movesCount").textContent=state.moves;$("capturesCount").textContent=state.captures;$("finishedCount").textContent=state.players.reduce((n,x)=>n+x.tokens.filter(t=>t===57).length,0)+"/"+(state.players.length*4);
$("diceFace").dataset.value=state.dice||1;$("rollButton").disabled=state.dice!==null||state.gameOver||isCpuTurn();$("turnMessage").textContent=state.gameOver?"Game completed!":state.dice===null?"Roll the dice to begin your turn.":state.legal.length?"Choose one of your highlighted tokens.":"No valid move. Your turn will pass.";
$("moveHint").textContent=state.dice===null?"Roll a 6 to bring a token onto the board.":state.legal.length?state.legal.length+" valid token move"+(state.legal.length===1?"":"s")+" available.":"No move available — passing turn.";
document.querySelectorAll(".token").forEach(el=>el.remove());
state.players.forEach(pl=>pl.tokens.forEach((progress,i)=>{const cell=cellForToken(pl.color,progress,i);if(!cell)return;const token=document.createElement("button");token.className="token "+pl.color+(pl===p&&state.legal.includes(i)?" selectable":"");token.textContent=i+1;token.setAttribute("aria-label",pl.name+" token "+(i+1));token.disabled=!(pl===p&&state.legal.includes(i));token.addEventListener("click",()=>moveToken(i));cell.appendChild(token);}));
}
function isCpuTurn(){return state.mode==="computer"&&state.current>0;}
function validMoves(pl,roll){return pl.tokens.map((v,i)=>({v,i})).filter(({v})=>v===-1?roll===6:(v<57&&v+roll<=57)).map(x=>x.i);}
function rollDice(){if(state.dice!==null||state.gameOver||isCpuTurn())return;const value=Math.floor(Math.random()*6)+1;state.dice=value;state.legal=validMoves(player(),value);tone(620,.12);if(value===6){state.sixes++;}else state.sixes=0;
if(state.sixes>=3){state.dice=null;state.legal=[];state.sixes=0;notify("Three sixes! Turn passed.");nextTurn();return;}
if(!state.legal.length){render();setTimeout(()=>{if(state.dice!==null){state.dice=null;nextTurn();}},850);}else{render();if(value===6)notify("Lucky six! Roll again after your move.");}
}
function moveToken(i){if(state.dice===null||!state.legal.includes(i)||state.gameOver)return;const pl=player(),old=pl.tokens[i],roll=state.dice;pl.tokens[i]=old===-1?0:old+roll;state.moves++;let captured=0;
if(pl.tokens[i]<51){const landed=absPos(pl.color,pl.tokens[i]);if(!SAFE.includes(landed)){state.players.filter(x=>x!==pl).forEach(op=>op.tokens.forEach((v,j)=>{if(v>=0&&v<51&&absPos(op.color,v)===landed){op.tokens[j]=-1;captured++;}}));}}
if(captured){state.captures+=captured;tone(220,.16);notify("Capture! "+captured+" token"+(captured>1?"s":"")+" sent home.");}else tone(520,.08);
if(pl.tokens[i]===57)notify(pl.name+" brought a token home!");
const won=pl.tokens.every(v=>v===57);state.dice=null;state.legal=[];if(won){state.gameOver=true;render();$("winnerTitle").textContent=pl.name+" wins!";$("winnerDescription").textContent="All four tokens made it home. Great game!";$("winnerDialog").showModal();tone(780,.25);return;}
render();if(roll===6||captured||pl.tokens[i]===57){notify(roll===6?"You rolled a six — play again!":"Bonus turn!");}else nextTurn();
}
function nextTurn(){state.dice=null;state.legal=[];state.current=(state.current+1)%state.players.length;if(state.current===0)state.round++;render();if(isCpuTurn())setTimeout(cpuMove,850);}
function cpuMove(){if(!isCpuTurn()||state.gameOver)return;const value=Math.floor(Math.random()*6)+1;state.dice=value;state.legal=validMoves(player(),value);render();setTimeout(()=>{if(!isCpuTurn()||state.gameOver)return;if(!state.legal.length){state.dice=null;nextTurn();return;}const pl=player();let choice=state.legal.find(i=>pl.tokens[i]>=0&&pl.tokens[i]<51&&state.players.some(op=>op!==pl&&op.tokens.some(v=>v>=0&&v<51&&absPos(op.color,v)===absPos(pl.color,pl.tokens[i]+value))));if(choice===undefined)choice=state.legal.find(i=>pl.tokens[i]===-1);if(choice===undefined)choice=state.legal.slice().sort((a,b)=>pl.tokens[b]-pl.tokens[a])[0];moveToken(choice);},550);}
function newGame(){const count=Number($("playersSelect").value),mode=$("opponentSelect").value;state=freshState(count,mode);$("winnerDialog").close();$("rulesDialog").close();render();notify("New game ready. Good luck!");}
function init(){makeBoard();state=freshState();render();$("rollButton").addEventListener("click",rollDice);$("newGameButton").addEventListener("click",newGame);$("restartButton").addEventListener("click",newGame);$("playAgainButton").addEventListener("click",newGame);$("rulesButton").addEventListener("click",()=>$("rulesDialog").showModal());$("closeRules").addEventListener("click",()=>$("rulesDialog").close());$("gotItButton").addEventListener("click",()=>$("rulesDialog").close());$("soundToggle").addEventListener("click",()=>{sound=!sound;$("soundToggle").style.color=sound?"#dce3f6":"#f05262";notify(sound?"Sound on":"Sound off");});}
document.addEventListener("DOMContentLoaded",init);
})();