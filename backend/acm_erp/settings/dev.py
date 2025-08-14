# Development settings
from .base import *
from decouple import config

# Override base settings for development
DEBUG = config('DEBUG', default=True, cast=bool)
ALLOWED_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0']

# Development database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Email backend for development (prints to console)
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'

# Disable CORS restrictions for development (optional)
CORS_ALLOW_ALL_ORIGINS = True

CSRF_COOKIE_SECURE = False
SESSION_COOKIE_SECURE = False

