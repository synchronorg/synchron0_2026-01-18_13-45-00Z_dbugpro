import json
import os
from datetime import datetime

"""
SYNCHRON_GLOSSARY_BUILDER v1.2
Library: dbugtools
"""

def build_glossary():
    glossary = {
        "system": "Synchron OS project A",
        "acronym_def": "OS = Operating System",
        "architecture": "Tiangan",
        "github_org": "https://github.com/synchronorg",
        "terms": {
            "adminp": "The primary human administrator (dbugpro).",
            "admins": "The primary AI orchestration administrator (synchron).",
            "isolated_module": "A self-contained functional node (db{suffix}) with its own local config.",
            "collision_avoidance": "Ensuring modules do not modify shared root-level files.",
            "bugsarefree": "The core protocol signature."
        },
        "version": "1.20",
        "last_update": datetime.now().isoformat()
    }
    path = "../../../../../config/synchron_glossary.json"
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w') as f: json.dump(glossary, f, indent=2)
    print("[+] synchron_glossary.json updated with Decentralization terms.")

if __name__ == "__main__": build_glossary()