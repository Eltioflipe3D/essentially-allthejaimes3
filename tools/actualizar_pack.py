"""
Genera el pack de packwiz (pack.toml + index.toml + mods/ + config/ + kubejs/) a partir de la
instancia de Prism "yADIREHISON MODS - v2 - main pruebas" (nunca de la "cliente", que es la
personal de Jaime). Ejecutar desde cualquier sitio:

    python tools/actualizar_pack.py

Después: git add -A, git commit, git push. Los clientes y el servidor se actualizan solos al arrancar.
"""
import hashlib
import os
import re
import shutil
import sys
import tomllib

INSTANCES = r"C:\Users\jaime\AppData\Roaming\PrismLauncher\instances"


def buscar_instancia(nombre):
    """Carpeta de la instancia por su nombre en Prism (la carpeta puede llamarse de otra forma)."""
    hits = []
    for d in os.listdir(INSTANCES):
        cfg = os.path.join(INSTANCES, d, "instance.cfg")
        if os.path.isfile(cfg):
            with open(cfg, encoding="utf-8-sig") as fh:
                if any(line.rstrip("\r\n") == f"name={nombre}" for line in fh):
                    hits.append(os.path.join(INSTANCES, d))
    if len(hits) != 1:
        raise SystemExit(f"Esperaba una instancia llamada '{nombre}' y hay {len(hits)}: {hits}")
    return hits[0]


INSTANCE = buscar_instancia("yADIREHISON MODS - v2 - main pruebas")
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MC = os.path.join(INSTANCE, "minecraft")

PACK_NAME = "Essentially All The Jaimes 3"
PACK_AUTHOR = "DuJames"
PACK_VERSION = "1.0.0"

# Mods solo de cliente: el servidor no los instala.
CLIENT_ONLY = ["sodium", "iris", "ImmediatelyFast", "entityculling", "jei-", "AdvancementPlaques",
               "Iceberg", "CraftPresence", "UniLib", "MouseTweaks", "EMIProfessions", "enchdesc"]
# Mods solo de servidor que sí están en la instancia de Prism: los clientes no los instalan.
SERVER_ONLY = ["nomobfarm"]
# Mods que solo lleva el servidor (no están en la instancia de Prism).
SERVER_EXTRA = [
    {"name": "Skin Restorer", "filename": "skinrestorer-2.4.3+1.21-neoforge.jar",
     "download": {"url": "https://cdn.modrinth.com/data/ghrZDhGW/versions/NNAoiEfu/skinrestorer-2.4.3%2B1.21-neoforge.jar",
                  "hash-format": "sha512",
                  "hash": "740b106749a21ab4ebe2a90d8b2d7ddc32cdd547dc225f62606ad05123f6a13d7022d90625d68dca1746b887f799b52a18abc936411b187aa22c614180c2e186"},
     "update": {"modrinth": {"mod-id": "ghrZDhGW", "version": "NNAoiEfu"}}},
]
# Opcionales (la versión patata los quita): cada jugador elige al actualizar. Por defecto, activados.
OPTIONAL = {
    "iris": "Shaders (Iris). Quítalo si tu PC va justo.",
    "journeymap": "Minimapa JourneyMap (ya hay el de FTB Chunks). Consume bastante.",
    "AdvancementPlaques": "Avisos bonitos de logros.",
    "CraftPresence": "Estado de Discord.",
    "EMIProfessions": "Info de profesiones de aldeanos en EMI.",
    "enchdesc": "Descripción de encantamientos en el tooltip.",
}
# Carpetas que se sincronizan además de mods/.
SYNC_DIRS = ["config", "kubejs", "defaultconfigs"]
# No subir: copias de seguridad, cachés y cosas de cada jugador.
EXCLUDE = [r"\.before-", r"shop\.skypoly-original", r"ars_nouveau/search_index/", r"voicechat/username-cache",
           r"voicechat/player-volumes", r"voicechat/category-volumes", r"\.bak$", r"/backups?/", r"\.log$",
           # cosas propias del servidor o con contraseñas: cada máquina tiene la suya
           r"discord_chat_mod", r"resourceful-config-web", r"config/iris\.properties", r"voicechat-server\.properties"]
