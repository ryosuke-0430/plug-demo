import {defineConfig} from 'vite';
import mc from '@motion-canvas/vite-plugin';
import ff from '@motion-canvas/ffmpeg';

// プラグインは CJS で配られているため、default の有無の両方に対応する
const motionCanvas = (mc as any).default ?? mc;
const ffmpeg = (ff as any).default ?? ff;

export default defineConfig({
  plugins: [motionCanvas(), ffmpeg()],
});
