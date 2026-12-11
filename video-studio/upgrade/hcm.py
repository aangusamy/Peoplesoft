"""Read definitions straight from the HCM demo export (HR92U052, HCM_52_FULL.XML) through the analyzer's own index."""
import html
import os
import re
import sys

ANALYZER = r"C:/Velu/2026/2Peopelsoft-AI-Upgrade-Analyzer"
HCM = os.path.join(ANALYZER, "source_code", "oracle_demo", "HCM_52_FULL.XML")
sys.path.insert(0, ANALYZER)
import compare_analyzer as ca  # noqa: E402

_IDX = None


def index():
    global _IDX
    if _IDX is None:
        _IDX = ca.load_xml_index(HCM)["entries"]
    return _IDX


def keys(cls):
    return [tuple(k.split("\x1f")[1:]) for k in index() if k.startswith(cls + "\x1f")]


def instance(cls, key):
    """the raw instance text (one App Designer <instance> block)"""
    (c, off, length), *_ = index()[ca._index_key(cls, tuple(key))]
    with open(HCM, "rb") as f:
        f.seek(off)
        return f.read(length).decode("utf-8")


RE_PC = re.compile(r"(<peoplecode_text>)(.*?)(</peoplecode_text>)", re.S)


def pcode(text):
    m = RE_PC.search(text)
    return html.unescape(m.group(2)) if m else ""


def with_pcode(text, code):
    esc = code.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return RE_PC.sub(lambda m: m.group(1) + esc + m.group(3), text, count=1)


def set_oprid(text, oprid, stamp=None):
    text = re.sub(r"<szLastUpdOprId>[^<]*</szLastUpdOprId>", f"<szLastUpdOprId>{oprid}</szLastUpdOprId>", text, count=1)
    if stamp:
        text = re.sub(r"<szLastUpdDttm>[^<]*</szLastUpdDttm>", f"<szLastUpdDttm>{stamp}</szLastUpdDttm>", text, count=1)
    return text


if __name__ == "__main__":
    for k in sys.argv[1:]:
        cls, *key = k.split(".")
        t = instance(cls, key)
        print(f"===== {cls} {key}  oprid={re.search(r'<szLastUpdOprId>([^<]*)', t).group(1)}")
        print(pcode(t) if cls == "PCM" else t[:3000])
