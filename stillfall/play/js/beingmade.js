// the bodies of the beings, each in its own file. Read by the worker (beingworker.js), and by beings.js where there are no workers
import { egelBody } from './egel.js';
import { sleeperBody } from './sleeper.js';
import { dozerBody } from './dozer.js';
export const MADE = { egel: egelBody, sleeper: sleeperBody, dozer: dozerBody };
