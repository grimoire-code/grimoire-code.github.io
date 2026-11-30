#!/usr/bin/env python3
"""Publie les documents Markdown du dépôt sur la vitrine.

Usage : python3 .github/scripts/build-docs.py <dossier du site assemblé>

Chaque fichier .md listé dans SECTIONS devient une page HTML sous <site>/documents/,
avec la charte de la vitrine. Les liens entre documents pointent vers leurs pages ;
les liens vers des fichiers publiés sur la vitrine (PDF, vidéo, images) restent locaux ;
les autres pointent vers le dépôt sur GitHub. Dépendance : le module Python « markdown ».
"""
import html
import posixpath
import re
import sys
from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parents[2]
REPO = "https://github.com/grimoire-code/grimoire-code.github.io"
# Fichiers et dossiers que le workflow Pages copie aussi dans le site (chemin dans le dépôt)
PUBLISHED = ("assets/branding/", "assets/prototype/", "assets/teaser.mp4", "presentations/pitch-t7.pdf")

SECTIONS = [
    ("Le projet", [
        ("README.md", "Présentation du dépôt"),
    ]),
    ("Idéation", [
        ("docs/ideation/framing.md", "Cadrage (une page)"),
        ("docs/ideation/One_Pager.md", "Cadrage détaillé"),
        ("docs/ideation/feasibility.md", "Étude de faisabilité"),
    ]),
    ("Preuves terrain", [
        ("docs/ideation/field-evidence/README.md", "Méthode, état et modèle de fiche"),
        ("docs/ideation/field-evidence/00-observation-fondateur.md", "Observation 00"),
    ]),
    ("Recrutement", [
        ("docs/recruitment/job-descriptions/README.md", "Équipe et profils recherchés"),
        ("docs/recruitment/job-descriptions/product-designer.md", "Product designer UI/UX"),
        ("docs/recruitment/job-descriptions/frontend-developer.md", "Développeur·se front-end"),
        ("docs/recruitment/job-descriptions/mobile-developer.md", "Développeur·se mobile"),
        ("docs/recruitment/job-descriptions/backend-developer.md", "Développeur·se back-end"),
        ("docs/recruitment/job-descriptions/data-recommendation-engineer.md", "Ingénieur·e données et recommandation"),
        ("docs/recruitment/job-descriptions/devops-security-engineer.md", "Ingénieur·e DevOps et sécurité"),
    ]),
    ("Soutenance et médias", [
        ("presentations/pitch-t7-notes.md", "Notes d'oral du pitch"),
        ("assets/teaser-src/README.md", "Sources du teaser et du mini-jeu"),
        ("assets/teaser-src/flow-prompts.md", "Prompts vidéo (Google Flow)"),
    ]),
    ("Contribuer", [
        ("AGENTS.md", "Règles de contribution"),
    ]),
]

PAGES = {src: title for _, items in SECTIONS for src, title in items}


def out_path(src):
    """Chemin de la page dans le site, relatif à la racine du site."""
    p = src[len("docs/"):] if src.startswith("docs/") else src
    return "documents/" + p[:-3] + ".html"


def rewrite_link(href, src):
    if re.match(r"^[a-z]+:", href) or href.startswith("#") or href.startswith("//"):
        return href
    path, _, frag = href.partition("#")
    if not path:
        return href
    here = posixpath.dirname(src)
    target = posixpath.normpath(posixpath.join(here, path))
    is_dir = path.endswith("/") or (ROOT / target).is_dir()
    page_dir = posixpath.dirname(out_path(src))
    frag = ("#" + frag) if frag else ""
    if is_dir and (target + "/README.md") in PAGES:
        target = target + "/README.md"
    if target in PAGES:
        return posixpath.relpath(out_path(target), page_dir) + frag
    if not is_dir and any(target == p or target.startswith(p) for p in PUBLISHED):
        return posixpath.relpath(target, page_dir) + frag
    kind = "tree" if is_dir else "blob"
    return f"{REPO}/{kind}/main/{target}{frag}"


