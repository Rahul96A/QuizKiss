#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
id="${1:-}"
if [[ ! "$id" =~ ^quizkiss-[a-f0-9]{10}$ || ! -f .quizkiss-created || "$id" != "$(cat .quizkiss-created)" ]]; then
  echo 'Only the project just created by this package can be published.' >&2; exit 1
fi
info="$(gcloud billing projects describe "$id" --format=json --quiet)" || {
  echo 'Billing status could not be confirmed. Hosting was not published.' >&2; exit 2; }
printf '%s' "$info" | python3 -c '
import json,sys
data=json.load(sys.stdin)
if data.get("billingEnabled") is not False or data.get("billingAccountName") != "" or data.get("projectId") != sys.argv[1]:
    sys.exit("Billing is linked or status is unclear. Stopping without publication.")
' "$id"
firebase deploy --only hosting --project "$id" --config firebase.json
echo "Check the Hosting URL printed above and complete one sample quiz."
