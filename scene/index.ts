import { authCodeSceneBeats, type SceneCtx } from "./authCode";
import type { Beat } from "./beat";
import { channelsBeats, endpointsBeats, grantsBeats, rolesBeats, type CoreCtx } from "./coreModel";
import { attackBeats, pkceBeats } from "./pkce";
import type { World } from "./world";

type Scene = { beats: Beat<any>[]; context: (world: World) => unknown };

export const SCENES: Record<string, Scene> = {
  authCode: { beats: authCodeSceneBeats, context: (world): SceneCtx => ({ world, cards: {} }) },
  roles: { beats: rolesBeats, context: (world): CoreCtx => ({ world }) },
  channels: { beats: channelsBeats, context: (world): CoreCtx => ({ world }) },
  endpoints: { beats: endpointsBeats, context: (world): CoreCtx => ({ world }) },
  grants: { beats: grantsBeats, context: (world): CoreCtx => ({ world }) },
  attack: { beats: attackBeats, context: (world): CoreCtx => ({ world }) },
  pkce: { beats: pkceBeats, context: (world): CoreCtx => ({ world }) },
};
