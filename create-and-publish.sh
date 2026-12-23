#!/usr/bin/env bash
# Create one NEW project only, never overwrite an existing Firebase site.
set -euo pipefail
cd "$(dirname "$0")"
for tool in node firebase gcloud python3; do
  command -v "$tool" >/dev/null || { echo "Missing $tool. Use Cloud Shell with the Firebase CLI installed."; exit 1; }
done
node tests/quiz.cjs
marker=.quizkiss-project
if [[ -e "$marker" ]]; then
 echo "A previous creation attempt is recorded in $marker. Check the Firebase console before doing anything else."
 echo "For a project quota failure, run python3 recover.py. For completed creation, check .quizkiss-created."
 exit 1
fi
id="quizkiss-$(python3 -c 'import secrets; print(secrets.token_hex(5))')"
echo "New Google Cloud project: $id"
echo "A successful deployment makes the six sample quizzes public. Your personal quizzes and scores stay in your browser."
echo "This script never attaches a billing account or upgrades to Blaze."
read -r -p 'Type CREATE to create the new project and publish: ' reply
if [[ "$reply" != "CREATE" ]]; then echo 'No project created.'; exit 0; fi
printf '%s\n' "$id" >"$marker"
if ! firebase projects:create "$id" --display-name "QuizKiss"; then
  python3 recover.py
  exit 1
fi
printf '%s\n' "$id" >.quizkiss-created
bash publish.sh "$id"
