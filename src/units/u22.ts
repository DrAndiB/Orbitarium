// Unit 22, built from its content file and the engine wiring in engines.ts.
import { UNIT22 } from '../content/unit22';
import { makeUnit } from './generic';
import { ENGINE_U22 } from './engines';

export const unit22 = makeUnit(UNIT22, ENGINE_U22);
