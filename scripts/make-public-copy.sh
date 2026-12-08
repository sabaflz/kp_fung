#!/usr/bin/env bash
# Makes a copy of this repository that is safe to publish: the current files
# only (no history), with sign-in emails replaced by placeholders and the
# files that hold meeting notes or interview records left out or emptied.
# It refuses to finish if a real-looking email address is still in the copy.
#
#   bash scripts/make-public-copy.sh /path/to/empty/folder
set -euo pipefail
OUT="${1:?Give the folder to write the copy into}"
mkdir -p "$OUT"
[ -z "$(ls -A "$OUT")" ] || { echo "That folder is not empty: $OUT" >&2; exit 1; }
git archive HEAD | tar -x -C "$OUT"
cd "$OUT"

# Records of people: interview write-ups, and the team's private meeting notes.
rm -f supabase_bet1_interviews.sql docs/final-presentation-roadmap.md
python3 - <<'PY'
import re, io
p = 'supabase_meeting_notes.sql'
s = open(p, encoding='utf-8').read()
i = s.find('insert into public.meeting_notes')
if i != -1:
    s = s[:i].rstrip() + '\n\n-- The team\'s own notes are not part of the public copy.\n'
open(p, 'w', encoding='utf-8').write(s)

# Every address that is not an example becomes a placeholder.
n = 0
def swap(m):
    global n
    a = m.group(0)
    if re.search(r'@(example\.(com|org)|email\.com)$', a, re.I):
        return a
    n += 1
    return f'person{n}@example.com'
import subprocess
files = subprocess.run(['grep', '-rIlE', r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}', '.', '--exclude=package-lock.json'], capture_output=True, text=True).stdout.split()
for f in files:
    t = open(f, encoding='utf-8').read()
    u = re.sub(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}', swap, t)
    if u != t:
        open(f, 'w', encoding='utf-8').write(u)
print(f'{n} addresses replaced')
PY

# The check: nothing that looks like a real address, a key or a token is left.
if grep -rInE '[A-Za-z0-9._%+-]+@(gmail|berkeley|kp|yahoo|outlook|icloud|hotmail)\.' . --exclude=package-lock.json; then
  echo 'A real-looking address is still in the copy.' >&2; exit 1
fi
if grep -rInE 'eyJ[A-Za-z0-9_-]{30,}|service_role[^ ]*=|sk-[A-Za-z0-9]{20,}' . --exclude=package-lock.json --exclude=make-public-copy.sh; then
  echo 'Something that looks like a key is in the copy.' >&2; exit 1
fi
echo "Public copy written to $OUT"
