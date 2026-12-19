#!/usr/bin/env python3
"""
Marcha – Aufträge für Bilderstrecke/Reel abholen, erzeugen, hochladen (2.12.2026, Freigabe Frank).

Läuft stündlich als GitHub Action (.github/workflows/social-media-render.yml), kann auch lokal laufen:
  MARCHA_SOCIAL_RUNNER_SECRET=… python3 scripts/social-media/fetch-and-render.py

Ablauf (alles über die Edge Function social-week-planner, nur mit Secret):
  1. media_jobs        → offene Sammelposts (Do: Bilderstrecke) und Reels (Fr: Video), deren Medien fehlen
                          oder nicht mehr zur Event-Auswahl passen
  2. render.py         → Bilder (1080×1350) bzw. Video (1080×1920, MP4)
  3. media_upload_url  → signierte Upload-Adresse je Datei (Bucket event-images/social-media/), PUT der Datei
  4. media_done        → URLs + Auswahl-Kennung am Eintrag speichern; bei der Bilderstrecke zusätzlich
                          Story-Video (story_url) → Story-Entwurf im Admin (30 Min. nach dem Post);
                          beim Reel wird das Video selbst als Story-Entwurf angelegt (im Wochenplaner)
Veröffentlicht nichts. Freigabe und Übergabe an Postiz bleiben im Admin.
Musik: Track aus social_music (Bucket social-music, rotierend, vom Wochenplaner gewählt); ersatzweise eine Datei\nin scripts/social-media/music/ (mp3/m4a, lizenzfrei). Ohne Track: stumme Tonspur wie bisher.
Hinweis: Das Repo ist öffentlich → keine Secrets oder signierten Adressen ausgeben.
"""
from __future__ import annotations

import glob
import json
import os
import random
import sys
import tempfile
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from render import render  # noqa: E402

BASE = os.environ.get("SUPABASE_URL", "https://dwyhpirtbjfmohcnhdak.supabase.co").rstrip("/")
SECRET = os.environ.get("MARCHA_SOCIAL_RUNNER_SECRET", "")
FN = f"{BASE}/functions/v1/social-week-planner"


def call(body: dict) -> dict:
    req = urllib.request.Request(FN, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "x-marcha-social-secret": SECRET})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read() or b"{}")


def upload(queue_id: str, path: str) -> str:
    name = os.path.basename(path)
    res = call({"action": "media_upload_url", "queue_id": queue_id, "name": name})
    ctype = "video/mp4" if name.endswith(".mp4") else "image/jpeg"
    with open(path, "rb") as f:
        data = f.read()
    req = urllib.request.Request(res["upload_url"], data=data, method="PUT", headers={"Content-Type": ctype})
    with urllib.request.urlopen(req, timeout=120) as r:
        if r.status >= 300:
            raise RuntimeError(f"Upload {name}: HTTP {r.status}")
    return res["public_url"]


def pick_music() -> str | None:
    files = sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "music", "*.m[p4][3a]")))
    return random.choice(files) if files else None


def fetch_music(job: dict, tmp: str) -> tuple[str | None, str]:
    """Musik aus dem Auftrag (Wochenplaner wählt rotierend aus social_music, 17.12.2026) → (Datei, Titel).
    Fehlt sie oder klappt der Download nicht: lokaler Ordner music/ (falls belegt), sonst ohne Ton."""
    music = job.get("music") or {}
    url, title = str(music.get("url") or ""), str(music.get("title") or "")
    if url.startswith("https://"):
        try:
            ext = ".m4a" if url.lower().split("?")[0].endswith(".m4a") else ".mp3"
            path = os.path.join(tmp, "music" + ext)
            req = urllib.request.Request(url, headers={"User-Agent": "Marcha social renderer"})
            with urllib.request.urlopen(req, timeout=60) as r, open(path, "wb") as f:
                f.write(r.read())
            if os.path.getsize(path) > 1000:
                return path, title
        except Exception as e:  # noqa: BLE001
            print(f"  ! Musik nicht ladbar ({title}): {e}", file=sys.stderr)
    local = pick_music()
    return local, (os.path.splitext(os.path.basename(local))[0] if local else "")


def main() -> int:
    if not SECRET:
        print("MARCHA_SOCIAL_RUNNER_SECRET fehlt.", file=sys.stderr)
        return 1
    jobs = call({"action": "media_jobs", "force": os.environ.get("MARCHA_MEDIA_FORCE") == "1"}).get("jobs", [])
    print(f"{len(jobs)} Auftrag/Aufträge")
    failed = 0
    for job in jobs:
        qid, kind = job["queue_id"], job.get("kind")
        print(f"- {job.get('slot_key')} ({kind}, {len(job.get('items', []))} Events)")
        try:
            with tempfile.TemporaryDirectory() as tmp:
                is_reel = kind == "reel"
                # Musik fürs Reel und (seit 19.12.2026) fürs Story-Video zur Bilderstrecke – die Bilder selbst bleiben ohne Ton
                music, music_title = fetch_music(job, tmp)
                res = render(job, tmp, music=music, video=is_reel, carousel=not is_reel)
                done = {"action": "media_done", "queue_id": qid, "media_refs": job["media_refs"]}
                if is_reel:
                    done["video_url"] = upload(qid, res["reel"])
                    if music and music_title:
                        done["music_track"] = music_title
                        print(f"  Musik: {music_title}")
                else:
                    done["media_urls"] = [upload(qid, p) for p in res["carousel"]]
                    # Story zur Bilderstrecke (10.12.2026) → Entwurf im Admin: bevorzugt als Video, sonst als Bild
                    story_file = res.get("story_video") or res.get("story_grid")
                    if story_file:
                        done["story_url"] = upload(qid, story_file)
                        if music and music_title and story_file == res.get("story_video"):
                            done["music_track"] = music_title
                            print(f"  Musik (Story-Video): {music_title}")
                out = call(done)
                print(f"  ok: {len(done.get('media_urls', [])) or 1} Datei(en), gespeichert={out.get('ok')}")
        except BaseException as e:  # noqa: BLE001 – auch SystemExit aus render()
            failed += 1
            print(f"  FEHLER: {e}", file=sys.stderr)
            try:
                call({"action": "media_done", "queue_id": qid, "media_refs": "", "error": str(e)[:400]})
            except Exception:  # noqa: BLE001
                pass
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
