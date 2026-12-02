import os
import sys

# Ensure project root is on sys.path so `backend` package resolves on Vercel
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from backend.app.database import init_db
from backend.app.main import app

# Initialize SQLite schema & seed data in /tmp on serverless cold start
init_db()
