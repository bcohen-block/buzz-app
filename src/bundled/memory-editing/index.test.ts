import { expect, it, vi } from "vitest";
import type { Agents } from "../../features/agents/service";
import { apply } from "./index";

it("allows memory editing while it is on", () => {
  const agents = { allowMemoryEditing: vi.fn() } as unknown as Agents;
  apply({ agents } as never);
  expect(agents.allowMemoryEditing).toHaveBeenCalledOnce();
});
