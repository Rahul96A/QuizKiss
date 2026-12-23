"""Recover QuizKiss in Google Cloud Shell. No changes unless a mode is specified."""
import argparse
import json
import os
from pathlib import Path
import re
import secrets
import subprocess
import sys

def stop(message):
    raise SystemExit(message)

def read(name):
    path = Path(name)
    return path.read_text(encoding="utf-8", errors="replace").strip() if path.is_file() else ""

def write_once(name, text):
    with open(name, "x", encoding="utf-8") as out:
        out.write(text + "\n")

def run(*args, capture=False):
    result = subprocess.run(args, check=True, text=True, stdout=subprocess.PIPE if capture else None)
    return result.stdout

def check_plan(project):
    result = json.loads(run("gcloud", "billing", "projects", "describe", project,
                            "--format=json", "--quiet", capture=True))
    if (result.get("projectId") != project or result.get("billingEnabled") is not False
            or result.get("billingAccountName") != ""):
        stop("Billing is linked or could not be verified. No deployment. Do not enable billing.")

def quota_failure(project):
    if not re.fullmatch(r"quizkiss-[a-f0-9]{10}", project):
        return False
    log = read("firebase-debug.log")
    # Only match the failed operation for this exact run, never guess from a generic error.
    if not re.search(r'"projectId"\s*:\s*"' + re.escape(project) + '"', log):
        return False
    last = log.rsplit('"'+project+'"', 1)[-1]
    return "QuotaFailure" in last and "exceeded your allotted project quota" in last

def confirm(message):
    print(message)
    if input("Type PUBLISH to continue or press Enter to stop: ").strip() != "PUBLISH":
        stop("No cloud changes made.")

def check_files():
    expected = {"index.html","app.js","questions.js","style.css","cards.svg"}
    public = Path("public")
    if public.is_symlink() or set(x.name for x in public.iterdir()) != expected or any(
            not x.is_file() or x.is_symlink() for x in public.iterdir()):
        stop("Unexpected public files. Check the original QuizKiss folder before publishing.")
    run("node", "tests/quiz.cjs")

def new_site(project):
    if not re.fullmatch(r"[a-z][a-z0-9-]{4,28}[a-z0-9]",project):
        stop("Use the exact Firebase project ID. Check its Spark plan first.")
    if Path(".quizkiss-created").exists():
        stop("A new Firebase project is already recorded. Check that project before continuing.")
    check_files()
    check_plan(project)
    record = Path(".quizkiss-site.json")
    previous = record.exists()
    if previous:
        saved = json.loads(read(record))
        site = saved["site"]
        if saved["project"] != project or not re.fullmatch(r"quizkiss-[a-f0-9]{12}", site):
            stop("The saved site belongs to another project or has an unexpected ID.")
    elif Path(".quizkiss-site-attempt").exists():
        stop("An earlier site creation could not be confirmed. Check Firebase Hosting before retrying.")
    else:
        site = "quizkiss-" + secrets.token_hex(6)
    if project == site:
        stop("Refusing to publish to the default site.")
    cfg = json.loads(read("firebase.json"))["hosting"]
    if not isinstance(cfg,dict) or cfg.get("public") != "public" or set(cfg) - {"public","ignore","headers"}:
        stop("Unexpected configuration. Use the original QuizKiss firebase.json.")
    config_path = Path(".quizkiss-hosting.json")
    if config_path.is_symlink():
        stop("Unexpected configuration link.")
    config_path.write_text(json.dumps({"hosting": dict(cfg, site=site)}, indent=2),encoding="utf-8")
    confirm(("Update the recorded QuizKiss site" if previous else "Create a separate QuizKiss site")
            + f" at https://{site}.web.app in {project}. All sites share this project's Hosting quota.")
    check_plan(project)
    if not previous:
        write_once(".quizkiss-site-attempt", project+" "+site)
        run("firebase","hosting:sites:create",site,"--project",project,"--non-interactive")
        write_once(record,json.dumps({"site":site,"project":project}))
    check_plan(project)
    run("firebase","deploy","--project",project,"--config",str(config_path),
        "--only","hosting:"+site,"--non-interactive")
    print(f"Open https://{site}.web.app and complete a quiz to check the published site.")

def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--retry-after-approval", action="store_true",
                       help="Retry a confirmed quota rejection after Google grants more project quota.")
    modes.add_argument("--site-in", metavar="PROJECT_ID",
                       help="Use a separate Hosting site within an existing Spark project you select.")
    options = parser.parse_args(argv)
    if options.site_in is not None:
        new_site(options.site_in)
        return
    project = read(".quizkiss-project")
    if Path(".quizkiss-site-attempt").exists() or Path(".quizkiss-site.json").exists():
        stop("This folder has a Hosting site attempt. Review that site before any project creation.")
    if Path(".quizkiss-created").exists():
        stop("A project was already created. Use publish.sh with the recorded project ID.")
    if not quota_failure(project):
        stop("No confirmed quota rejection found for this folder. Do not retry until project state is known.")
    if not options.retry_after_approval:
        print("Google rejected project creation because the project quota is full. No cloud changes made.")
        print("Request one additional non-billable project. After approval use --retry-after-approval.")
        return
    check_files()
    confirm(f"Only proceed after Google approves additional quota. Create {project} and publish on Spark.")
    # If the ID has since been taken, projects:create must succeed before any further action.
    run("firebase","projects:create",project,"--display-name","QuizKiss","--non-interactive")
    write_once(".quizkiss-created",project)
    run("bash","publish.sh",project)

if __name__ == "__main__":
    os.chdir(Path(__file__).resolve().parent)
    try:
        main()
    except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError) as err:
        sys.exit("Stopped on a failed check or command. Check Firebase before retrying. Error type: " + type(err).__name__)
