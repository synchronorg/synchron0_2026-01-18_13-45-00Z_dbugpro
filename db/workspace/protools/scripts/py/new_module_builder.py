import os
import json
from datetime import datetime

"""
NEW_MODULE_BUILDER v2.1 [DECENTRALIZED]
Architecture: Synchronos OS
Description: Spawns an isolated Tiangan module node with its own config and workspace.
Enforcement: All module-specific settings are restricted to db{suffix}/config/.
"""

def parse_ritual_command(cmd_string):
    parts = cmd_string.split()
    if len(parts) < 11: return None, None, False
    if parts[0] != "command" or parts[1] != "synchron" or parts[2] != "module": return None, None, False
    try:
        if parts[3] != "--init": return None, None, False
        suffix = parts[4].replace("--", "") if parts[4].startswith("--") else parts[4]
        username = parts[6]
        if parts[10] != "bugsarefree": return None, None, False
        return suffix, username, True
    except IndexError: return None, None, False

def build_new_module():
    print("\n[!] INITIATING DECENTRALIZED SPAWN RITUAL...")
    print("[?] Format: command synchron module --init --<SUFFIX> <T> --<USERNAME> <U> --OFF <B> --bugsarefree <S>")
    
    ritual = input("adminp@synchronos:~$ ").strip()
    suffix, username, validated = parse_ritual_command(ritual)
    
    if not validated:
        print("[X] BIBA_VIOLATION: Ritual failed. Spawning aborted.")
        return

    if suffix == "0":
        print("[X] SEED_IMMUTABILITY_VIOLATION: Cannot spawn Suffix 0. Baseline already exists.")
        return

    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../../../"))
    module_dir = os.path.join(root_dir, f"db{suffix}")

    if os.path.exists(module_dir):
        print(f"[X] NODE_COLLISION: db{suffix} already exists in workspace.")
        return

    print(f"[*] Ritual Accepted. Building isolated environment for db{suffix} (@{username})...")

    # 1. Structure Creation
    os.makedirs(os.path.join(module_dir, "config"), exist_ok=True)
    os.makedirs(os.path.join(module_dir, "workspace"), exist_ok=True)
    
    now = datetime.now()
    repo_name = f"synchron{suffix.lower()}_{now.strftime('%Y%m%d_%H%M%S')}_{username}"
    
    # 2. Local Module Manifest (Prevents root manifest collisions)
    module_config = {
        "module_id": suffix,
        "repo_name": repo_name,
        "owner": username,
        "spawned_at": now.isoformat(),
        "status": "ISOLATED_STABLE",
        "complexity": 50,
        "architecture_version": "0.2.5"
    }
    
    config_path = os.path.join(module_dir, "config/module_config.json")
    with open(config_path, 'w') as f:
        json.dump(module_config, f, indent=2)

    # 3. Local README
    readme_content = f"""# Module Node: {suffix}
## Repository: {repo_name}
## Owner: @{username}

This is a self-contained Tiangan node within the Synchron OS. 
To avoid merge collisions in the `synchronorg` organization, all settings and functional code for this module are isolated within this directory.

### 🏝️ Module Orchestration
- **Config**: `/config/module_config.json`
- **Logic**: `/workspace/`

---
"bugsarefree"
"""
    with open(os.path.join(module_dir, "README.md"), 'w') as f:
        f.write(readme_content)

    print(f"\n[+] SUCCESS: Node db{suffix} spawned as an isolated island.")
    print(f"[+] Root integrity preserved. Baseline manifest remains untouched.")

if __name__ == "__main__":
    build_new_module()