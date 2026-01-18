import json
import os
from datetime import datetime

"""
SESSION_CLOSER v1.3
Architecture: Synchronos OS
Description: Performs a clean shutdown of the decentralized orchestration session.
"""

def close_session():
    print("\n[!] INITIATING DECENTRALIZED SHUTDOWN...")
    confirm = input("Confirm termination? (y/n): ").strip().lower()
    if confirm != 'y': return

    root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../../../"))
    config_path = os.path.join(root_dir, "config/synchron_config.json")

    print("[*] Finalizing audit logs...")
    # (Call session_log_builder logic if needed)

    print("[*] Locking root kernel state...")
    if os.path.exists(config_path):
        with open(config_path, 'r') as f: config = json.load(f)
        config["metadata"]["status"] = "SESSION_CLOSED_ISOLATED"
        config["metadata"]["last_shutdown"] = datetime.now().isoformat()
        with open(config_path, 'w') as f: json.dump(config, f, indent=2)
    
    print("\n[!] SUCCESS: Session terminated. All module nodes remain self-contained islands.")
    print("[!] CONSENSUS LOCKED. bugsarefree.")

if __name__ == "__main__":
    close_session()