// Conservative safety override for real-world distress; no AI call for detected serious topics.
export function seriousTopic(text){
 const s=String(text||'').toLowerCase().replace(/[’]/g,"'");
 if(/\b(?:car|truck|motorcycle|vehicle|road|traffic|auto)\s+(?:accident|crash|wreck)|\b(?:got into|was in|had|involved in)\s+(?:an?\s+)?(?:bad\s+|serious\s+)?(?:accident|crash|wreck)\b|\b(?:hit by a car|car (?:flipped|rolled over)|crashed (?:my|his|her|their|the) car|car got totaled|car was totaled)\b/.test(s))return 'accident';
 if(/\b(?:suicid\w*|self[- ]harm|kill myself|end my life|want to die|hurt myself)\b/.test(s))return 'crisis';
 if(/\b(?:passed away|died|funeral|bereavement|grieving|miscarriage|lost (?:my|his|her|their) (?:mom|dad|mother|father|friend|child|sister|brother))\b/.test(s))return 'loss';
 if(/\b(?:hospital|ambulance|emergency room|serious injury|broken bone|concussion|heart attack|stroke|bleeding heavily|can't breathe|cannot breathe|unconscious|overdose|panic attack|abuse|assault|trauma|depress(?:ed|ion)|terrified|mental breakdown|domestic violence)\b/.test(s))return 'distress';
 return null;
}
export function compassionateReply(kind,current=true){
 if(!current)return 'I’m here with you. How are things going now? 💙';
 if(kind==='accident')return 'I’m so sorry to hear that. Is everyone safe? If anyone is injured or in immediate danger, please get emergency help. 💙';
 if(kind==='crisis')return 'I’m really concerned about your safety. If you or someone else might be in immediate danger, please contact emergency services or a trusted person nearby. You deserve support. 💙';
 if(kind==='loss')return 'I’m so sorry. That sounds really painful. I’m here if you want to talk. 💙';
 return 'I’m sorry you’re dealing with that. Are you safe right now? I’m here if you want to talk. 💙';
}
