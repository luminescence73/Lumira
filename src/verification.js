import { ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, MessageFlags, PermissionFlagsBits } from 'discord.js';
import { LUMIVIBE_GUILD_ID } from './channels.js';
import { jsonStore } from './json-store.js';
const store = jsonStore('verification.json');
const version = process.env.RAILWAY_GIT_COMMIT_SHA || 'local';
let queue = Promise.resolve();
const serial = fn => { const next = queue.catch(()=>{}).then(fn); queue=next; return next; };
export function isPrivateTest(channel) {
 return channel?.guild?.id===LUMIVIBE_GUILD_ID && channel.name==='lumira-test' && channel.permissionsFor(channel.guild.roles.everyone)?.has(PermissionFlagsBits.ViewChannel)===false;
}
export function verificationPayload(state) {
 const checks=state.results || [];
 return {content:['## 🌙 Lumira production verification',...checks.map(r=>(r.status==='PASS'?'✅ ':r.status==='FAIL'?'❌ ':'⏳ ')+r.name),
 (state.button?'✅':'⏳')+' Real owner button interaction',
 (state.menu?'✅':'⏳')+' Real owner menu interaction',
 '⏳ Feature-specific slash commands, conversations, voice and persistence across restart: not yet verified.',
 'Use the button, then select the test option. These probes do not alter member data.',
 'Build: '+version.slice(0,12)].join('\n'),allowedMentions:{parse:[]},components:[
 new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('lumira-verify:button').setLabel('Test button').setStyle(ButtonStyle.Primary)),
 new ActionRowBuilder().addComponents(new StringSelectMenuBuilder().setCustomId('lumira-verify:menu').setPlaceholder('Test selection').addOptions({label:'Confirm test selection',value:'probe'}))
 ]};
}
function current(state){return state.version===version?state:{version};}
export function publishVerification(channel,results) {
 return serial(async()=>{
 if(!isPrivateTest(channel))return;
 const state=current(await store.load());state.results=results.filter(r=>r.name!=='Live member interactions');
 let message=state.messageId?await channel.messages.fetch(state.messageId).catch(()=>null):null;
 if(!message || message.author.id!==channel.client.user.id) message=await channel.send(verificationPayload(state));
 else await message.edit(verificationPayload(state));
 state.messageId=message.id;await store.save(state);
 });
}
export async function handleVerification(interaction) {
 if(!interaction.customId?.startsWith('lumira-verify:'))return false;
 if(!isPrivateTest(interaction.channel)||interaction.user.bot||interaction.user.id!==interaction.guild.ownerId){
 await interaction.reply({content:'Only the server owner can run private verification.',flags:MessageFlags.Ephemeral});return true;
 }
 await interaction.deferReply({flags:MessageFlags.Ephemeral});
 await serial(async()=>{
 const state=current(await store.load());
 if(interaction.message.id!==state.messageId){await interaction.editReply('This test board is outdated. Use the current board.');return;}
 if(interaction.isButton()&&interaction.customId==='lumira-verify:button')state.button=true;
 else if(interaction.isStringSelectMenu()&&interaction.customId==='lumira-verify:menu'&&state.button&&interaction.values[0]==='probe')state.menu=true;
 else {await interaction.editReply('Complete the button test first.');return;}
 await store.save(state);
 await interaction.message.edit(verificationPayload(state));
 await interaction.editReply('Live interaction verified.');
 });
 return true;
}
