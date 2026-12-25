import React from "react";
import { Composition } from "remotion";
import { Scene } from "./Scene";
/** 23.4 s = exactly the user's voice-over */
export const Root: React.FC = () => <><Composition id="Vernal" component={Scene} durationInFrames={702} fps={30} width={720} height={1280} /><Composition id="VernalWide" component={Scene} durationInFrames={702} fps={30} width={1280} height={720} /></>;
