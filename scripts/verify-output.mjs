// Cek keluaran generator: valid secara sintaks dan jumlahnya sama dengan data sumber.
// Bahasa yang tidak terpasang di mesin ini dilewati (SKIP), bukan dianggap gagal.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.argv[2];
if (!root) throw new Error('pakai: node scripts/verify-output.mjs <folder-repo>');
const data = JSON.parse(readFileSync(join(root, 'data/regions.json'), 'utf8'));
const out = join(root, 'output');
const expectProv = data.provinces.length;
const expectReg = data.regencies.length;
const results = [];

const phpExe = process.env.PHP_EXE || 'php';

function run(cmd, args, cwd) {
  try {
    return { ok: true, out: execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim() };
  } catch (e) {
    const missing = e.code === 'ENOENT';
    return { ok: false, missing, out: String(e.stderr || e.message || '').split('\n')[0] };
  }
}

const record = (name, r, expected) => {
  if (r.missing) results.push([name, 'SKIP', 'runtime tidak terpasang']);
  else if (r.ok && r.out === expected) results.push([name, 'LULUS', '']);
  else results.push([name, 'GAGAL', r.out]);
};

// Panggil berkas .bat lewat cmd.exe (Windows menolak spawn .bat langsung dari Node)
function runMaybeBat(cmd, args, cwd) {
  if (/\.(bat|cmd)$/i.test(cmd)) {
    return run('cmd.exe', ['/c', cmd, ...args], cwd);
  }
  return run(cmd, args, cwd);
}

// JSON
const j = JSON.parse(readFileSync(join(out, 'regions.min.json'), 'utf8'));
record('json', { ok: true, out: `${j.provinces.length} ${j.regencies.length}` }, `${expectProv} ${expectReg}`);

// Python
record('python', run('python', ['-c', 'import regions as r; print(len(r.PROVINCES), len(r.REGENCIES))'], out), `${expectProv} ${expectReg}`);

// Ruby
record('ruby', run('ruby', ['-e', "require './regions.rb'; print PROVINCES.size, ' ', REGENCIES.size"], out), `${expectProv} ${expectReg}`);

// PHP
const phpCheck = join(out, '_check.php');
writeFileSync(phpCheck, `<?php\n$r = require __DIR__ . '/regions.php';\necho count($r['provinces']), ' ', count($r['regencies']);\n`, 'utf8');
record('php', runMaybeBat(phpExe, ['_check.php'], out), `${expectProv} ${expectReg}`);

// Go
const goDir = join(out, '_go');
mkdirSync(goDir, { recursive: true });
writeFileSync(join(goDir, 'go.mod'), 'module regions\n\ngo 1.21\n', 'utf8');
writeFileSync(join(goDir, 'regions.go'), readFileSync(join(out, 'regions.go'), 'utf8'), 'utf8');
const go = run('go', ['build', './...'], goDir);
if (go.missing) results.push(['go', 'SKIP', 'runtime tidak terpasang']);
else results.push(['go', go.ok ? 'LULUS' : 'GAGAL', go.ok ? '' : go.out]);

console.log(results.map(([k, s, msg]) => `${s.padEnd(5)} ${k}${msg ? ' -> ' + msg : ''}`).join('\n'));
if (results.some(([, s]) => s === 'GAGAL')) process.exit(1);
