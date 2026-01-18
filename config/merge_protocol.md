# Synchron OS project A | Merge Protocol
## Official Integration Workflow for synchronorg

**Generated:** 2026-01-18T19:00:00Z
**Status:** ACTIVE (DECENTRALIZED_ARCHITECTURE)
**Signature:** bugsarefree

---

### 🛡️ The Seed Concept (Suffix 0)
In the Tiangan model, the root `db0` folder is the permanent **Seed Module**. It defines the system baseline and remains immutable.

### 🏝️ Isolated Module Orchestration
To prevent merge collisions in the global organization, every functional node (`db{suffix}`) is now self-contained:
1. **Local Config**: All settings, metadata, and manifest entries for a module live in `db{suffix}/config/module_config.json`.
2. **Local Workspace**: Functional logic resides in `db{suffix}/workspace/`.
3. **Collision Avoidance**: Module-specific logic MUST NOT modify root-level files in `/config` or `/db0`.

### 🔄 The Synchronization Loop
1. **Spawn**: Create a node using `new_module_builder.py`. This generates the isolated folder structure and local config.
2. **Develop**: Work strictly within the module's directory.
3. **Merge**: Transfer to `synchronorg`. During integration, the module folder is added to the system root. Because it is self-contained, no existing system files are touched, eliminating merge conflicts.

---
*Integrity Check: PASS. Decentralization Verified. Signature: bugsarefree*