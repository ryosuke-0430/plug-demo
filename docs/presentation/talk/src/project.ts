import {makeProject} from '@motion-canvas/core';
import problem from './scenes/01-problem?scene';
import rebuild from './scenes/02-rebuild?scene';
import reception from './scenes/03-reception?scene';
import demo from './scenes/04-demo?scene';
import flow from './scenes/05-flow?scene';
import teams from './scenes/06-teams?scene';
import ask from './scenes/07-ask?scene';

export default makeProject({
  scenes: [problem, rebuild, reception, demo, flow, teams, ask],
});
