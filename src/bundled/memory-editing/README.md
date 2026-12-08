# Memory editing

Edit your agents' memory yourself, right in the Agents page.

## Getting started

Memory editing comes with Buzz and is off by default because it's experimental. Turn it on in **Settings → Plugins → Manage plugins**.

1. Open **Agents**, choose an agent that runs on this device, and open its **Memory** tab.
2. Use **Edit** on an entry to change it, **New memory** to add one, or **Delete** to remove one. `core` can be edited but not deleted.
3. Your change is saved as the agent, as if it wrote it, and its next session starts with it. If the agent changed the entry after you opened it, Buzz doesn't save and asks you to look again.

Turn Memory editing off again in **Settings → Plugins → Manage plugins** to make memory read-only.

---

Agents normally write their own memory (NIP-AE `kind:30174`, signed by the agent and encrypted to its owner). This plugin only switches on the owner's editing controls: it calls `ctx.agents.allowMemoryEditing()`, and while no plugin has, `Agents.writeMemory` and `deleteMemory` refuse. Writes use the same version check and read-back as the agent's own `mem_set` and `mem_rm` (`src/buzz-mcp/memory-write.ts`). Hosted agents' keys aren't on this device, so their memory stays read-only.
