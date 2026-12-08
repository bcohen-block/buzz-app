import type { PluginModule } from "../../plugins/api";

export const inject = ["agents"];
export const apply: PluginModule["apply"] = ({ agents }) => {
  // The Memory tab is read-only unless a plugin like this one is on.
  agents.allowMemoryEditing();
};
