"""Manual, allowlisted deployment of the static Peony Hills site."""
import io
import os
import re
import ssl
import uuid
from ftplib import FTP_TLS, error_perm
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1] / "website"
FILES = (
    "assets/peony.svg",
    "assets/waimate-peonies.jpg",
    "assets/sanctuary.jpg",
    "assets/fishing.jpg",
    "assets/wedding.jpg",
    "assets/camp.jpg",
    "styles.css",
    "site.js",
    "index.html",
)


def read_remote(ftp, name):
    data = io.BytesIO()
    try:
        ftp.retrbinary("RETR " + name, data.write)
    except error_perm as error:
        if not str(error).startswith("550"):
            raise
        # Distinguish an absent new file from an existing file we cannot read.
        directory, _, base = name.rpartition("/")
        listing = ftp.nlst(directory or ".")
        if base in {item.rsplit("/", 1)[-1] for item in listing}:
            raise
        return None
    return data.getvalue()


def publish():
    missing = [key for key in ("FTP_HOST", "FTP_USER", "FTP_PASSWORD") if not os.getenv(key)]
    if missing:
        raise SystemExit("Add these repository secrets under Settings > Secrets and variables > Actions: " + ", ".join(missing))
    host = os.environ["FTP_HOST"].strip()
    if not re.fullmatch(r"[a-zA-Z0-9-]+\.web-hosting\.com", host):
        raise SystemExit("Use the Namecheap shared hosting server hostname for FTP_HOST.")
    files = {}
    for name in FILES:
        path = ROOT / name
        if path.resolve() != path or not path.is_file() or not path.stat().st_size:
            raise SystemExit(f"Missing, linked or empty website file: {name}")
        files[name] = path.read_bytes()

    run_id = uuid.uuid4().hex
    with FTP_TLS(context=ssl.create_default_context(), timeout=35) as ftp:
        ftp.connect(host, 21)
        ftp.login(os.environ["FTP_USER"], os.environ["FTP_PASSWORD"])
        ftp.prot_p()
        existing = read_remote(ftp, "index.html")
        if not existing or b"<title>Peony Hills" not in existing or b"Village Pond" not in existing:
            raise SystemExit("Check the FTP directory. The Peony Hills homepage was not found.")
        originals = {"index.html": existing}
        for name in FILES[:-1]:
            originals[name] = read_remote(ftp, name)

        changes = [name for name in FILES if originals[name] != files[name]]
        staged = {}
        try:
            for name in changes:
                temp = name + "." + run_id + ".tmp"
                ftp.storbinary("STOR " + temp, io.BytesIO(files[name]))
                staged[name] = temp
                if read_remote(ftp, temp) != files[name]:
                    raise SystemExit(f"Upload incomplete for {name}. Original files are still in place.")
            for name in changes:
                if read_remote(ftp, name) != originals[name]:
                    raise SystemExit(f"{name} was edited during publication. Review it before retrying.")
                ftp.rename(staged[name], name)
                del staged[name]
                if read_remote(ftp, name) != files[name]:
                    raise SystemExit(f"Could not confirm {name} after publication.")
                print(f"Published {name}")
        finally:
            for temp in staged.values():
                try:
                    ftp.delete(temp)
                except Exception:
                    print("A temporary upload could not be removed.")
    with urlopen("https://peonyhillsnz.art/?published=" + run_id, timeout=30) as page:
        if page.read() != files["index.html"]:
            raise SystemExit("File transfer finished, but the public page differs. Check the website cache.")
    print(f"Live homepage confirmed. Updated {len(changes)} files.")


if __name__ == "__main__":
    publish()
