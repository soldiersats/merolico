import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.merolico.app",
  appName: "Merolico",
  webDir: "dist",
  bundledWebRuntime: false,
  android: {
    backgroundColor: "#f7f8f6",
    allowMixedContent: false,
  },
};

export default config;
