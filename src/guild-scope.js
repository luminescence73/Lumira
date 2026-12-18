export const LUMIVIBE_GUILD_ID = '1472157525490139174';

// Reject DMs, unknown/partial guild identity and conflicting metadata.
export function inLumiVibe(resource) {
  const ids = [resource?.guildId, resource?.guild?.id, resource?.channel?.guildId, resource?.channel?.guild?.id]
    .filter(id => typeof id === 'string' && id.length > 0);
  return ids.length > 0 && ids.every(id => id === LUMIVIBE_GUILD_ID);
}
