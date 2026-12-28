import React from "react";
import { Composition } from "remotion";
import { Scene } from "./Scene";
/** 48.1 s = the length of the voice (audio/voice.mp3), laid on by scripts/final.mjs + ffmpeg */
export const Root: React.FC = () => <Composition id="Cheops" component={Scene} durationInFrames={1443} fps={30} width={720} height={1280} />;
