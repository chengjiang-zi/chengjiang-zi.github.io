const defaults={master:1,music:.7,sfx:.8,motion:true,network:true,skin:'laugh',stone:'classic',board:'default',musicMenu:'lobby_1',musicBattle:'battle_1',musicRandom:false};
const key='naiqi-web-profile-v1';
let saved={};
try{saved=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
export const profile={...defaults,...saved};
export function saveProfile(){try{localStorage.setItem(key,JSON.stringify(profile));}catch{}}
export function setVolume(key,value){
  if(!['master','music','sfx'].includes(key))return;
  profile[key]=Math.max(0,Math.min(1,Number(value)||0));saveProfile();
}
export function resetAudio(){for(const k of ['master','music','sfx'])profile[k]=defaults[k];saveProfile();}