CSS = """
:root { --noir:#121212; --papier:#F4F4F0; --hl:#F2E35B; --graphite:#5C5C58; --line:#DDDDD6; }
* { box-sizing:border-box; }
body { margin:0; background:var(--papier); color:#1C1C1A; font:17px/1.65 Inter,system-ui,sans-serif; -webkit-font-smoothing:antialiased; }
header { position:sticky; top:0; z-index:5; background:rgba(18,18,18,.94); backdrop-filter:blur(8px); }
header .in { max-width:1180px; margin:0 auto; padding:0 24px; min-height:60px; display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap; }
.logo { display:inline-flex; align-items:center; gap:2px; font:800 20px 'JetBrains Mono',monospace; color:var(--papier); text-decoration:none; }
.logo .g { background:var(--hl); color:var(--noir); padding:0 3px; margin:0 2px; line-height:1.1; }
.logo .w { margin-left:10px; }
header nav a { color:#C9C9C2; text-decoration:none; font-size:15px; margin-left:18px; }
header nav a:hover { color:var(--papier); }
.layout { max-width:1180px; margin:0 auto; padding:40px 24px 96px; display:grid; grid-template-columns:260px minmax(0,1fr); gap:56px; }
aside { position:sticky; top:84px; align-self:start; max-height:calc(100vh - 100px); overflow:auto; font-size:14.5px; }
aside h2 { font:700 12px 'JetBrains Mono',monospace; letter-spacing:.08em; text-transform:uppercase; color:var(--graphite); margin:22px 0 6px; }
aside h2:first-child { margin-top:0; }
aside a { display:block; color:#2A2A28; text-decoration:none; padding:5px 10px; border-radius:8px; }
aside a:hover { background:#E8E8E1; }
aside a.on { background:var(--hl); color:var(--noir); font-weight:600; }
article { min-width:0; max-width:820px; }
.crumb { font:500 13px 'JetBrains Mono',monospace; color:var(--graphite); margin-bottom:18px; display:flex; flex-wrap:wrap; gap:8px 16px; }
.crumb a { color:var(--graphite); }
article h1, article h2, article h3, article h4 { font-family:'JetBrains Mono',monospace; letter-spacing:-.02em; line-height:1.2; color:var(--noir); }
article h1 { font-size:clamp(30px,4vw,42px); font-weight:800; margin:0 0 24px; }
article h2 { font-size:26px; font-weight:800; margin:48px 0 14px; padding-top:20px; border-top:1px solid var(--line); }
article h3 { font-size:19px; font-weight:700; margin:32px 0 10px; }
article p, article li { text-wrap:pretty; }
article a { color:var(--noir); text-decoration-color:#B8A92A; text-underline-offset:3px; }
article a:hover { background:var(--hl); }
article strong { color:var(--noir); }
article blockquote { margin:22px 0; padding:14px 18px; background:#FFFDF0; border-left:4px solid var(--hl); border-radius:0 10px 10px 0; }
article blockquote p { margin:0; }
article code { font:14px 'JetBrains Mono',monospace; background:#E8E8E1; padding:1px 6px; border-radius:6px; }
article pre { background:var(--noir); color:var(--papier); padding:16px 18px; border-radius:12px; overflow:auto; }
article pre code { background:none; padding:0; color:inherit; }
article img { max-width:100%; height:auto; border-radius:12px; }
article hr { border:0; border-top:1px solid var(--line); margin:40px 0; }
article hr + h2 { border-top:0; padding-top:0; margin-top:0; }
.tbl { overflow-x:auto; margin:20px 0; }
article table { border-collapse:collapse; width:100%; font-size:15px; background:#fff; border-radius:12px; overflow:hidden; }
article th { text-align:left; font:700 12.5px 'JetBrains Mono',monospace; letter-spacing:.04em; text-transform:uppercase; color:var(--graphite); background:#ECECE6; padding:10px 12px; }
article td { padding:10px 12px; border-top:1px solid var(--line); vertical-align:top; }
.foot { margin-top:64px; padding-top:20px; border-top:1px solid var(--line); font-size:14px; color:var(--graphite); display:flex; flex-wrap:wrap; gap:10px 24px; }
.foot a { color:var(--graphite); }
.idx { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:14px; margin:14px 0 8px; }
.idx a { display:block; background:#fff; border:1px solid var(--line); border-radius:14px; padding:16px 18px; text-decoration:none; color:var(--noir); }
.idx a:hover { border-color:var(--noir); background:#fff; }
.idx b { display:block; font-size:16px; }
.idx span { font:500 12.5px 'JetBrains Mono',monospace; color:var(--graphite); }
@media (max-width: 860px) { .layout { grid-template-columns:1fr; gap:24px; } aside { position:static; max-height:none; } }
"""


