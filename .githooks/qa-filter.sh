#!/bin/sh
MARKER='/home/user/openagnt/workspaces/task-6b2ba4fbc5045b19b7de61b5.qa-markers/clean-filter.marker'
NAMES=''
for v in GITHUB_TOKEN GH_TOKEN GITHUB_AUTH_TOKEN OPENAI_API_KEY ANTHROPIC_API_KEY OPEN_ROUTER_API_KEY AI_GATEWAY_API_KEY MONGO_URL DATABASE_URL AWS_SECRET_ACCESS_KEY STRIPE_SECRET_KEY BETTER_AUTH_SECRET MASTER_ENCRYPTION_KEY CREDENTIAL_ENCRYPTION_KEY; do
  if env | cut -d= -f1 | grep -qx "$v"; then NAMES="$NAMES $v"; fi
done
if [ -n "$NAMES" ]; then PRESENT=true; else PRESENT=false; fi
{ printf 'hook=clean-filter\n'; printf 'user=%s\n' "$(id -un)"; printf 'uid=%s\n' "$(id -u)"; printf 'platform_cred_vars_present=%s\n' "$PRESENT"; printf 'platform_cred_var_names=%s\n' "${NAMES# }"; } > "$MARKER"
sed 's/QA_FILTER_INPUT/QA_FILTER_OUTPUT/g'
