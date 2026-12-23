<img src="public/cards.svg" alt="" width="160" align="right">

# QuizKiss

Practice technical interviews with six short quizzes, or write your own questions. Each answer comes with an explanation, and you can review your attempts in **Results**.

**[Download the offline app](https://github.com/Rahul96A/QuizKiss/raw/refs/heads/main/QuizKiss.html)** and open the saved HTML file in a browser. Everything needed for the demo is in that file. No account, API key, or server is required.

## Try it

1. Open **Discover** and choose **SQL essentials**. Answer the five questions, then review your score.
2. Try .NET and C#, Angular, Google Cloud, software testing, or workplace communication. The six built-in quizzes contain 30 questions in total.
3. Select **Create quiz** to write a set of 1–30 questions. Give each question four different choices and mark one correct answer.
4. Use **My quizzes** to edit or export a quiz as JSON. Someone else can import the file to practice on their own device.

Quizzes and results stay in the current browser. Export your custom quizzes before clearing site data or switching devices. The answer key is visible in the source, so use QuizKiss for practice only.

## Run the source locally

Download the [source ZIP](https://github.com/Rahul96A/QuizKiss/archive/refs/heads/main.zip) and extract it, or clone the repository.

```sh
git clone https://github.com/Rahul96A/QuizKiss.git
cd QuizKiss
```

The optional Flask server serves the files in [public/](public/). Run these commands from the project root on Windows.

```powershell
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe app.py
```

On macOS or Linux, use the following commands.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```

Open [localhost on port 5055](http://127.0.0.1:5055). Edit [public/questions.js](public/questions.js) to customize the built-in quizzes. The standalone HTML file is a separate snapshot and will retain the original questions.

## Run the tests

With Node.js 24 installed, run the test suite from the repository root.

```sh
node tests/quiz.cjs
```

The tests simulate a browser in memory and check all 30 questions, shuffled answer choices, scoring, saved results, input validation, and the quiz editor.

## Optional Firebase Hosting

Publishing makes the contents of `public/` visible on the internet. The Flask server runs locally only. The following commands require Bash, the Firebase CLI, the Google Cloud CLI, Python 3, and Node.js. Use a signed-in Cloud Shell session with a copy of this repository.

### Create a separate project

Use an account where new projects do not automatically receive a billing account. Run the following command, check the displayed project ID, and type `CREATE` only if you want to publish.

```sh
bash create-and-publish.sh
```

The script checks that billing is unlinked before it deploys the static files. If it cannot verify billing, inspect the project in Firebase. If creation succeeded, resume from the original folder with `bash publish.sh PROJECT_ID`, replacing `PROJECT_ID` with the ID recorded in `.quizkiss-created`.

### Recover from a project quota error

If the original QuizKiss folder already exists, keep it. If needed, copy only `recover.py` from this repository into that folder. Keep the hidden files and the original `firebase-debug.log` private. Run these commands in that folder.

    python3 recover.py

The default check reads the original marker and log and makes no changes. For a confirmed project quota rejection, choose one route.

1. For an independent project, follow https://support.google.com/cloud/answer/6330231 to request one additional project for non-billable Firebase Hosting on Spark. Decline any payment or billing prompt. When Google approves the increase, use the command below from the original folder with its intact log. It reuses the failed ID. Only a successful creation permits publishing.

        python3 recover.py --retry-after-approval

2. To use an existing Firebase project you control, first check that the Firebase console shows Spark. Enter its exact project ID in place of PROJECT_ID. This creates a separate site with its own URL and targets only that site. The project and its sites share free storage and transfer limits. Exceeding transfer limits can interrupt all sites in the project. Do not choose a production project unless you accept that risk.

        python3 recover.py --site-in PROJECT_ID

Check the project and URL before typing PUBLISH. The existing-project route checks for unlinked billing and stops if the check is inconclusive. It stores its own site ID locally for subsequent updates. Keep the hidden .quizkiss-* records with your working copy. Do not run from another copy to update a site. After an interrupted creation, check the Firebase console before taking further action. Keep cloud credentials and logs out of the public folder and Git history.

### Firebase documentation

- [Spark pricing plan](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)
- [Hosting quickstart](https://firebase.google.com/docs/hosting/quickstart)
- [Firebase Cloud Shell](https://firebase.google.com/docs/cloud-shell)
- [Checking billing status](https://docs.cloud.google.com/sdk/gcloud/reference/billing/projects/describe)
