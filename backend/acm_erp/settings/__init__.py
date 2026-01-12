# This file makes the settings directory a Python package.
# Default to importing from base settings; environment-specific settings
# (e.g. dev.py, prod.py) can extend or override these explicitly.

from .base import *  # noqa: F401,F403
