// Unit 23, built from its content file and the engine wiring in engines.ts.
import { UNIT23 } from '../content/unit23';
import { makeUnit } from './generic';
import { ENGINE_U23 } from './engines';

export const unit23 = makeUnit(UNIT23, ENGINE_U23);
