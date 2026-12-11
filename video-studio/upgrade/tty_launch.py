"""Run a script with stdin reported as a terminal (the recorder pipes stdin, so isatty() would be False)."""
import runpy
import sys


class _TTY:
    def __init__(self, f):
        self._f = f

    def isatty(self):
        return True

    def __getattr__(self, name):
        return getattr(self._f, name)


sys.stdin = _TTY(sys.stdin)
script, sys.argv = sys.argv[1], sys.argv[1:]
sys.path.insert(0, ".")
runpy.run_path(script, run_name="__main__")
