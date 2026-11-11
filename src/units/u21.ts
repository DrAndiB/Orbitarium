// Unit 21, built from its content file and the engine wiring in engines.ts.
import { UNIT21 } from '../content/unit21';
import { makeUnit } from './generic';
import { ENGINE_U21 } from './engines';

export const unit21 = makeUnit(UNIT21, ENGINE_U21);
