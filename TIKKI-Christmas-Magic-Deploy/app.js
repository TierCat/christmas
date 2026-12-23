"use strict";
const $=id=>document.getElementById(id);
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const scenes=[$("letterScene"),$("globeScene"),$("greetingScene"),$("closedScene")];
let active=0,step=0,token=0,locked=false,charge=0,drag=false,gestureCounted=false,dragDistance=0,lastX=0,lastY=0,velocity=0,rotation=0,spinDirection=1,soundOn=true,audio=null,blessingRevealed=false,trackSource=null,trackGain=null,trackBufferPromise=null,musicGeneration=0;
const wait=ms=>new Promise(r=>setTimeout(r,reduced.matches?Math.min(ms,25):ms));
function progress(n){step=n;}
function show(index,n){active=index;scenes.forEach((s,i)=>{s.hidden=i!==index;s.classList.toggle("active",i===index);s.classList.remove("leaving")});document.body.classList.toggle("closed-mode",index===3);if(n!==undefined)progress(n);if(index===1)resizeSnow();const title=scenes[index].querySelector("h1");title.setAttribute("tabindex","-1");title.focus({preventScroll:true});window.scrollTo({top:0,behavior:"instant"});}

const BLESSERS=[{"id":"santa","name":"Santa Claus","thai":"ซานตาคลอส","en":["May your Christmas be full of happiness,","kindness, and delightful surprises."],"th":["ขอให้คริสต์มาสนี้เต็มไปด้วยความสุข","สุขภาพแข็งแรงและมีเรื่องดี ๆ","ให้ยิ้มได้ในทุกวัน"],"art":"<path d=\"M31 102Q29 74 48 68H72Q91 73 89 102Z\" fill=\"url(#red)\"/><path d=\"M36 96h48v10H36z\" fill=\"#8c3936\"/><ellipse cx=\"60\" cy=\"101\" rx=\"9\" ry=\"6\" fill=\"#c8a35f\"/><circle cx=\"60\" cy=\"55\" r=\"32\" fill=\"url(#cream)\"/><path d=\"M31 50Q31 23 53 16Q82 5 88 30L93 43Z\" fill=\"url(#red)\"/><circle cx=\"89\" cy=\"22\" r=\"10\" fill=\"url(#cream)\"/><rect x=\"27\" y=\"40\" width=\"65\" height=\"12\" rx=\"6\" fill=\"url(#cream)\" stroke=\"#e1d7c0\"/><ellipse cx=\"60\" cy=\"59\" rx=\"25\" ry=\"16\" fill=\"#f2c9ab\"/><path d=\"M33 61Q34 53 45 62L60 65 75 62Q86 53 87 61Q88 82 60 89Q32 82 33 61Z\" fill=\"url(#cream)\"/><circle cx=\"51\" cy=\"57\" r=\"2.4\" fill=\"#344b3e\"/><circle cx=\"69\" cy=\"57\" r=\"2.4\" fill=\"#344b3e\"/><ellipse cx=\"60\" cy=\"63\" rx=\"5\" ry=\"4\" fill=\"#d78d80\"/><circle cx=\"43\" cy=\"63\" r=\"4\" fill=\"#e39e93\" opacity=\".65\"/><circle cx=\"77\" cy=\"63\" r=\"4\" fill=\"#e39e93\" opacity=\".65\"/>"},{"id":"snowman","name":"Snowman","thai":"สโนว์แมน","en":["May beautiful moments gather around you","and every day bring a reason to smile."],"th":["ขอให้มีความสุขกับเรื่องเล็ก ๆ","มีความอบอุ่นอยู่รอบตัว","และมีรอยยิ้มในทุกวัน"],"art":"<path d=\"M38 78 17 61m9 7-2-12m57 22 21-17m-8 7 4-12\" fill=\"none\" stroke=\"#876047\" stroke-width=\"4\" stroke-linecap=\"round\"/><ellipse cx=\"61\" cy=\"82\" rx=\"30\" ry=\"26\" fill=\"url(#cream)\" stroke=\"#c6d6cf\"/><circle cx=\"59\" cy=\"45\" r=\"24\" fill=\"url(#cream)\" stroke=\"#c6d6cf\"/><path d=\"M38 65Q59 73 81 63L85 74Q64 83 35 74Z\" fill=\"url(#red)\"/><path d=\"M77 72 87 99 75 102 64 76\" fill=\"#9f4540\"/><path d=\"M39 30 42 12Q62 11 79 18L78 31Z\" fill=\"url(#green)\"/><rect x=\"32\" y=\"28\" width=\"55\" height=\"8\" rx=\"4\" fill=\"#305449\"/><path d=\"M45 23 78 26\" stroke=\"#c8a35f\" stroke-width=\"3\"/><circle cx=\"50\" cy=\"45\" r=\"2.6\" fill=\"#344b3e\"/><circle cx=\"68\" cy=\"45\" r=\"2.6\" fill=\"#344b3e\"/><path d=\"m59 49 15 4-14 4Z\" fill=\"#d79857\"/><path d=\"M53 59q6 5 12 0\" stroke=\"#647a70\" fill=\"none\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><circle cx=\"60\" cy=\"84\" r=\"2.9\" fill=\"#496459\"/><circle cx=\"60\" cy=\"95\" r=\"2.9\" fill=\"#496459\"/>"},{"id":"reindeer","name":"Little Reindeer","thai":"กวางเรนเดียร์","en":["May every path lead to something good,","with courage and joy along the way."],"th":["ขอให้ทุกเส้นทางพาไปเจอสิ่งดี ๆ","มีพลังใจในวันที่เหนื่อย","และมีความสุขในทุกก้าว"],"art":"<path d=\"M45 39 35 23 35 10M35 23l-13-7m16 14-12 3M76 39l10-17V9m0 13 13-7m-16 16 12 3\" stroke=\"#80583c\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" fill=\"none\"/><path d=\"M32 49Q14 45 18 30Q38 29 44 43M88 49q18-4 14-19Q82 29 76 43\" fill=\"#ad7956\" stroke=\"#916047\"/><path d=\"M33 43Q21 39 24 35L40 45M87 43q12-4 9-8L80 45\" fill=\"#e8ad9a\"/><ellipse cx=\"60\" cy=\"70\" rx=\"33\" ry=\"35\" fill=\"url(#brown)\"/><path d=\"M36 86Q60 70 84 86L84 98Q59 110 36 98Z\" fill=\"url(#cream)\"/><circle cx=\"48\" cy=\"63\" r=\"3.3\" fill=\"#344b3e\"/><circle cx=\"72\" cy=\"63\" r=\"3.3\" fill=\"#344b3e\"/><ellipse cx=\"60\" cy=\"77\" rx=\"10\" ry=\"7\" fill=\"url(#red)\"/><circle cx=\"57\" cy=\"74\" r=\"2.4\" fill=\"#ffd9c9\" opacity=\".63\"/><path d=\"M53 88q7 6 14 0\" fill=\"none\" stroke=\"#936044\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"37\" cy=\"73\" r=\"5\" fill=\"#e7a48a\" opacity=\".7\"/><circle cx=\"83\" cy=\"73\" r=\"5\" fill=\"#e7a48a\" opacity=\".7\"/><path d=\"M33 100Q60 109 87 100L88 108Q60 116 32 108Z\" fill=\"url(#green)\"/>"},{"id":"gingerbread","name":"Gingerbread","thai":"คุกกี้ขิง","en":["May life be sweet in little ways,","filled with laughter and lovely memories."],"th":["ขอให้ชีวิตมีความหวานในทุก ๆ วัน","เต็มไปด้วยเสียงหัวเราะ","และความทรงจำที่แสนอบอุ่น"],"art":"<path d=\"M60 13C44 13 35 23 35 36C35 45 40 49 42 51L23 54Q11 57 15 68Q18 76 28 73L43 68 39 91Q37 105 47 106Q54 106 59 90L61 90 68 102Q74 112 83 104Q88 100 84 88L78 68 94 74Q105 76 108 67Q111 57 98 54L79 51Q85 46 85 36C85 23 76 13 60 13Z\" fill=\"url(#brown)\" stroke=\"#9e683e\" stroke-width=\"1.5\"/><path d=\"M24 60q5-3 9 2t7 0M80 62q5-4 10 1t8-1M41 91q8-4 13 2M67 92q6-4 13 0\" fill=\"none\" stroke=\"#fff4de\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"51\" cy=\"35\" r=\"3.2\" fill=\"#fff5e5\"/><circle cx=\"69\" cy=\"35\" r=\"3.2\" fill=\"#fff5e5\"/><path d=\"M53 45q7 7 14 0\" stroke=\"#fff5e5\" fill=\"none\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"43\" cy=\"44\" r=\"4\" fill=\"#dc9a89\"/><circle cx=\"77\" cy=\"44\" r=\"4\" fill=\"#dc9a89\"/><path d=\"M50 55 60 60 70 55v12l-10-5-10 5Z\" fill=\"#9e4040\"/><circle cx=\"60\" cy=\"73\" r=\"4\" fill=\"#f2e0b3\"/><circle cx=\"60\" cy=\"84\" r=\"4\" fill=\"#537d61\"/>"},{"id":"bell","name":"Jingle Bell","thai":"จิงเกิลเบลล์","en":["May good news find its way to you,","and life ring with endless little joys."],"th":["ขอให้มีข่าวดีเข้ามาเสมอ","ทุกวันเต็มไปด้วยความเบิกบาน","และเสียงหัวเราะที่สดใส"],"art":"<circle cx=\"60\" cy=\"93\" r=\"10\" fill=\"url(#gold)\" stroke=\"#a87938\"/><path d=\"M52 28Q60 17 68 28Q84 32 88 50L93 75Q96 84 103 88Q104 93 98 95H22Q16 92 20 88Q27 82 29 75L33 50Q37 32 52 28Z\" fill=\"url(#gold)\" stroke=\"#a98043\" stroke-width=\"1.5\"/><ellipse cx=\"60\" cy=\"90\" rx=\"43\" ry=\"7\" fill=\"#b58a47\"/><ellipse cx=\"60\" cy=\"88\" rx=\"41\" ry=\"4\" fill=\"#e4c686\"/><path d=\"M42 47Q45 35 54 32\" fill=\"none\" stroke=\"#fff2c3\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M58 28C37 3 20 9 28 26Q37 37 55 33C36 43 37 52 29 55L42 55 47 48 58 34M62 28C83 3 100 9 92 26Q83 37 65 33C84 43 83 52 91 55L78 55 73 48 62 34\" fill=\"url(#red)\" stroke=\"#98433f\" stroke-width=\"1\"/><circle cx=\"60\" cy=\"30\" r=\"8\" fill=\"#a84d44\"/><circle cx=\"49\" cy=\"61\" r=\"2.8\" fill=\"#87613b\"/><circle cx=\"71\" cy=\"61\" r=\"2.8\" fill=\"#87613b\"/><path d=\"M53 69q7 5 14 0\" fill=\"none\" stroke=\"#87613b\" stroke-width=\"2\" stroke-linecap=\"round\"/><circle cx=\"42\" cy=\"68\" r=\"3.6\" fill=\"#d49b75\"/><circle cx=\"78\" cy=\"68\" r=\"3.6\" fill=\"#d49b75\"/>"},{"id":"star","name":"Christmas Star","thai":"ดาวคริสต์มาส","en":["May hope shine brightly in your heart,","and wonderful possibilities find you."],"th":["ขอให้มีความหวังในทุกวัน","พบเจอโอกาสที่งดงาม","และสิ่งที่ตั้งใจค่อย ๆ เป็นจริง"],"art":"<path d=\"M60 10Q64 10 67 18L78 42 105 46Q113 47 108 54L88 73 93 100Q95 109 87 105L60 91 33 105Q25 109 27 100L32 73 12 54Q7 47 15 46L42 42 53 18Q56 10 60 10Z\" fill=\"url(#gold)\" stroke=\"#b68c46\" stroke-width=\"1.5\"/><path d=\"M59 24 48 48 22 52M81 75l4 18\" fill=\"none\" stroke=\"#fff5cb\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"48\" cy=\"61\" r=\"3.3\" fill=\"#856039\"/><circle cx=\"72\" cy=\"61\" r=\"3.3\" fill=\"#856039\"/><path d=\"M53 72q7 7 14 0\" fill=\"none\" stroke=\"#856039\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><ellipse cx=\"40\" cy=\"70\" rx=\"5\" ry=\"3\" fill=\"#de9a7f\"/><ellipse cx=\"80\" cy=\"70\" rx=\"5\" ry=\"3\" fill=\"#de9a7f\"/>"},{"id":"penguin","name":"Winter Penguin","thai":"เพนกวินน้อย","en":["May you feel warm even on cold days,","surrounded by kindness and happy moments."],"th":["ขอให้ทุกวันมีความอบอุ่น","พบเจอความใจดีรอบตัว","และมีช่วงเวลาดี ๆ ให้จดจำ"],"art":"<ellipse cx=\"35\" cy=\"99\" rx=\"15\" ry=\"8\" fill=\"#d3aa64\"/><ellipse cx=\"85\" cy=\"99\" rx=\"15\" ry=\"8\" fill=\"#d3aa64\"/><path d=\"M35 58Q16 69 15 84Q24 90 40 74M85 58q19 11 20 26-9 6-25-10\" fill=\"url(#coal)\"/><ellipse cx=\"60\" cy=\"67\" rx=\"35\" ry=\"39\" fill=\"url(#coal)\"/><ellipse cx=\"60\" cy=\"76\" rx=\"26\" ry=\"30\" fill=\"url(#cream)\"/><circle cx=\"60\" cy=\"39\" r=\"29\" fill=\"url(#coal)\"/><path d=\"M37 42Q36 22 48 26Q55 26 60 34Q65 26 72 26Q84 22 83 42Q86 57 60 62Q34 57 37 42Z\" fill=\"url(#cream)\"/><circle cx=\"49\" cy=\"42\" r=\"2.8\" fill=\"#344b3e\"/><circle cx=\"71\" cy=\"42\" r=\"2.8\" fill=\"#344b3e\"/><path d=\"M54 49Q60 45 66 49L60 56Z\" fill=\"#d9a15a\"/><circle cx=\"41\" cy=\"50\" r=\"3.6\" fill=\"#e6ad9b\"/><circle cx=\"79\" cy=\"50\" r=\"3.6\" fill=\"#e6ad9b\"/><path d=\"M32 56Q60 65 88 56L88 69Q60 77 32 69Z\" fill=\"url(#red)\"/><path d=\"M72 67 88 91 78 98 63 70\" fill=\"#bd6559\"/>"},{"id":"tree","name":"Christmas Tree","thai":"ต้นคริสต์มาส","en":["May your dreams grow at their own pace,","and each season bring something beautiful."],"th":["ขอให้ความฝันค่อย ๆ เติบโต","มีความสุขในทุกช่วงเวลาของชีวิต","และค้นพบสิ่งสวยงามเสมอ"],"art":"<rect x=\"51\" y=\"86\" width=\"18\" height=\"21\" rx=\"4\" fill=\"#986542\"/><path d=\"M60 25Q51 47 20 80Q16 87 23 90Q40 96 60 90Q80 96 97 90Q104 87 100 80Q69 47 60 25Z\" fill=\"url(#green)\"/><path d=\"M60 20Q52 42 30 64Q26 70 31 73Q46 78 60 72Q74 78 89 73Q94 70 90 64Q68 42 60 20Z\" fill=\"#67947b\"/><path d=\"M60 17 65 28 77 29 68 37 71 49 60 42 49 49 52 37 43 29 55 28Z\" fill=\"url(#gold)\" stroke=\"#d1a34d\"/><path d=\"M36 67q24 11 48-3M25 86q35 12 70-2\" fill=\"none\" stroke=\"#ebd6a3\" stroke-width=\"2\" stroke-linecap=\"round\"/><g fill=\"#f8dc92\"><circle cx=\"42\" cy=\"69\" r=\"3\"/><circle cx=\"75\" cy=\"68\" r=\"3\"/><circle cx=\"35\" cy=\"88\" r=\"3\"/><circle cx=\"65\" cy=\"92\" r=\"3\"/><circle cx=\"87\" cy=\"87\" r=\"3\"/></g><circle cx=\"48\" cy=\"55\" r=\"3\" fill=\"#a74643\"/><circle cx=\"74\" cy=\"82\" r=\"4\" fill=\"#b86054\"/><circle cx=\"55\" cy=\"78\" r=\"2.8\" fill=\"#fff9dc\"/><circle cx=\"65\" cy=\"78\" r=\"2.8\" fill=\"#fff9dc\"/><path d=\"M56 84q4 4 8 0\" fill=\"none\" stroke=\"#fff8dc\" stroke-width=\"1.8\" stroke-linecap=\"round\"/>"},{"id":"gift","name":"Little Christmas Gift","thai":"กล่องของขวัญ","en":["May every day hold a little gift of joy,","and life surprise you in wonderful ways."],"th":["ขอให้ทุกวันมีเรื่องดี ๆ เป็นของขวัญ","มีความสุขในสิ่งที่ได้ทำ","และได้พบความประหลาดใจที่น่ารัก"],"art":"<rect x=\"22\" y=\"47\" width=\"76\" height=\"54\" rx=\"8\" fill=\"url(#red)\" stroke=\"#964840\"/><rect x=\"18\" y=\"37\" width=\"84\" height=\"18\" rx=\"5\" fill=\"#c06d60\" stroke=\"#9d4a43\"/><path d=\"M53 38h14v63H53z\" fill=\"url(#gold)\"/><path d=\"M60 36Q18 30 30 15Q44 2 60 36Q76 2 90 15Q102 30 60 36Z\" stroke=\"#c99f54\" stroke-width=\"7\" stroke-linejoin=\"round\" fill=\"none\"/><rect x=\"54\" y=\"30\" width=\"12\" height=\"15\" rx=\"4\" fill=\"url(#gold)\"/><path d=\"M27 59v33\" stroke=\"#e3a092\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><circle cx=\"40\" cy=\"72\" r=\"2.7\" fill=\"#fbebcf\"/><circle cx=\"80\" cy=\"72\" r=\"2.7\" fill=\"#fbebcf\"/><path d=\"M55 80q5 4 10 0\" stroke=\"#a56d39\" fill=\"none\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><circle cx=\"33\" cy=\"78\" r=\"3.5\" fill=\"#e5a191\"/><circle cx=\"87\" cy=\"78\" r=\"3.5\" fill=\"#e5a191\"/>"},{"id":"bear","name":"Polar Bear","thai":"หมีขั้วโลกน้อย","en":["May your days feel peaceful and safe,","with plenty of time for the things you love."],"th":["ขอให้มีวันที่สงบและสบายใจ","ได้พักเมื่อเหนื่อยและมีสุขภาพแข็งแรง","มีเวลาให้กับสิ่งที่รักเสมอ"],"art":"<circle cx=\"30\" cy=\"29\" r=\"15\" fill=\"url(#cream)\" stroke=\"#d8d0b7\"/><circle cx=\"90\" cy=\"29\" r=\"15\" fill=\"url(#cream)\" stroke=\"#d8d0b7\"/><circle cx=\"30\" cy=\"29\" r=\"7\" fill=\"#e9c6b1\"/><circle cx=\"90\" cy=\"29\" r=\"7\" fill=\"#e9c6b1\"/><ellipse cx=\"60\" cy=\"87\" rx=\"29\" ry=\"23\" fill=\"url(#cream)\" stroke=\"#d8d0b7\"/><ellipse cx=\"60\" cy=\"56\" rx=\"40\" ry=\"37\" fill=\"url(#cream)\" stroke=\"#d8d0b7\"/><circle cx=\"45\" cy=\"52\" r=\"3\" fill=\"#344b3e\"/><circle cx=\"75\" cy=\"52\" r=\"3\" fill=\"#344b3e\"/><ellipse cx=\"60\" cy=\"67\" rx=\"14\" ry=\"11\" fill=\"#e9e0c9\"/><path d=\"M54 62Q60 59 66 62L60 68Z\" fill=\"#42584c\"/><path d=\"M60 67v5m0 0q-4 4-8 0m8 0q4 4 8 0\" stroke=\"#42584c\" fill=\"none\" stroke-width=\"1.7\" stroke-linecap=\"round\"/><circle cx=\"35\" cy=\"62\" r=\"5\" fill=\"#e7b3a4\" opacity=\".7\"/><circle cx=\"85\" cy=\"62\" r=\"5\" fill=\"#e7b3a4\" opacity=\".7\"/><path d=\"M26 82Q60 91 94 82L93 94Q60 102 27 94Z\" fill=\"url(#green)\"/><path d=\"M74 94 89 112 78 116 63 95\" fill=\"#4c7b64\"/><path d=\"M45 88 47 97M56 89l2 9M67 89l2 9\" stroke=\"#d5b985\" stroke-width=\"2\" opacity=\".7\"/>"}];

