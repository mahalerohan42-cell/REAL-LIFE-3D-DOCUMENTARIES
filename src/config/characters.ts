import type {CharacterId, CharacterProfile} from '../types';

/**
 * CHARACTER REGISTRY — Single Source of Truth!
 *
 * By defining every character's proportions, hair, outfit, and accessories
 * here ONCE, Dr. Maya, Aarav, and Capt. Elena keep the exact same visual
 * identity in every single scene of the documentary (and future episodes).
 *
 * Beginners: To restyle a character across the entire film, edit only this file!
 */
export const CHARACTER_REGISTRY: Record<CharacterId, CharacterProfile> = {
  maya: {
    id: 'maya',
    name: 'Dr. Maya Rao',
    role: 'Lead Atmospheric Scientist',
    heightScale: 1.0,
    buildScale: 0.96,
    skinColor: '#c98e6b',
    hairColor: '#1f1816',
    hairStyle: 'bun',
    eyeColor: '#231c18',
    jacketColor: '#c94f2d', // Signature expedition terracotta jacket
    jacketAccentColor: '#f2b880',
    shirtColor: '#e8e4dc',
    pantsColor: '#2c3540',
    bootsColor: '#3d2b22',
    hasGlasses: true,
    hasBackpack: true,
    backpackColor: '#36413e',
    hasBadge: true,
  },
  aarav: {
    id: 'aarav',
    name: 'Aarav Sen',
    role: 'Field Robotics Engineer',
    heightScale: 1.06,
    buildScale: 1.04,
    skinColor: '#b87d56',
    hairColor: '#181412',
    hairStyle: 'short',
    eyeColor: '#1d1613',
    jacketColor: '#2d6a7a', // Signature slate-teal field parka
    jacketAccentColor: '#e5a93c',
    shirtColor: '#212529',
    pantsColor: '#3e4246',
    bootsColor: '#2f241e',
    hasGlasses: false,
    hasBackpack: true,
    backpackColor: '#6b4c35',
    hasScarf: true,
    scarfColor: '#d99126',
  },
  elena: {
    id: 'elena',
    name: 'Capt. Elena Park',
    role: 'Telemetry Station Director',
    heightScale: 0.98,
    buildScale: 0.94,
    skinColor: '#e2bfa0',
    hairColor: '#241e22',
    hairStyle: 'ponytail',
    eyeColor: '#1e252e',
    jacketColor: '#e6c25b', // Signature high-visibility ochre coastal coat
    jacketAccentColor: '#1f364d',
    shirtColor: '#1f364d',
    pantsColor: '#262d36',
    bootsColor: '#1c1f24',
    hasGlasses: true,
    hasBackpack: false,
    hasScarf: false,
    hasBadge: true,
  },
};

export function getCharacter(id: CharacterId): CharacterProfile {
  return CHARACTER_REGISTRY[id];
}
