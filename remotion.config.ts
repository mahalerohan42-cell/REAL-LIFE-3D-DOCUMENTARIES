import {Config} from '@remotion/cli/config';

/**
 * Remotion render settings for REAL-LIFE-3D-DOCUMENTARIES.
 *
 * Output defaults:
 * - Format: MP4
 * - Codec: H.264
 * - Pixel format: yuv420p (best compatibility on Android phones & YouTube)
 * - Software WebGL (swangle) so Three.js 3D scenes render reliably in cloud VMs without a GPU.
 */
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(90);
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setChromiumOpenGlRenderer('swangle');
Config.setConcurrency(2);
Config.setTimeoutInMilliseconds(120000);
