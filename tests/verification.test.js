import test from 'node:test';
import assert from 'node:assert/strict';
import { isPrivateTest, verificationPayload, handleVerification } from '../src/verification.js';
import { LUMIVIBE_GUILD_ID } from '../src/channels.js';
const channel={name:'lumira-test',guild:{id:LUMIVIBE_GUILD_ID,roles:{everyone:{}}},permissionsFor:()=>({has:()=>false})};
test('verification restricted to private LumiVibe test channel',()=>{
 assert.equal(isPrivateTest(channel),true);
 assert.equal(isPrivateTest({...channel,permissionsFor:()=>({has:()=>true})}),false);
 assert.equal(isPrivateTest({...channel,name:'general'}),false);
});
test('dashboard never claims untested features passed',()=>{
 const p=verificationPayload({results:[{name:'Storage',status:'PASS'},{name:'Gateway',status:'FAIL'}]});
 assert.match(p.content,/✅ Storage/);
 assert.match(p.content,/❌ Gateway/);
 assert.match(p.content,/⏳ Real owner button/);
 assert.match(p.content,/not yet verified/);
 assert.deepEqual(p.allowedMentions,{parse:[]});
 assert.equal(p.components.length,2);
});
test('non-owner cannot record verification',async()=>{
 let reply;
 assert.equal(await handleVerification({customId:'lumira-verify:button',channel,guild:{ownerId:'owner'},user:{id:'other',bot:false},reply:async p=>{reply=p}}),true);
 assert.match(reply.content,/Only the server owner/);
});