def shell(title, body, here, active=None):
    rel = lambda p: posixpath.relpath(p, posixpath.dirname(here))
    nav = []
    for name, items in SECTIONS:
        nav.append(f"<h2>{html.escape(name)}</h2>")
        for src, t in items:
            cls = ' class="on"' if src == active else ""
            nav.append(f'<a{cls} href="{rel(out_path(src))}">{html.escape(t)}</a>')
    return f"""<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)} — Grimoire</title>
<link rel="icon" href="{rel('assets/branding/logo.png')}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700;800&display=swap" rel="stylesheet">
<style>{CSS}</style>
</head>
<body>
<header><div class="in">
  <a class="logo" href="{rel('index.html')}" aria-label="Grimoire, retour à la vitrine"><span>[</span><span class="g">g</span><span>]</span><span class="w">grimoire</span></a>
  <nav aria-label="Vitrine"><a href="{rel('index.html')}">Vitrine</a><a href="{rel('documents/index.html')}">Documents</a><a href="{REPO}">Dépôt</a></nav>
</div></header>
<div class="layout">
<aside aria-label="Documents">{''.join(nav)}</aside>
<article>{body}</article>
</div>
</body>
</html>
"""


def render(src):
    text = (ROOT / src).read_text(encoding="utf-8")
    md = markdown.Markdown(extensions=["tables", "fenced_code", "sane_lists", "toc"], extension_configs={"toc": {"permalink": False}})
    body = md.convert(text)
    body = re.sub(r'(href|src)="([^"]+)"', lambda m: f'{m.group(1)}="{html.escape(rewrite_link(html.unescape(m.group(2)), src), quote=True)}"', body)
    body = re.sub(r"<table>", '<div class="tbl"><table>', body).replace("</table>", "</table></div>")
    here = out_path(src)
    crumb = f'<div class="crumb"><a href="{posixpath.relpath("documents/index.html", posixpath.dirname(here))}">Documents</a><span>{html.escape(src)}</span></div>'
    foot = f'<div class="foot"><a href="{REPO}/blob/main/{src}">Voir le fichier sur GitHub</a><a href="{REPO}/commits/main/{src}">Historique</a></div>'
    title = PAGES[src]
    return here, shell(title, crumb + body + foot, here, src)


def index_page():
    here = "documents/index.html"
    parts = ['<h1>Documents du projet</h1>',
             '<p>Tout le dossier de la phase d’idéation, tel qu’il est versionné dans le dépôt. Les pages sont régénérées à chaque mise à jour de la vitrine.</p>']
    for name, items in SECTIONS:
        parts.append(f"<h2>{html.escape(name)}</h2><div class=\"idx\">")
        for src, t in items:
            parts.append(f'<a href="{posixpath.relpath(out_path(src), "documents")}"><b>{html.escape(t)}</b><span>{html.escape(src)}</span></a>')
        parts.append("</div>")
    parts.append('<h2>Autres supports</h2><div class="idx">'
                 '<a href="../presentations/pitch-t7.pdf"><b>Support de soutenance</b><span>presentations/pitch-t7.pdf</span></a>'
                 '<a href="../assets/prototype/dual-view.pdf"><b>Maquette commentée</b><span>assets/prototype/dual-view.pdf</span></a>'
                 '<a href="../assets/teaser.mp4"><b>Teaser vidéo</b><span>assets/teaser.mp4</span></a>'
                 '<a href="https://claude.ai/artifact/XsV6P2SCSiTXQKNwCza4bh"><b>Maquette interactive</b><span>Claude Design</span></a>'
                 '</div>')
    return here, shell("Documents", "".join(parts), here)


def main():
    site = Path(sys.argv[1])
    pages = [render(src) for src in PAGES] + [index_page()]
    for rel, content in pages:
        dest = site / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(content, encoding="utf-8")
    missing = sorted(str(p.relative_to(ROOT)) for p in ROOT.rglob("*.md")
                     if ".git" not in p.parts and str(p.relative_to(ROOT)) not in PAGES)
    print(f"{len(pages)} pages écrites dans {site}/documents")
    if missing:
        print("Non publiés :", ", ".join(missing))


if __name__ == "__main__":
    main()
