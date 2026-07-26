import { imagegenConfig } from "../config";
import { ClaudeCliGenerator } from "../generator";
import { SvgHarness } from "../harness";
import type { Provider } from "../types";
import { AntigravityProvider } from "./antigravity";
import type { ImageProvider } from "./base";
import { ClaudeProvider } from "./claude";

let claudeSingleton: ClaudeProvider | null = null;
let antigravitySingleton: AntigravityProvider | null = null;

export function getProvider(name: Provider): ImageProvider {
  if (name === "antigravity") {
    antigravitySingleton ??= new AntigravityProvider();
    return antigravitySingleton;
  }
  claudeSingleton ??= new ClaudeProvider(
    new SvgHarness(
      new ClaudeCliGenerator(
        imagegenConfig.claudeBin,
        imagegenConfig.claudeModel,
        imagegenConfig.claudeExtraArgs,
        imagegenConfig.claudeTimeoutMs,
      ),
      imagegenConfig.maxAttempts,
    ),
  );
  return claudeSingleton;
}