let lastBlesser=-1;
try{const v=sessionStorage.getItem("tikki.christmas.lastBlesser");if(v!==null)lastBlesser=Number.parseInt(v,10);}catch{}
function pickBlesser(){
  const options=BLESSERS.filter((_,i)=>i!==lastBlesser);
  return options[Math.floor(Math.random()*options.length)];
}
function rememberBlesser(blesser){
  lastBlesser=BLESSERS.findIndex(c=>c.id===blesser.id);
  try{sessionStorage.setItem("tikki.christmas.lastBlesser",String(lastBlesser));}catch{}
}
function characterSvg(blesser,prefix){
  const defs=`<defs>
  <linearGradient id="${prefix}-cream" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffdf2"/><stop offset=".75" stop-color="#f3ecdb"/><stop offset="1" stop-color="#d8d5bd"/></linearGradient>
  <linearGradient id="${prefix}-red" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d88b76"/><stop offset=".55" stop-color="#ae4f48"/><stop offset="1" stop-color="#853b3b"/></linearGradient>
  <linearGradient id="${prefix}-gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0b8"/><stop offset=".52" stop-color="#d9b462"/><stop offset="1" stop-color="#aa7b3f"/></linearGradient>
  <linearGradient id="${prefix}-green" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#91b397"/><stop offset=".52" stop-color="#56866b"/><stop offset="1" stop-color="#2e5145"/></linearGradient>
  <linearGradient id="${prefix}-coal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#71877c"/><stop offset=".5" stop-color="#415a51"/><stop offset="1" stop-color="#253f38"/></linearGradient>
  <linearGradient id="${prefix}-brown" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d5a47a"/><stop offset=".55" stop-color="#bd885e"/><stop offset="1" stop-color="#946341"/></linearGradient>
  </defs>`;
  const art=blesser.art.replace(/url\(#(cream|red|gold|green|coal|brown)\)/g,(_,key)=>"url(#"+prefix+"-"+key+")");
  return `<svg class="character-svg" viewBox="0 0 120 120" width="120" height="120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}<ellipse cx="60" cy="109" rx="34" ry="5" fill="#826b43" opacity=".12"/><g class="character-art">${art}</g></svg>`;
}
function displayGlobeBlesser(blesser){
  $("blessing-character").innerHTML=characterSvg(blesser,"globe-"+blesser.id);
  const child=$("blessing-character").firstElementChild;
  if(child&&!reduced.matches)child.classList.add("character-pop");
}
function applyBlessing(blesser){
  $("blessingPortrait").innerHTML=characterSvg(blesser,"final-"+blesser.id);
  $("blessingPortrait").setAttribute("aria-label",blesser.name);
  $("blessingFrom").textContent="พรจาก"+blesser.thai;
  $("blessingName").textContent=blesser.name;
  $("wishEnglish").textContent=blesser.en.join("\n");
  $("wishThai").textContent=blesser.th.join("\n");
}
const globeVisual=document.querySelector(".globe-visual");
function setCharge(n){
  charge=n;
  $("powerMeter").setAttribute("aria-valuenow",String(n));
  $("meterFill").style.width=(n/3*100)+"%";
  const meter=$("powerMeter");
  meter.classList.toggle("charged",n>0);
  meter.classList.toggle("ready",n===3);
  meter.classList.remove("charging");
  if(n>0&&!reduced.matches){void meter.offsetWidth;meter.classList.add("charging");}
  globeVisual.style.setProperty("--charge",n);
  globeVisual.classList.toggle("full",n===3);
  $("powerMeter").parentElement.classList.toggle("full",n===3);
  $("globe").classList.toggle("charged",n>0);
  $("globe").classList.toggle("lit",n>0);
}
function setGlobe(){
  setCharge(0);
  drag=false;gestureCounted=false;dragDistance=0;velocity=0;rotation=0;spinDirection=1;
  globeVisual.classList.remove("rippling");
  $("globe").classList.remove("summoning","chosen");
  $("blessing-character").replaceChildren();
  $("globe").getAnimations().forEach(a=>a.cancel());
  $("globe").style.transform="";
  $("globeTitle").innerHTML='Let it <em>snow.</em>';
  $("globeText").innerHTML="เขย่าลูกแก้วให้พลังเต็ม<br>แล้วพบผู้ส่งคำอวยพรของคุณ";
  $("snowHint").textContent="ลากลูกแก้วไปมา หรือแตะปุ่ม";
  $("shakeLabel").textContent="เขย่าลูกแก้ว";
  $("shake").disabled=false;
  $("globe").setAttribute("aria-disabled","false");
  insideSparks=[];
}
let focusLetter=null;
function clearLetterMotion(){
  if(focusLetter){focusLetter.getAnimations().forEach(a=>a.cancel());focusLetter.remove();focusLetter=null;}
  $("letterScene").classList.remove("unsealing","focus-mode");
  $("envelope").classList.remove("opening");
}
function reset(){
  blessingRevealed=false;stopMusic();
  token++;locked=false;clearLetterMotion();
  document.body.classList.remove("flash-on","zooming");
  $("openLetter").disabled=false;$("envelope").disabled=false;
  setGlobe();$("shareStatus").textContent="";$("shareLink").hidden=true;show(0,0);
}
function focusOnPaper(){
  const source=$("envelope").querySelector(".letter-paper");
  const rect=source.getBoundingClientRect();
  if(!rect.width||!rect.height)return null;
  const copy=source.cloneNode(true);
  copy.classList.add("focus-letter");
  copy.setAttribute("aria-hidden","true");
  Object.assign(copy.style,{
    left:rect.left+"px",top:rect.top+"px",
    width:rect.width+"px",height:rect.height+"px",
    right:"auto",bottom:"auto"
  });
  document.body.appendChild(copy);
  focusLetter=copy;
  $("letterScene").classList.add("focus-mode");
  const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
  const targetWidth=Math.min(innerWidth*.78,innerHeight*1.03,510);
  const scale=Math.max(.9,targetWidth/rect.width);
  const dx=innerWidth/2-cx,dy=innerHeight*.49-cy;
  const target="translate3d("+dx+"px,"+dy+"px,0) scale("+scale+")";
  // The paper begins with its lower portion tucked behind the envelope.
  const crop=Math.max(0,Math.min(62,($("envelope").querySelector(".env-pocket").getBoundingClientRect().top+rect.height*.48-rect.top)/rect.height*100));
  if(reduced.matches){copy.style.transform=target;return {copy,dx,dy,scale};}
  copy.animate([
    {transform:"translate3d(0,0,0) scale(1)",clipPath:"inset(0 0 "+Math.min(42,Math.max(13,100-crop))+"% 0 round 3px)",opacity:1},
    {transform:target,clipPath:"inset(0 0 0% 0 round 3px)",opacity:1}
  ],{duration:680,easing:"cubic-bezier(.18,.78,.22,1)",fill:"forwards"});
  return {copy,dx,dy,scale};
}
async function openLetter(){
  if(locked||active!==0)return;
  void unlockAudio();
  locked=true;const current=++token;
  $("letterScene").classList.add("unsealing");
  $("openLetter").disabled=true;$("envelope").disabled=true;
  // Give the heading and instructions room to move first.
  await wait(260);if(current!==token)return;
  $("envelope").classList.add("opening");
  const seal=$("envelope").querySelector(".wax").getBoundingClientRect();
  burst(seal.left+seal.width/2,seal.top+seal.height/2,55);
  chime([523.25,659.25,783.99,1046.5]);
  await wait(1020);if(current!==token)return;
  // The lifted sheet becomes the focal point instead of cutting to a new screen.
  const focus=focusOnPaper();
  if(focus){
    burst(innerWidth*.5,innerHeight*.49,48);
    await wait(1150);if(current!==token)return;
    const {copy,dx,dy,scale}=focus;
    if(!reduced.matches){
      copy.animate([
        {transform:"translate3d("+dx+"px,"+dy+"px,0) scale("+scale+")",opacity:1,filter:"blur(0px)"},
        {transform:"translate3d("+dx+"px,"+dy+"px,0) scale("+scale*2.35+")",opacity:0,filter:"blur(9px)"}
      ],{duration:620,easing:"cubic-bezier(.45,0,.55,1)",fill:"forwards"});
    }
  }
  document.body.classList.add("flash-on");
  await wait(490);if(current!==token)return;
  if(focusLetter){focusLetter.remove();focusLetter=null;}
  setGlobe();show(1,1);clearLetterMotion();
  document.body.classList.remove("flash-on");
  const globeBox=$("globe").getBoundingClientRect();
  burst(globeBox.left+globeBox.width/2,globeBox.top+globeBox.height*.35,95);
  locked=false;
}
function shake(){
  if(active!==1||step!==1||locked||charge>=3)return;
  void unlockAudio();
  setCharge(charge+1);
  velocity=Math.max(velocity,30+charge*20);
  const r=$("globe").getBoundingClientRect();
  burst(r.left+r.width/2,r.top+r.height*.39,32+charge*25);
  snowBurst(60+charge*38);
  if(!reduced.matches){
    globeVisual.classList.remove("rippling");
    void globeVisual.offsetWidth;
    globeVisual.classList.add("rippling");
    if(!drag){
      $("globe").getAnimations().forEach(a=>a.cancel());
      $("globe").animate([{transform:"rotate(-7deg) translateX(-5px)"},{transform:"rotate(7deg) translateX(5px)"},{transform:"rotate(-4deg)"},{transform:"rotate(0)"}],{duration:440,easing:"ease-out"});
    }
  }
  if(charge===1){
    $("snowHint").textContent="เวทมนตร์กำลังตื่นขึ้น...";
    chime([523.25,659.25,783.99]);
  }else if(charge===2){
    $("snowHint").textContent="แสงแห่งเวทมนตร์กำลังส่องสว่าง...";
    chime([659.25,783.99,1046.5]);
  }else{
    $("snowHint").textContent="พลังเต็มแล้ว! กำลังสุ่มผู้ส่งพร";
    $("shakeLabel").textContent="พลังเต็มแล้ว";
    $("globe").setAttribute("aria-disabled","true");
    $("shake").disabled=true;
    chime([783.99,987.77,1174.66,1567.98]);
    reveal();
  }
}
async function reveal(){
  if(active!==1||charge!==3||locked)return;
  const current=++token;locked=true;drag=false;
  const blesser=pickBlesser();
  await wait(480);if(current!==token)return;
  $("globe").classList.add("summoning");
  $("globeTitle").innerHTML='Who will <em>it be?</em>';
  $("globeText").innerHTML="ใครจะเป็นผู้ส่งพรให้คุณ<br>ในวันคริสต์มาสนี้นะ?";
  $("shakeLabel").textContent="กำลังสุ่ม";
  $("snowHint").textContent="กำลังเปิดเผยผู้ส่งคำอวยพร...";
  const roulette=BLESSERS.filter(c=>c.id!==blesser.id).sort(()=>Math.random()-.5).slice(0,4);
  if(!reduced.matches)for(const preview of roulette){
    if(current!==token)return;
    displayGlobeBlesser(preview);
    chime([783.99]);await wait(205);
  }
  if(current!==token)return;
  displayGlobeBlesser(blesser);
  $("globe").classList.add("chosen");
  $("globeTitle").innerHTML='A little <em>surprise.</em>';
  $("globeText").textContent="คุณได้รับพรจาก"+blesser.thai;
  $("shakeLabel").textContent="ได้รับพรแล้ว";
  $("snowHint").textContent=blesser.name;
  applyBlessing(blesser);
  velocity=48;
  let r=$("globe").getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.36,135);snowBurst(110);
  chime([523.25,659.25,783.99,1046.5,1318.5]);
  await wait(1300);if(current!==token)return;
  document.body.classList.add("zooming");velocity=105;
  r=$("globe").getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.36,110);
  await wait(500);if(current!==token)return;
  document.body.classList.add("flash-on");
  await wait(370);if(current!==token)return;
  rememberBlesser(blesser);
  show(2,2);
  document.body.classList.remove("zooming","flash-on");
  blessingRevealed=true;
  startMusic();
  burst(window.innerWidth/2,window.innerHeight*.36,120);
  locked=false;
}
function closeCard(){if(active===3)return;blessingRevealed=false;stopMusic();token++;locked=false;clearLetterMotion();document.body.classList.remove("zooming","flash-on");drag=false;show(3);if(audio)audio.suspend().catch(()=>{});}
// The final exit button attempts a real tab closure. Browsers may prohibit
// closing manually opened tabs; use the previous page or the brand home instead.
function exitPage(){
  if(active!==3)return;
  stopMusic();
  if(audio)audio.suspend().catch(()=>{});
  try{window.close();}catch{}
  setTimeout(()=>{
    if(window.closed)return;
    const home="https://tikki-card.pages.dev/";
    const referrer=document.referrer;
    if(history.length>1&&referrer&&referrer!==location.href){
      let fallback=setTimeout(()=>{if(!window.closed)location.replace(home);},600);
      window.addEventListener("pagehide",()=>clearTimeout(fallback),{once:true});
      history.back();
    }else{location.replace(home);}
  },180);
}
$("exitPage").addEventListener("click",exitPage);
$("envelope").addEventListener("click",openLetter);$("openLetter").addEventListener("click",openLetter);
$("shake").addEventListener("click",shake);
["close","done","exitFooter"].forEach(id=>$(id).addEventListener("click",closeCard));["replay","reopen"].forEach(id=>$(id).addEventListener("click",reset));
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeCard()});
$("globe").addEventListener("keydown",e=>{
  if(e.key==="Enter"||e.key===" "){e.preventDefault();if(!e.repeat)shake();}
});
$("globe").addEventListener("pointerdown",e=>{
  if(active!==1||locked||!e.isPrimary)return;
  drag=true;gestureCounted=false;dragDistance=0;lastX=e.clientX;lastY=e.clientY;
  $("globe").getAnimations().forEach(a=>a.cancel());
  $("globe").setPointerCapture(e.pointerId);
});
$("globe").addEventListener("pointermove",e=>{
  if(!drag||locked||!e.isPrimary)return;
  const dx=e.clientX-lastX,dy=e.clientY-lastY;
  lastX=e.clientX;lastY=e.clientY;
  dragDistance+=Math.hypot(dx,dy);
  if(Math.abs(dx)>8)spinDirection=dx>0?1:-1;
  velocity=Math.min(100,velocity+Math.hypot(dx,dy)*.32);
  rotation=Math.max(-10,Math.min(10,rotation+dx*.13));
  if(!reduced.matches)$("globe").style.transform="rotate("+rotation+"deg)";
  if(!gestureCounted&&dragDistance>=36){gestureCounted=true;shake();}
});
function stopDrag(e){
  const shouldCount=drag&&!gestureCounted&&e.type==="pointerup";
  drag=false;rotation=0;$("globe").style.transform="rotate(0deg)";
  if(shouldCount)shake();
}
["pointerup","pointercancel","lostpointercapture"].forEach(ev=>$("globe").addEventListener(ev,stopDrag));
$("share").addEventListener("click",async()=>{const status=$("shareStatus");if(location.protocol==="file:"||["localhost","127.0.0.1"].includes(location.hostname)){status.textContent="นี่คือเวอร์ชันพรีวิว — สามารถแชร์ลิงก์ได้เมื่อเผยแพร่เว็บแล้ว";return;}const url=location.origin+location.pathname;try{if(navigator.share){await navigator.share({title:"A Little Christmas Magic",text:"ความสุขเล็ก ๆ สำหรับทุกคน Merry Christmas!",url});status.textContent="ขอบคุณที่ส่งต่อความสุข";return;}await navigator.clipboard.writeText(url);status.textContent="คัดลอกลิงก์แล้ว ส่งต่อได้เลย";}catch(e){if(e?.name==="AbortError")return;$("shareLink").hidden=false;$("shareLink").value=url;$("shareLink").focus();$("shareLink").select();status.textContent="เลือกคัดลอกลิงก์ด้านล่างเพื่อส่งต่อ";}});
function notes(freq,time,duration,vol=.037){if(!soundOn||!audio||audio.state!=="running")return;const gain=audio.createGain(),o=audio.createOscillator();o.type="sine";o.frequency.value=freq;gain.gain.setValueAtTime(.001,time);gain.gain.exponentialRampToValueAtTime(vol,time+.027);gain.gain.exponentialRampToValueAtTime(.0001,time+duration);o.connect(gain).connect(audio.destination);o.start(time);o.stop(time+duration+.02);}
function chime(freqs){if(!soundOn||!audio)return;freqs.forEach((f,i)=>notes(f,audio.currentTime+i*.115,.45,.025));}
function updateSoundButton(){
  const btn=$("sound");
  btn.setAttribute("aria-pressed",String(soundOn));
  btn.setAttribute("aria-label",soundOn?"ปิดเสียง":"เปิดเสียง");
  btn.title=soundOn?"ปิดเสียง":"เปิดเสียง";
  $("sound-icon").innerHTML='<path d="M11 5 6 9H3v6h3l5 4V5Z"/>'+(soundOn?'<path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>':'<path d="m16 9 5 6m0-6-5 6"/>');
}
async function unlockAudio(){
  if(!soundOn)return false;
  try{
    audio=audio||new(window.AudioContext||window.webkitAudioContext)();
    if(audio.state!=="running")await audio.resume();
    if(REVEAL_TRACK_URL)void loadRevealTrack();
    return audio.state==="running";
  }catch{
    return false; // Remain playable on devices that block or lack audio.
  }
}
// Invisible audio-only soundtrack. Set to an authorized MP3 data URL or
// a hosted audio file, preferably trimmed so the chorus starts at its beginning.
// No music links, embedded videos or play buttons are presented to recipients.
const REVEAL_TRACK_URL="./christmas-came-early.mp3";
const REVEAL_TRACK_START=0;
function loadRevealTrack(){
  if(!REVEAL_TRACK_URL||!audio)return Promise.resolve(null);
  if(!trackBufferPromise){
    trackBufferPromise=(async()=>{
      const response=await fetch(REVEAL_TRACK_URL);
      if(!response.ok)throw new Error("Audio unavailable");
      return audio.decodeAudioData(await response.arrayBuffer());
    })().catch(()=>{trackBufferPromise=null;return null;});
  }
  return trackBufferPromise;
}
function stopMusic(){
  document.body.dataset.musicState="stopped";
  musicGeneration++;
  if(trackSource){
    try{trackSource.stop()}catch{}
    try{trackSource.disconnect()}catch{}
    trackSource=null;
  }
  if(trackGain){try{trackGain.disconnect()}catch{}trackGain=null;}
}
async function startMusic(){
  if(!blessingRevealed||active!==2||!soundOn||!audio||!REVEAL_TRACK_URL||trackSource)return;
  const generation=++musicGeneration;
  document.body.dataset.musicState="loading";
  const buffer=await loadRevealTrack();
  if(generation!==musicGeneration||!blessingRevealed||active!==2||!soundOn)return;
  if(!buffer){document.body.dataset.musicState="unavailable";return;}
  if(audio.state!=="running"){
    try{await audio.resume();}catch{}
    if(generation!==musicGeneration||!blessingRevealed||active!==2||!soundOn)return;
    if(audio.state!=="running"){document.body.dataset.musicState="blocked";return;}
  }
  const source=audio.createBufferSource();
  const gain=audio.createGain();
  source.buffer=buffer;
  gain.gain.setValueAtTime(.68,audio.currentTime);
  source.connect(gain).connect(audio.destination);
  trackSource=source;trackGain=gain;
  source.onended=()=>{if(trackSource===source){source.disconnect();gain.disconnect();trackSource=null;trackGain=null;document.body.dataset.musicState="ended";}};
  source.start(0,Math.max(0,Math.min(REVEAL_TRACK_START,buffer.duration-.01)));
  document.body.dataset.musicState="playing";
}
async function toggleSound(){
  soundOn=!soundOn;
  updateSoundButton();
  if(soundOn){
    await unlockAudio();
    if(blessingRevealed)void startMusic();
  }else{
    stopMusic();
    if(audio)audio.suspend().catch(()=>{});
  }
}
$("sound").addEventListener("click",toggleSound);
const amb=$("ambient"),ac=amb.getContext("2d"),snow=$("snow"),sc=snow.getContext("2d");let aw=0,ah=0,sw=0,sh=0,dpr=1,particles=[],sparks=[],flakes=[],insideSparks=[];
function resizeAmbient(){dpr=Math.min(2,devicePixelRatio||1);aw=innerWidth;ah=innerHeight;amb.width=aw*dpr;amb.height=ah*dpr;ac.setTransform(dpr,0,0,dpr,0,0);particles=Array.from({length:Math.min(60,Math.floor(aw*ah/13000)+15)},()=>({x:Math.random()*aw,y:Math.random()*ah,r:.6+Math.random()*1.5,v:.1+Math.random()*.3,p:Math.random()*Math.PI*2,a:.18+Math.random()*.55}));}
function resizeSnow(){
  const box=snow.getBoundingClientRect();if(!box.width)return;
  sw=box.width;sh=box.height;snow.width=sw*dpr;snow.height=sh*dpr;
  sc.setTransform(dpr,0,0,dpr,0,0);
  flakes=Array.from({length:210},()=>{
    const angle=Math.random()*Math.PI*2,radius=Math.sqrt(Math.random())*164;
    return {x:200+Math.cos(angle)*radius,y:179+Math.sin(angle)*radius,r:.65+Math.random()*2.5,s:.22+Math.random()*.8,p:Math.random()*6.28,gold:Math.random()<.32};
  });
}
function snowBurst(n){
  if(reduced.matches)return;
  for(let i=0;i<n;i++){
    const angle=Math.random()*Math.PI*2,radius=Math.sqrt(Math.random())*158;
    insideSparks.push({x:200+Math.cos(angle)*radius,y:179+Math.sin(angle)*radius,r:1.2+Math.random()*3.9,alpha:.95,dec:.003+Math.random()*.006,p:Math.random()*6.28,gold:Math.random()>.28});
  }
  if(insideSparks.length>320)insideSparks=insideSparks.slice(-320);
}
function burst(x,y,n){if(reduced.matches)return;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,s=1+Math.random()*5;sparks.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,r:.6+Math.random()*2.8,a:1,dec:.009+Math.random()*.018,gold:Math.random()>.32});}if(sparks.length>400)sparks=sparks.slice(-400);}
function star(ctx,x,y,r){ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+r*.18,y-r*.18,x+r,y);ctx.quadraticCurveTo(x+r*.18,y+r*.18,x,y+r);ctx.quadraticCurveTo(x-r*.18,y+r*.18,x-r,y);ctx.quadraticCurveTo(x-r*.18,y-r*.18,x,y-r);ctx.fill();}
let last=0;
function frame(time){requestAnimationFrame(frame);const dt=Math.min(2,(time-last)/16.67||1);last=time;if(document.hidden)return;
ac.clearRect(0,0,aw,ah);for(const p of particles){if(!reduced.matches){p.y+=p.v*dt;p.x+=Math.sin(time*.001+p.p)*.18*dt;if(p.y>ah+10){p.y=-10;p.x=Math.random()*aw;}}ac.globalAlpha=p.a*(.65+.35*Math.sin(time*.0015+p.p));ac.fillStyle="#b99858";if(p.r>1.6)star(ac,p.x,p.y,p.r*2);else{ac.beginPath();ac.arc(p.x,p.y,p.r,0,Math.PI*2);ac.fill();}}
for(const s of sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=.019*dt;s.a-=s.dec*dt;ac.globalAlpha=Math.max(0,s.a);ac.fillStyle=s.gold?"#c69b4f":"#fffdf4";star(ac,s.x,s.y,s.r*2);}sparks=sparks.filter(s=>s.a>0);ac.globalAlpha=1;
if(active===1&&sw){
  sc.clearRect(0,0,sw,sh);
  sc.save();sc.scale(sw/400,sh/445);sc.beginPath();sc.arc(200,179,166,0,Math.PI*2);sc.clip();
  const intensity=Math.min(1,velocity/80);
  const energy=charge/3;
  const glow=sc.createRadialGradient(200,179,5,200,179,166);
  glow.addColorStop(0,"rgba(255,225,145,"+(.05+energy*.10+intensity*.14)+")");glow.addColorStop(1,"rgba(255,250,215,0)");
  sc.fillStyle=glow;sc.fillRect(32,10,336,338);
  function whirl(f,speed,gravity){
    if(reduced.matches)return;
    const x=f.x-200,y=f.y-179;
    const theta=(.003+intensity*.071)*spinDirection*speed*dt;
    f.x=200+x*Math.cos(theta)-y*Math.sin(theta)+Math.sin(time*.0018+f.p)*(.18+intensity*1.3)*dt;
    f.y=179+x*Math.sin(theta)+y*Math.cos(theta)+gravity*(1-intensity*.62)*dt;
    const radius=Math.hypot(f.x-200,f.y-179);
    if(radius>171){
      const ang=Math.atan2(f.y-179,f.x-200)+Math.PI;
      f.x=200+Math.cos(ang)*158;f.y=179+Math.sin(ang)*158;
    }
  }
  for(const f of flakes){
    const ox=f.x,oy=f.y;
    whirl(f,.75+f.r*.14,f.s);
    const sparkle=.65+.35*Math.sin(f.p+time*.004);
    if(!reduced.matches&&intensity>.25&&f.r>1.6&&Math.hypot(f.x-ox,f.y-oy)<45){
      sc.beginPath();sc.moveTo(ox,oy);sc.lineTo(f.x,f.y);sc.lineWidth=Math.max(.7,f.r*.65);
      sc.globalAlpha=.26*intensity;sc.strokeStyle=f.gold?"#ffde83":"#fffdf6";sc.stroke();
    }
    sc.globalAlpha=.55+sparkle*.42;
    if(f.gold&&charge>0&&sparkle>.58){
      sc.fillStyle=energy>.6?"#fff1af":"#ffdfa0";star(sc,f.x,f.y,f.r*(1.1+energy));
    }else{
      sc.fillStyle="#fffdf4";sc.beginPath();sc.arc(f.x,f.y,f.r*(1+intensity*.33),0,Math.PI*2);sc.fill();
    }
  }
  for(const f of insideSparks){
    const ox=f.x,oy=f.y;
    whirl(f,.9+f.r*.16,.22);
    f.alpha-=f.dec*dt;
    const alpha=Math.max(0,f.alpha);
    if(alpha<=0)continue;
    const sparkle=.6+.4*Math.sin(f.p+time*.008);
    if(Math.hypot(f.x-ox,f.y-oy)<45&&!reduced.matches){
      sc.globalAlpha=alpha*.55;sc.strokeStyle=f.gold?"#ffe08b":"#fffef7";sc.lineWidth=f.r*.65;
      sc.beginPath();sc.moveTo(ox,oy);sc.lineTo(f.x,f.y);sc.stroke();
    }
    sc.globalAlpha=alpha*(.75+sparkle*.25);
    sc.fillStyle=f.gold?"#ffe4a1":"#ffffff";
    if(f.r>2.5&&sparkle>.62){sc.shadowColor=f.gold?"#ffdc74":"#fffdf3";sc.shadowBlur=4;star(sc,f.x,f.y,f.r*1.65);sc.shadowBlur=0;}
    else{sc.beginPath();sc.arc(f.x,f.y,f.r*(.7+sparkle*.35),0,Math.PI*2);sc.fill();}
  }
  insideSparks=insideSparks.filter(f=>f.alpha>0);
  sc.restore();
  velocity*=Math.pow(.992,dt);
}

}
resizeAmbient();window.addEventListener("resize",()=>{resizeAmbient();if(active===1)resizeSnow()});requestAnimationFrame(frame);