# Configs que cada jugador puede tocar (se instalan la primera vez y no se pisan después).
PRESERVE = [r"-client\.", r"client\.toml$", r"/client/", r"sodium-options", r"iris\.properties", r"^config/jei/",
            r"voicechat-client", r"MouseTweaks", r"kubejs/config/client"]

MANAGED = ["mods", "resourcepacks", "config", "kubejs", "defaultconfigs"]


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def q(s):
    return '"' + str(s).replace("\\", "\\\\").replace('"', '\\"') + '"'


def limpiar_voicechat(path):
    """Quita el micro, los altavoces y el silencio de Jaime: cada jugador elige los suyos."""
    with open(path, encoding="utf-8") as fh:
        t = fh.read()
    for key, val in {"microphone": "", "speaker": "", "muted": "false", "onboarding_finished": "false"}.items():
        t = re.sub(rf"(?m)^{key}=.*$", f"{key}={val}", t)
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(t)


def matches(name, prefixes):
    return any(name.lower().startswith(p.lower()) for p in prefixes)


def pw_toml(meta, side, option):
    d = meta["download"]
    out = [f"name = {q(meta.get('name', meta['filename']))}", f"filename = {q(meta['filename'])}",
           f"side = {q(side)}", "", "[download]"]
    mode = d.get("mode", "url")
    if mode.startswith("metadata:"):
        out.append(f"mode = {q(mode)}")
    else:
        out.append(f"url = {q(d['url'].replace(' ', '%20'))}")
    out += [f"hash-format = {q(d['hash-format'])}", f"hash = {q(d['hash'])}"]
    if option:
        out += ["", "[option]", "optional = true", "default = true", f"description = {q(option)}"]
    for src, keys in meta.get("update", {}).items():
        out += ["", f"[update.{src}]"]
        for k, v in keys.items():
            out.append(f"{k} = {v if isinstance(v, int) else q(v)}")
    return "\n".join(out) + "\n"


def modrinth_meta(path):
    """Busca un jar en Modrinth por su sha1 para no tener que subirlo al repo."""
    import json
    import urllib.request
    h = hashlib.sha1(open(path, "rb").read()).hexdigest()
    try:
        req = urllib.request.Request(f"https://api.modrinth.com/v2/version_file/{h}?algorithm=sha1",
                                     headers={"User-Agent": "packwiz-pack-builder"})
        v = json.load(urllib.request.urlopen(req, timeout=20))
        f = next(x for x in v["files"] if x["hashes"]["sha1"] == h)
        preq = urllib.request.Request(f"https://api.modrinth.com/v2/project/{v['project_id']}",
                                      headers={"User-Agent": "packwiz-pack-builder"})
        proj = json.load(urllib.request.urlopen(preq, timeout=20))
        return {"name": proj["title"], "filename": f["filename"],
                "download": {"url": f["url"], "hash-format": "sha512", "hash": f["hashes"]["sha512"]},
                "update": {"modrinth": {"mod-id": v["project_id"], "version": v["id"]}}}
    except Exception:
        return None


