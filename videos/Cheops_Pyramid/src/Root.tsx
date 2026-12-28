import React from "react";
import { Composition } from "remotion";
import { Scene } from "./Scene";
/** 24 s, silent: timed to the approved narration text (SCRIPT.md), the user records the voice */
export const Root: React.FC = () => <Composition id="Cheops" component={Scene} durationInFrames={720} fps={30} width={720} height={1280} />;
