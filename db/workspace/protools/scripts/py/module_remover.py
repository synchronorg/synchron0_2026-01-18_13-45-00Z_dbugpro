import os
import shutil
from datetime import datetime

"""
MODULE_REMOVER v2.1 [DECENTRALIZED]
Architecture: Synchronos OS
Description: CLI tool to safely delete a self-contained Tiangan module.
Enforcement: Stateless. Removal focuses on the local db{suffix} folder.
"""

def parse_ritual_command(cmd_string):
    parts = cmd_string.split()
    if len(parts) < 11: return None, None, False
    if parts[0] != "command" or parts[1] != "synchron" or parts[2] != "remove": return None, None, False
    try:
        if parts[3] != "--init": return None, None, False
        suffix = parts[4].replace("--", "") if parts[4].startswith("--") else parts[4]
        username = parts[6]
        if parts[10] != "bugsarefree": return None, None, False
        return suffix, username, True
    except IndexError: return None, None, False

def remove_module():
    print("\n[!] AWAITING REMOVAL RITUAL (DECENTRALIZED)...")
    print("[?] Format: command synchron remove --init --<SUFFIX> <T> --<USERNAME> <U> --OFF <B> --bugsarefree <S>")
    
    ritual = input("adminp@synchronos:~$ ").strip()
    suffix, username, validated = parse_ritual_command(ritual)
    
    if not validated:
        print("[X] BIBA_VIOLATION: Protocol ritual failed. Removal aborted.")
        return

    if suffix == "0":
        print("[X] SEED_IMMUTABILITY_VIOLATION: Removal of Seed Node (db0) is strictly prohibited.")
        return

    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../../../"))
    module_dir = os.path.join(root_dir, f"db{suffix}")

    print(f"[*] Ritual Accepted. Purging isolated node db{suffix}...")

    if os.path.exists(module_dir):
        shutil.rmtree(module_dir)
        print(f"[+] Isolated node db{suffix} purged.")
    else:
        print(f"[!] Warning: Node db{suffix} not found.")

    print("\n[!] SUCCESS: Removal complete. System baseline remains intact.")
    print("[!] CONSENSUS STABLE. bugsarefree.")

if __name__ == "__main__":
    remove_module()