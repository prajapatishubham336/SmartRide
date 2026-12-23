
from pathlib import Path

# =====================================
# SMARTRIDE PROJECT TEMPLATE GENERATOR
# =====================================

ROOT = Path(__file__).resolve().parent

DIRECTORIES = [
    "backend/app/api/v1",
    "backend/app/core",
    "backend/app/db",
    "backend/app/models",
    "backend/app/schemas",
    "backend/app/services",
    "backend/app/repositories",
    "backend/app/utils",
    "backend/app/workers",
    "backend/migrations",
    "backend/tests",

    "frontend/app/login",
    "frontend/app/signup",
    "frontend/app/passenger",
    "frontend/app/rider",
    "frontend/app/admin",
    "frontend/components/auth",
    "frontend/components/dashboard",
    "frontend/components/maps",
    "frontend/components/rides",
    "frontend/components/common",
    "frontend/services",
    "frontend/hooks",
    "frontend/contexts",
    "frontend/types",
    "frontend/public",

    "mobile/lib/core",
    "mobile/lib/models",
    "mobile/lib/services",
    "mobile/lib/providers",
    "mobile/lib/screens/auth",
    "mobile/lib/screens/passenger",
    "mobile/lib/screens/rider",
    "mobile/lib/screens/common",
    "mobile/lib/widgets",
    "mobile/assets",
    "mobile/test",

    "docs",
    "infrastructure/docker",
    "infrastructure/nginx",
    "infrastructure/monitoring",
    "infrastructure/scripts",
    ".github/workflows",
]

FILES = [
    # Root files
    "README.md",
    ".gitignore",
    ".env.example",
    "docker-compose.yml",
    "Dockerfile",

    # Backend
    "backend/requirements.txt",
    "backend/alembic.ini",
    "backend/app/__init__.py",
    "backend/app/main.py",

    # API
    "backend/app/api/__init__.py",
    "backend/app/api/router.py",
    "backend/app/api/v1/__init__.py",
    "backend/app/api/v1/auth.py",
    "backend/app/api/v1/users.py",
    "backend/app/api/v1/riders.py",
    "backend/app/api/v1/vehicles.py",
    "backend/app/api/v1/rides.py",
    "backend/app/api/v1/schedules.py",
    "backend/app/api/v1/matching.py",
    "backend/app/api/v1/pricing.py",
    "backend/app/api/v1/bookings.py",
    "backend/app/api/v1/payments.py",
    "backend/app/api/v1/wallet.py",
    "backend/app/api/v1/tracking.py",
    "backend/app/api/v1/notifications.py",
    "backend/app/api/v1/reviews.py",
    "backend/app/api/v1/safety.py",
    "backend/app/api/v1/admin.py",

    # Core
    "backend/app/core/__init__.py",
    "backend/app/core/config.py",
    "backend/app/core/security.py",
    "backend/app/core/dependencies.py",

    # Database
    "backend/app/db/__init__.py",
    "backend/app/db/session.py",
    "backend/app/db/base.py",

    # Backend tests
    "backend/tests/__init__.py",
    "backend/tests/test_main.py",
    "backend/tests/test_auth.py",
    "backend/tests/test_rides.py",

    # Frontend
    "frontend/package.json",
    "frontend/next.config.ts",
    "frontend/tsconfig.json",
    "frontend/app/layout.tsx",
    "frontend/app/page.tsx",
    "frontend/app/login/page.tsx",
    "frontend/app/signup/page.tsx",
    "frontend/app/passenger/page.tsx",
    "frontend/app/rider/page.tsx",
    "frontend/app/admin/page.tsx",

    # Mobile
    "mobile/pubspec.yaml",
    "mobile/lib/main.dart",
    "mobile/lib/app.dart",

    # Documentation
    "docs/BLUEPRINT.md",
    "docs/ARCHITECTURE.md",
    "docs/DATABASE.md",
    "docs/API.md",
    "docs/SETUP.md",
    "docs/DEPLOYMENT.md",

    # Infrastructure
    "infrastructure/nginx/nginx.conf",
    ".github/workflows/ci.yml",
]


def create_directories():
    print("\nCreating project directories...\n")

    for directory in DIRECTORIES:
        path = ROOT / directory
        path.mkdir(parents=True, exist_ok=True)
        print(f"[DIR]  {directory}")


def create_files():
    print("\nCreating project files...\n")

    for filename in FILES:
        path = ROOT / filename
        path.parent.mkdir(parents=True, exist_ok=True)

        if path.exists():
            print(f"[SKIP] {filename} (already exists)")
            continue

        if path.suffix == ".py":
            content = '"""SmartRide application module."""\n'
        elif filename.endswith(".md"):
            content = "# SmartRide\n\nProject documentation.\n"
        else:
            content = ""

        path.write_text(content, encoding="utf-8")
        print(f"[FILE] {filename}")


def main():
    print("=" * 50)
    print("       SMARTRIDE PROJECT GENERATOR")
    print("=" * 50)

    create_directories()
    create_files()

    print("\n" + "=" * 50)
    print("PROJECT STRUCTURE CREATED SUCCESSFULLY!")
    print("=" * 50)
    print(f"\nProject location: {ROOT}")
    print("\nNext: We will add the actual application code.")


if __name__ == "__main__":
    main()
