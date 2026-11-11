// Unit 25, built from its content file and the engine wiring in engines.ts.
import { UNIT25 } from '../content/unit25';
import { makeUnit } from './generic';
import { ENGINE_U25 } from './engines';

export const unit25 = makeUnit(UNIT25, ENGINE_U25);
