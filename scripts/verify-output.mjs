// Cek keluaran generator: valid secara sintaks dan jumlahnya sama dengan data sumber.
// Bahasa yang tidak terpasang di mesin ini dilewati (SKIP), bukan dianggap gagal.
// Dengan --strict (dipakai di CI), SKIP dihitung gagal.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.argv[2];
if (!root) throw new Error('pakai: node scripts/verify-output.mjs <folder-repo> [--strict]');
const strict = process.argv.includes('--strict');
const data = JSON.parse(readFileSync(join(root, 'data/regions.json'), 'utf8'));
const out = join(root, 'output');
const districts = JSON.parse(readFileSync(join(root, 'data/districts.json'), 'utf8'));
const expectProv = data.provinces.length;
const expectReg = data.regencies.length;
const results = [];

const phpExe = process.env.PHP_EXE || 'php';
const dartExe = process.env.DART_EXE || 'dart';
const sqliteExe = process.env.SQLITE_EXE || 'sqlite3';
const goExe = process.env.GO_EXE || 'go';
const javaHome = process.env.JAVA_HOME || '';
const javacExe = javaHome ? join(javaHome, 'bin', process.platform === 'win32' ? 'javac.exe' : 'javac') : 'javac';
const javaExe = javaHome ? join(javaHome, 'bin', process.platform === 'win32' ? 'java.exe' : 'java') : 'java';

function run(cmd, args, cwd) {
  try {
    return { ok: true, out: execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim() };
  } catch (e) {
    return { ok: false, missing: e.code === 'ENOENT', out: String(e.stderr || e.message || '').split('\n')[0] };
  }
}

const record = (name, r, expected) => {
  if (r.missing) results.push([name, 'SKIP', 'runtime tidak terpasang']);
  else if (r.ok && r.out === expected) results.push([name, 'LULUS', '']);
  else results.push([name, 'GAGAL', r.out]);
};

// Windows menolak spawn berkas .bat langsung dari Node
function runMaybeBat(cmd, args, cwd) {
  return /\.(bat|cmd)$/i.test(cmd) ? run('cmd.exe', ['/c', cmd, ...args], cwd) : run(cmd, args, cwd);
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

// Go: build + test
const goDir = join(out, '_go');
rmSync(goDir, { recursive: true, force: true });
mkdirSync(goDir, { recursive: true });
writeFileSync(join(goDir, 'go.mod'), 'module regions\n\ngo 1.21\n', 'utf8');
writeFileSync(join(goDir, 'regions.go'), readFileSync(join(out, 'regions.go'), 'utf8'), 'utf8');
writeFileSync(join(goDir, 'regions_test.go'), `package regions

import "testing"

func TestCounts(t *testing.T) {
	if len(Provinces) != ${expectProv} || len(Regencies) != ${expectReg} {
		t.Fatalf("counts %d %d", len(Provinces), len(Regencies))
	}
}
`, 'utf8');
const go = run(goExe, ['test', './...'], goDir);
if (go.missing) results.push(['go', 'SKIP', 'runtime tidak terpasang']);
else results.push(['go', go.ok ? 'LULUS' : 'GAGAL', go.ok ? '' : go.out]);

// Java: compile + run
const javaDir = join(out, '_java');
rmSync(javaDir, { recursive: true, force: true });
mkdirSync(join(javaDir, 'id', 'regions'), { recursive: true });
writeFileSync(join(javaDir, 'id', 'regions', 'Regions.java'), readFileSync(join(out, 'Regions.java'), 'utf8'), 'utf8');
writeFileSync(join(javaDir, 'id', 'regions', 'Check.java'), `package id.regions;

public final class Check {
  public static void main(String[] args) {
    if (Regions.PROVINCES.size() != ${expectProv} || Regions.REGENCIES.size() != ${expectReg}) {
      throw new IllegalStateException("counts " + Regions.PROVINCES.size() + " " + Regions.REGENCIES.size());
    }
    System.out.println("ok");
  }
}
`, 'utf8');
const javac = run(javacExe, ['-d', 'classes', 'id/regions/Regions.java', 'id/regions/Check.java'], javaDir);
if (javac.missing) results.push(['java', 'SKIP', 'runtime tidak terpasang']);
else if (!javac.ok) results.push(['java', 'GAGAL', javac.out]);
else {
  const javaRun = run(javaExe, ['-cp', 'classes', 'id.regions.Check'], javaDir);
  results.push(['java', javaRun.ok && javaRun.out === 'ok' ? 'LULUS' : 'GAGAL', javaRun.out]);
}

// Dart: jalankan program kecil yang mengimpor hasil generator
const dartDir = join(out, '_dart');
rmSync(dartDir, { recursive: true, force: true });
mkdirSync(dartDir, { recursive: true });
writeFileSync(join(dartDir, 'check.dart'), `import '../regions.dart';

void main() => print('\${provinces.length} \${regencies.length}');
`, 'utf8');
record('dart', runMaybeBat(dartExe, ['run', '_dart/check.dart'], out), `${expectProv} ${expectReg}`);

// SQL: muat ke SQLite di memori dengan foreign key aktif
record('sql', run(sqliteExe, ['-bail', ':memory:',
  'PRAGMA foreign_keys=ON;', '.read regions.sql', '.read districts.sql',
  "SELECT (SELECT count(*) FROM provinces) || ' ' || (SELECT count(*) FROM regencies) || ' ' || (SELECT count(*) FROM districts);",
], out), `${expectProv} ${expectReg} ${districts.length}`);

// Kecamatan: JSON dan CSV
const dj = JSON.parse(readFileSync(join(out, 'districts.min.json'), 'utf8'));
const csvRows = readFileSync(join(out, 'districts.csv'), 'utf8').trim().split(/\r?\n/).length - 1;
record('kecamatan json+csv', { ok: true, out: `${dj.districts.length} ${csvRows}` }, `${districts.length} ${districts.length}`);

console.log(results.map(([k, s, msg]) => `${s.padEnd(5)} ${k}${msg ? ' -> ' + msg : ''}`).join('\n'));
if (results.some(([, s]) => s === 'GAGAL' || (strict && s === 'SKIP'))) process.exit(1);