def main():
    # 1. limpiar lo que gestiona el pack
    for d in MANAGED:
        shutil.rmtree(os.path.join(REPO, d), ignore_errors=True)
    os.makedirs(os.path.join(REPO, "mods"))

    # 2. mods: ficha de Prism si viene de Modrinth/CurseForge, si no el jar tal cual
    metas = {}
    idx = os.path.join(MC, "mods", ".index")
    for f in os.listdir(idx):
        if f.endswith(".pw.toml"):
            with open(os.path.join(idx, f), "rb") as fh:
                m = tomllib.load(fh)
            metas[m["filename"]] = (f, m)
    raw, meta_count = [], 0
    for jar in sorted(os.listdir(os.path.join(MC, "mods"))):
        if not jar.endswith(".jar"):
            continue
        side = "client" if matches(jar, CLIENT_ONLY) else "server" if matches(jar, SERVER_ONLY) else "both"
        option = next((v for k, v in OPTIONAL.items() if jar.lower().startswith(k.lower())), None)
        if jar not in metas:
            m = modrinth_meta(os.path.join(MC, "mods", jar))
            if m:
                metas[jar] = (re.sub(r"[^a-z0-9-]+", "-", m["name"].lower()).strip("-") + ".pw.toml", m)
        if jar in metas:
            name, m = metas[jar]
            with open(os.path.join(REPO, "mods", name), "w", encoding="utf-8", newline="\n") as fh:
                fh.write(pw_toml(m, side, option))
            meta_count += 1
        else:
            shutil.copy2(os.path.join(MC, "mods", jar), os.path.join(REPO, "mods", jar))
            raw.append(jar)

    for m in SERVER_EXTRA:
        name = re.sub(r"[^a-z0-9-]+", "-", m["name"].lower()).strip("-") + ".pw.toml"
        with open(os.path.join(REPO, "mods", name), "w", encoding="utf-8", newline="\n") as fh:
            fh.write(pw_toml(m, "server", None))
        meta_count += 1

    # Resource packs (Mandala's GUI): fichas de Prism, obligatorios en cliente.
    rp_idx = os.path.join(MC, "resourcepacks", ".index")
    if os.path.isdir(rp_idx):
        os.makedirs(os.path.join(REPO, "resourcepacks"), exist_ok=True)
        for f in sorted(os.listdir(rp_idx)):
            if f.endswith(".pw.toml"):
                with open(os.path.join(rp_idx, f), "rb") as fh:
                    m = tomllib.load(fh)
                with open(os.path.join(REPO, "resourcepacks", f), "w", encoding="utf-8", newline="\n") as fh:
                    fh.write(pw_toml(m, "client", None))

    # 3. configs y scripts
    for d in SYNC_DIRS:
        src = os.path.join(MC, d)
        if not os.path.isdir(src):
            continue
        for root, _, files in os.walk(src):
            for f in files:
                rel = os.path.relpath(os.path.join(root, f), MC).replace("\\", "/")
                if any(re.search(p, rel) for p in EXCLUDE):
                    continue
                dst = os.path.join(REPO, rel)
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                shutil.copy2(os.path.join(root, f), dst)
                if f == "voicechat-client.properties":
                    limpiar_voicechat(dst)

    # 4. index.toml
    lines = ['hash-format = "sha256"', ""]
    for d in MANAGED:
        base = os.path.join(REPO, d)
        if not os.path.isdir(base):
            continue
        for root, _, files in os.walk(base):
            for f in sorted(files):
                rel = os.path.relpath(os.path.join(root, f), REPO).replace("\\", "/")
                lines += ["[[files]]", f"file = {q(rel)}", f"hash = {q(sha256(os.path.join(REPO, rel)))}"]
                if rel.endswith(".pw.toml"):
                    lines.append("metafile = true")
                elif any(re.search(p, rel) for p in PRESERVE):
                    lines.append("preserve = true")
                lines.append("")
    with open(os.path.join(REPO, "index.toml"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(lines))

    # 5. pack.toml
    import json
    with open(os.path.join(INSTANCE, "mmc-pack.json"), encoding="utf-8") as fh:
        comps = {c["uid"]: c.get("version") for c in json.load(fh)["components"]}
    pack = f"""name = {q(PACK_NAME)}
author = {q(PACK_AUTHOR)}
version = {q(PACK_VERSION)}
pack-format = "packwiz:1.1.0"

[index]
file = "index.toml"
hash-format = "sha256"
hash = {q(sha256(os.path.join(REPO, "index.toml")))}

[versions]
minecraft = {q(comps["net.minecraft"])}
neoforge = {q(comps["net.neoforged"])}
"""
    with open(os.path.join(REPO, "pack.toml"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(pack)
    print(f"Pack listo: {meta_count} mods por ficha, {len(raw)} jars incluidos tal cual:")
    for j in raw:
        print("   ", j)


if __name__ == "__main__":
    sys.exit(main())
