import { Config } from "@remotion/cli/config";

// rules.md QA: H.264 + yuv420p (bt709 keeps limited range so ffprobe reports yuv420p, not yuvj420p).
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709");
