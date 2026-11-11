// Unit 24, built from its content file and the engine wiring in engines.ts.
import { UNIT24 } from '../content/unit24';
import { makeUnit } from './generic';
import { ENGINE_U24 } from './engines';

export const unit24 = makeUnit(UNIT24, ENGINE_U24);
