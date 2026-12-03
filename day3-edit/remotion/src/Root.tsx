import React from 'react';
import {Composition} from 'remotion';
import './fonts';
import {Day3, DURATION, FPS} from './Day3';
import {TestCard} from './TestCard';

export const Root: React.FC = () => (<>
  <Composition id="Day3" component={Day3} durationInFrames={Math.round(DURATION * FPS)} fps={FPS} width={1080} height={1920} />
  <Composition id="TestCard" component={TestCard} durationInFrames={60} fps={30} width={1080} height={1920} />
</>);
