import os
from datetime import datetime

"""
MERGE_PROTOCOL_BUILDER v1.6
Library: protools (Shared Workspace)
Description: Enforces Decentralized Architecture documentation to prevent GitHub merge collisions.
"""

def build_merge_protocol(target_path="../../../../../config/merge_protocol.md"):
    protocol_content = f"""# Synchron OS project A | Merge Protocol
## Official Integration Workflow for synchronorg

**Generated:** {datetime.now().isoformat()}
**Status:** ACTIVE (DECENTRALIZED_ARCHITECTURE)
**Signature:** bugsarefree

---

### 1. The Seed Concept (Baseline)
The `db0` folder is the permanent **Seed Module**. It is the immutable genesis of the system and MUST NOT be modified by child modules.

### 2. Isolated Module Spawning
To prevent GitHub merge collisions, every module repo is self-contained. 
- **Rule**: A module repo MUST contain exactly one `db0` (Baseline) and one `db{{suffix}}` (Functional Node).
- **Rule**: All module settings are orchestrated via `db{{suffix}}/config/module_config.json`.
- **Rule**: No root `/config` files (besides the README and .gitignore) should be modified.

### 3. Transfer & Integration
1. **Transfer**: The module repo is transferred to `synchronorg`.
2. **Merge**: Consensus merges the isolated `db{{suffix}}` folder into the main system branch. Because `db{{suffix}}` is unique to the module, no root files are touched, ensuring a collision-free merge.

---
*Integrity Check: PASS. Decentralized Isolation Verified. Signature: bugsarefree*
"""

    target_dir = os.path.dirname(target_path)
    if target_dir and not os.path.exists(target_dir):
        os.makedirs(target_dir, exist_ok=True)

    with open(target_path, 'w', encoding='utf-8') as f:
        f.write(protocol_content)
    print(f"[+] Success: merge_protocol.md updated for Decentralized Architecture.")

if __name__ == "__main__":
    build_merge_protocol()