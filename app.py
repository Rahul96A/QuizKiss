"""Optional local preview server for QuizKiss. The deployed site is static."""
from pathlib import Path
import json

from flask import Flask

root = Path(__file__).resolve().parent
app = Flask(__name__, static_folder=str(root / "public"), static_url_path="")
headers = json.loads((root / "firebase.json").read_text(encoding="utf-8"))["hosting"]["headers"][0]["headers"]


@app.get("/")
def home():
    return app.send_static_file("index.html")


@app.after_request
def apply_headers(response):
    for entry in headers:
        response.headers[entry["key"]] = entry["value"]
    return response


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5055, debug=False)
