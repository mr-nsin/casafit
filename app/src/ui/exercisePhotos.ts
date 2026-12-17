// Photos for Home cards, keyed by exercise id or ready-made plan id. A card with no entry here
// keeps the tinted card and the animated figure, so adding a photo is one line plus the file.
// Files live in assets/photos (landscape 4:3, about 1200 px wide, under 200 KB).

import type { ImageSourcePropType } from 'react-native';

const squat = require('../../assets/photos/squat.jpg');
const bridge = require('../../assets/photos/bridge.jpg');
const pushup = require('../../assets/photos/pushup.jpg');
const jacks = require('../../assets/photos/jacks.jpg');
const yoga = require('../../assets/photos/yoga.jpg');
const dance = require('../../assets/photos/dance.jpg');
const desk = require('../../assets/photos/desk.jpg');
const stretch = require('../../assets/photos/stretch.jpg');
const superman = require('../../assets/photos/superman.jpg');
const birddog = require('../../assets/photos/birddog.jpg');
const cobra = require('../../assets/photos/cobra.jpg');
// Portrait, front-facing, for the full-screen onboarding. Generated 17 December 2026 with Figma AI (gpt-image-2.5-flare), prompts in docs/plans/photo-prompts.md.
const plank = require('../../assets/photos/p_plank.jpg');
const pushupMan = require('../../assets/photos/p_pushupman.jpg');
const squatFront = require('../../assets/photos/p_squatfront.jpg');
const lungeMan = require('../../assets/photos/p_lungeman.jpg');
const duo = require('../../assets/photos/p_duo.jpg');
const standWoman = require('../../assets/photos/p_standw.jpg');
const standMan = require('../../assets/photos/p_standm.jpg');

/**
 * All eight were generated for CasaFit on 15 December 2026 with Figma AI (gpt-image-2.5-flare), from the
 * prompts in docs/plans/photo-prompts.md. They are ours: AI-generated, never scraped.
 */
const PHOTOS: Readonly<Record<string, ImageSourcePropType>> = {
  // Full-screen portraits (onboarding)
  ob_welcome: standWoman,
  ob_welcome_plank: plank,
  ob_short: squatFront,
  ob_noequip: standMan,
  ob_noequip_pushup: pushupMan,
  ob_plan: lungeMan,
  ob_all: duo,
  // Ready-made plans
  full_body_starter: squat,
  core_glutes_15: bridge,
  cardio_burst: jacks,
  yoga_flow_15: yoga,
  dance_cardio_15: dance,
  gentle_morning: stretch,
  desk_reset: desk,
  legs_glutes_burn: squat,
  upper_body_no_gear: pushup,
  core_strong: bridge,
  knee_friendly_full_body: squat,
  back_friendly_core: bridge,
  full_body_challenge: jacks,
  gentle_yoga: yoga,
  yoga_strength: yoga,
  easy_bollywood: dance,
  // Moves a session may open with
  squat, chair_squat: squat, sumo_squat: squat, jump_squat: squat,
  glute_bridge: bridge, single_leg_bridge: bridge,
  pushup, knee_pushup: pushup, wall_pushup: pushup, diamond_pushup: pushup, pike_pushup: pushup,
  jumping_jacks: jacks, step_jacks: jacks,
  // Back and pull moves (generated 15 December 2026, same tool and look)
  superman, shoulder_blade_squeeze: superman,
  bird_dog: birddog, cat_cow: birddog,
  cobra_pose: cobra, childs_pose: stretch, seated_twist: stretch, downward_dog: yoga,
  plank: pushup, knee_plank: pushup, forearm_plank: pushup, side_plank: pushup,
};

export const photoFor = (id: string | null | undefined): ImageSourcePropType | undefined => (id ? PHOTOS[id] : undefined);
