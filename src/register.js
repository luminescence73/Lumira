import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { LUMIVIBE_GUILD_ID } from './guild-scope.js';
import { commandDefinitions } from './command-schema.js';

const { DISCORD_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !DISCORD_CLIENT_ID) throw Error('Set DISCORD_TOKEN and DISCORD_CLIENT_ID');
const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);
if (DISCORD_GUILD_ID && DISCORD_GUILD_ID !== LUMIVIBE_GUILD_ID) throw Error('Only LumiVibe is permitted');
const route = Routes.applicationGuildCommands(DISCORD_CLIENT_ID, LUMIVIBE_GUILD_ID);
await rest.put(route, { body: commandDefinitions() });
console.log('Registered Lumira commands');
