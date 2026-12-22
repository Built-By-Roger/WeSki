import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';

// tools/build_data.py needs numpy and rasterio, so only its _nkey is taken out and run; dkey has its own file.
const run = (names) => JSON.parse(execFileSync('python3', ['-c', `
import ast, json, re, sys
sys.path.insert(0, 'tools')
from run_names import dkey
src = open('tools/build_data.py', encoding='utf-8').read()
keep = [n for n in ast.parse(src).body if getattr(n, 'name', '') == '_nkey']
env = {'re': re}
exec(compile(ast.Module(body=keep, type_ignores=[]), 'names', 'exec'), env)
print(json.dumps([[dkey(n), env['_nkey'](n)] for n in json.loads(sys.argv[1])]))
`, JSON.stringify(names)], { encoding: 'utf8' }));

describe('run names compared by the map build', () => {
  it('keeps names in other alphabets apart', () => {
    for (const names of [['Шилигарник 1', 'Чалин валог 1', 'Плато 1'], ['ガーデン', 'カーテン', '第1ゲレンデ', '第1コース'], ['레드 파라다이스', '골드 1', '실버 1'], ['კუდები 1', 'სოლი 1']]) {
      const keys = run(names);
      expect(new Set(keys.map((k) => k[0])).size).toBe(names.length);
      expect(new Set(keys.map((k) => k[1])).size).toBe(names.length);
      expect(keys.flat().every(Boolean)).toBe(true);
    }
  });
  it('still reads the small spelling differences of Latin names as one', () => {
    const [a, b, c, d, e, f] = run(['Émile Allais', 'Emile Allais', 'Les Ours', 'Ours', 'St. Anton', 'Saint Anton']).map((k) => k[0]);
    expect([a, c, e]).toEqual([b, d, f]);
  });
});
