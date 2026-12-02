import {makeProject} from '@motion-canvas/core';
import problem from './scenes/01-problem?scene';
import rebuild from './scenes/02-rebuild?scene';
import stages from './scenes/03-stages?scene';
import toolbox from './scenes/04-toolbox?scene';
import maf from './scenes/05-maf?scene';
import parts from './scenes/06-parts?scene';
import standards from './scenes/07-standards?scene';
import agui from './scenes/08-agui?scene';
import tanstack from './scenes/09-tanstack?scene';
import demo from './scenes/10-demo?scene';
import flow from './scenes/11-flow?scene';
import apps from './scenes/12-apps?scene';
import discuss from './scenes/13-discuss?scene';

export default makeProject({
  scenes: [problem, rebuild, stages, toolbox, maf, parts, standards, agui, tanstack, demo, flow, apps, discuss],
});
