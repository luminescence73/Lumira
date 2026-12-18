import assert from 'node:assert/strict';
import test from 'node:test';
import { LUMIVIBE_GUILD_ID, inLumiVibe } from '../src/guild-scope.js';

test('reject foreign guilds, DMs, missing identity, and contradictory channel identity', () => {
  assert.equal(inLumiVibe({ guildId: LUMIVIBE_GUILD_ID }), true);
  assert.equal(inLumiVibe({ channel: { guild: { id: LUMIVIBE_GUILD_ID } } }), true);
  assert.equal(inLumiVibe({ guildId: 'ashen' }), false);
  assert.equal(inLumiVibe({}), false);
  assert.equal(inLumiVibe({ guildId: null }), false);
  assert.equal(inLumiVibe({ guildId: LUMIVIBE_GUILD_ID, channel: { guildId: 'ashen' } }), false);
});

test('foreign message and reaction events cannot reach features or fetch partial messages', async () => {
  const { createClient, installBot } = await import('../src/bot.js');
  const { Events } = await import('discord.js');
  const client = createClient();
  try {
    installBot(client, { scheduleInterval: () => {}, scheduleTimeout: () => {} });
    let accessed = false;
    const forbidden = () => { accessed = true; throw Error('unexpected foreign processing'); };
    const message = { guildId: 'ashen', partial: true, fetch: forbidden, inGuild: forbidden };
    const reaction = { message, partial: true, fetch: forbidden };
    for (const listener of client.listeners(Events.MessageCreate)) await listener(message);
    for (const listener of client.listeners(Events.MessageReactionAdd)) await listener(reaction, { bot: false });
    for (const listener of client.listeners(Events.InteractionCreate)) await listener({ guildId: 'ashen', isChatInputCommand: forbidden });
    assert.equal(accessed, false);
  } finally { client.destroy(); }
});
