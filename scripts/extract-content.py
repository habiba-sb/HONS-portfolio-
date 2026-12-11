"""Turns the original .txt documents into JSON content files (verbatim, no rewriting).
Usage: python3 scripts/extract-content.py <manifesto.txt> <classes.txt> <course.txt>"""
import json, re, sys
man, cls, course = sys.argv[1:4]
def lines(p): return [l.strip() for l in open(p, encoding='utf-8').read().splitlines()]
def sections(p):
    ls = [l for l in lines(p) if l]
    title, out = ls[0], []
    for l in ls[1:]:
        m = re.match(r'^(\d+)\.\s+(.*)$', l)
        if m: out.append({'n': int(m[1]), 'title': m[2], 'paragraphs': []})
        else: out[-1]['paragraphs'].append(l)
    return {'title': title, 'sections': out}
dump = lambda o, f: json.dump(o, open(f'src/content/{f}', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
dump(sections(man), 'manifesto.json')
dump(sections(cls), 'class-reflections.json')
c = [l for l in lines(course) if l]
dump({'title': c[0], 'paragraphs': c[1:]}, 'final-reflection.json')
