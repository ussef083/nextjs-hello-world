#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"

# .env must not be tracked
if git -c safe.directory="$root" ls-files --error-unmatch .env >/dev/null 2>&1; then
  echo "FAIL: .env is tracked by git" >&2
  exit 1
fi
echo "ok: .env is not tracked"

# .env.example must exist and be tracked
if [ ! -f .env.example ]; then
  echo "FAIL: .env.example is missing" >&2
  exit 1
fi
echo "ok: .env.example exists"

if ! git -c safe.directory="$root" ls-files --error-unmatch .env.example >/dev/null 2>&1; then
  echo "FAIL: .env.example is not tracked" >&2
  exit 1
fi
echo "ok: .env.example is tracked"

# .env.example must not contain credential-bearing URL values
# (blocks patterns like scheme://user:pass@host)
if grep -nE '^[A-Za-z_][A-Za-z0-9_]*=.*://[^[:space:]]+:[^[:space:]]+@' .env.example; then
  echo "FAIL: .env.example contains a credential-bearing URL value" >&2
  exit 1
fi
echo "ok: .env.example has no credential-bearing URL values"

# secret-named keys must not have non-placeholder values
# allow empty, <...>, your_*, changeme, example, TODO, replace_*
bad_lines=$(grep -nE '^(.*(SECRET|TOKEN|PASSWORD|PRIVATE|DATABASE_URL|API_KEY).*)=' .env.example \
  | grep -vE '=\s*$' \
  | grep -vE '=\s*<[^>]+>\s*$' \
  | grep -vE '=\s*(your[-_]|changeme|example|TODO|replace[-_]).*$' || true)
if [ -n "$bad_lines" ]; then
  echo "FAIL: .env.example has non-placeholder secret-like values:" >&2
  echo "$bad_lines" >&2
  exit 1
fi
echo "ok: .env.example secret-like keys use placeholders"

# .gitignore must ignore .env
if ! grep -qxF '.env' .gitignore; then
  echo "FAIL: .gitignore does not contain a '.env' ignore rule" >&2
  exit 1
fi
echo "ok: .gitignore ignores .env"

echo "env policy check passed"
