const defaults={master:1,music:.7,sfx:.8,motion:true,network:true,skin:'laugh',stone:'classic',board:'default',musicMenu:'lobby_1',musicBattle:'battle_1',musicRandom:false,opponent:'mouse'};
const key='naiqi-web-profile-v1';
let saved={};
try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
if(typeof saved!=='object'||Array.isArray(saved))saved={};
export const profile={...defaults,...saved};
for(const name of ['master','music','sfx']){
  if(typeof profile[name]!=='number'||!Number.isFinite(profile[name]))profile[name]=defaults[name];
  else profile[name]=Math.max(0,Math.min(2,profile[name]));
}
for(const name of ['motion','network','musicRandom'])if(typeof profile[name]!=='boolean')profile[name]=defaults[name];
const validChoices={
  skin:['classic','laugh','jade','royal','mascot'],
  stone:['classic','jade','gold','star','crimson','frost','violet','obsidian',...Array.from({length:17},(_,i)=>'family_'+String(i).padStart(2,'0'))],
  board:['default','snow','lava','night','jungle','desert','void','frostcave','thunder','aurora'],
  musicMenu:['lobby_1','lobby_2'],musicBattle:['battle_1','battle_2'],opponent:['mouse','frog','egg']
};
for(const [name,values] of Object.entries(validChoices))if(!values.includes(profile[name]))profile[name]=defaults[name];
export function saveProfile(){try{localStorage.setItem(key,JSON.stringify(profile));}catch{}}
export function setVolume(key,value){
  if(!['master','music','sfx'].includes(key))return;
  profile[key]=Math.max(0,Math.min(2,Number(value)||0));saveProfile();
}
export function resetAudio(){for(const k of ['master','music','sfx'])profile[k]=defaults[k];saveProfile();}
