import json
import os
from datetime import datetime

"""
DBUGTOOLS_INDEX_BUILDER v1.2
Library: dbugtools (Baseline Restricted)
"""

def build_index():
    index_data = {
        "library": "dbugtools",
        "permissions": {
            "access": "baseline_only",
            "scope": "Suffix 0 Core"
        },
        "metadata": {
            "generated_at": datetime.now().isoformat(),
            "architecture": "Decentralized v0.2.5"
        }
    }
    path = "../../../../../config/dbugtools_index.json"
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w') as f: json.dump(index_data, f, indent=2)
    print("[+] dbugtools_index.json updated.")

if __name__ == "__main__": build_index()