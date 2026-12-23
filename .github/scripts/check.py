"""Fails (red X on GitHub) when a JSON file has a typo or an extra/ item misses a required field.
The app ignores a broken file and keeps the last good copy, so this check is only a warning to you."""
import json, pathlib, sys

bad = []
for p in sorted(pathlib.Path('.').rglob('*.json')):
    if '.git' in p.parts:
        continue
    try:
        data = json.loads(p.read_text(encoding='utf-8'))
    except Exception as e:
        bad.append(f'{p}: not valid JSON: {e}')
        continue
    if p.parts[0] != 'extra':
        continue
    items = data.get('items', []) if isinstance(data, dict) else data
    need = {'words.json': ['word'], 'challenge.json': ['question', 'answer'], 'proverbs.json': ['proverb'],
            'gulcin.json': ['text'], 'learn.json': ['id', 'title'], 'life_skills.json': ['id', 'sorani', 'kurmanji'],
            'sections.json': ['id', 'template', 'title']}.get(p.name, [])
    for i, it in enumerate(items, 1):
        for f in need:
            if not it.get(f):
                bad.append(f'{p} item {i}: "{f}" is missing')
        if p.name == 'words.json' and 'wrong_word' in it:
            right, wrong = str(it.get('word', '')).strip(), str(it['wrong_word']).strip()
            if not wrong or right == wrong:
                bad.append(f'{p} item {i}: wrong_word must be the wrong spelling the game shows now (word = the right one)')
            if ' ' in right or ' ' in wrong or not 3 <= len(right) <= 10:
                bad.append(f'{p} item {i}: to correct a spelling, word and wrong_word must be one word each, word with 3-10 letters')
        if p.name == 'challenge.json':
            a = str(it.get('answer', '')).strip()
            if ' ' in a or not 2 <= len(a) <= 10:
                bad.append(f'{p} item {i}: answer must be one word of 2-10 letters')
for b in bad:
    print('::error::' + b)
print('OK' if not bad else f'{len(bad)} problem(s)')
sys.exit(1 if bad else 0)
