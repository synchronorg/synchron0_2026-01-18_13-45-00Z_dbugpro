# Synchron OS Alpha | CLI Handbook
## Version 0.2.6 - Decentralized Orchestration

This handbook defines the official rituals (commands) required to interact with the Synchron manifold.

### 🛡️ The Core Rituals

All commands must be signed with the `bugsarefree` protocol signature.

| Command | Purpose | Format |
| :--- | :--- | :--- |
| **SPAWN** | Create isolated module | `command synchron module --init --<SUFFIX> --<USERNAME> --OFF --bugsarefree` |
| **REMOVE** | Stateless module purge | `command synchron remove --init --<SUFFIX> --<USERNAME> --OFF --bugsarefree` |
| **ROLE** | Update auth identity | `command synchron role --change --<ROLE> --<USERNAME> --OFF --bugsarefree` |
| **SYNC** | Sync kernel state | `command synchron kernel --sync --adminp --admins --bugsarefree` |
| **INTEGRITY** | Verify core files | `command synchron integrity --check --bugsarefree` |
| **CLOSE** | Terminate session | `command synchron --close` |

### 🏝️ Architectural Laws

1. **Law of Isolation**: Functional nodes (`db{suffix}`) are islands. They carry their own `/config` and `/workspace`.
2. **Law of Collision Avoidance**: No child module shall modify root `/config` or Suffix 0 baseline files.
3. **Law of BIBA Integrity**: Data flows only within authorized boundaries. Horizontal cross-module writing is forbidden.
4. **Law of Immutability**: Suffix 0 is the Seed. It is read-only for all roles except AdminP under strict ritual.

---
"Bugs are free !!!"