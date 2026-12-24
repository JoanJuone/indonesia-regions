// Generator: data/regions.json -> keluaran untuk beberapa bahasa
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2];
if (!root) throw new Error('pakai: node scripts/generate.mjs <folder-repo>');
const data = JSON.parse(readFileSync(join(root, 'data/regions.json'), 'utf8'));
const districts = JSON.parse(readFileSync(join(root, 'data/districts.json'), 'utf8'));
const outDir = join(root, 'output');
mkdirSync(outDir, { recursive: true });

const meta = {
  name: data.source.name,
  upstream: data.source.upstream,
  license: data.source.license,
  retrievedAt: data.source.retrievedAt,
};
const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

// ---------- JSON ----------
writeFileSync(join(outDir, 'regions.min.json'), JSON.stringify({
  source: meta,
  provinces: data.provinces,
  regencies: data.regencies,
}));

// ---------- PHP ----------
const phpHeader = `<?php\n// Generated from data/regions.json. Do not edit by hand.\n// Source: ${esc(meta.name)} (${meta.upstream})\n\nreturn [\n  'source' => [\n    'name' => '${esc(meta.name)}',\n    'upstream' => '${esc(meta.upstream)}',\n    'license' => '${esc(meta.license)}',\n    'retrievedAt' => '${esc(meta.retrievedAt)}',\n  ],\n  'provinces' => [\n`;
const phpProvinces = data.provinces.map((p) => `    '${p.code}' => '${esc(p.name)}',`).join('\n');
const phpRegencies = data.regencies
  .map((r) => `    '${r.code}' => ['name' => '${esc(r.name)}', 'province' => '${r.provinceCode}', 'type' => '${r.type}'],`)
  .join('\n');
writeFileSync(join(outDir, 'regions.php'), `${phpHeader}${phpProvinces}\n  ],\n  'regencies' => [\n${phpRegencies}\n  ],\n];\n`);

// ---------- Python ----------
const pyHeader = `# Generated from data/regions.json. Do not edit by hand.\n# Source: ${meta.name} (${meta.upstream})\n\n`;
const pySource = `SOURCE = {\n${Object.entries(meta).map(([k, v]) => `    '${k}': ${JSON.stringify(v)},`).join('\n')}\n}\n\n`;
const pyProvinces = `PROVINCES = {\n${data.provinces.map((p) => `    '${p.code}': ${JSON.stringify(p.name)},`).join('\n')}\n}\n\n`;
const pyRegencies = `REGENCIES = {\n${data.regencies.map((r) => `    '${r.code}': (${JSON.stringify(r.name)}, '${r.provinceCode}', '${r.type}'),`).join('\n')}\n}\n`;
writeFileSync(join(outDir, 'regions.py'), `${pyHeader}${pySource}${pyProvinces}${pyRegencies}`);

// ---------- Ruby ----------
const rbHeader = `# Generated from data/regions.json. Do not edit by hand.\n# Source: ${meta.name} (${meta.upstream})\n\n`;
const rbSource = `SOURCE = { name: ${JSON.stringify(meta.name)}, upstream: ${JSON.stringify(meta.upstream)}, license: ${JSON.stringify(meta.license)}, retrieved_at: ${JSON.stringify(meta.retrievedAt)} }.freeze\n\n`;
const rbProvinces = `PROVINCES = {\n${data.provinces.map((p) => `  '${p.code}' => ${JSON.stringify(p.name)},`).join('\n')}\n}.freeze\n\n`;
const rbRegencies = `REGENCIES = {\n${data.regencies.map((r) => `  '${r.code}' => { name: ${JSON.stringify(r.name)}, province: '${r.provinceCode}', type: '${r.type}' },`).join('\n')}\n}.freeze\n`;
writeFileSync(join(outDir, 'regions.rb'), `${rbHeader}${rbSource}${rbProvinces}${rbRegencies}`);

// ---------- Go ----------
const goHeader = `// Code generated from data/regions.json. DO NOT EDIT.\n// Source: ${meta.name} (${meta.upstream})\n\npackage regions\n\n`;
const goSource = `var Source = map[string]string{\n\t"name":        ${JSON.stringify(meta.name)},\n\t"upstream":    ${JSON.stringify(meta.upstream)},\n\t"license":     ${JSON.stringify(meta.license)},\n\t"retrievedAt": ${JSON.stringify(meta.retrievedAt)},\n}\n\n`;
const goProvinces = `var Provinces = map[string]string{\n${data.provinces.map((p) => `\t"${p.code}": ${JSON.stringify(p.name)},`).join('\n')}\n}\n\n`;
const goRegencies = `type Regency struct {\n\tName     string\n\tProvince string\n\tType     string\n}\n\nvar Regencies = map[string]Regency{\n${data.regencies.map((r) => `\t"${r.code}": {Name: ${JSON.stringify(r.name)}, Province: "${r.provinceCode}", Type: "${r.type}"},`).join('\n')}\n}\n`;
writeFileSync(join(outDir, 'regions.go'), `${goHeader}${goSource}${goProvinces}${goRegencies}`);

// ---------- Java ----------
const javaHeader = `// Code generated from data/regions.json. DO NOT EDIT.\n// Source: ${meta.name} (${meta.upstream})\npackage id.regions;\n\nimport java.util.HashMap;\nimport java.util.Map;\n\npublic final class Regions {\n  private Regions() {}\n\n`;
const javaProvinces = `  public static final Map<String, String> PROVINCES = new HashMap<>();\n\n  public record Regency(String name, String province, String type) {}\n\n  public static final Map<String, Regency> REGENCIES = new HashMap<>();\n\n  static {\n${data.provinces.map((p) => `    PROVINCES.put("${p.code}", ${JSON.stringify(p.name)});`).join('\n')}\n\n${data.regencies.map((r) => `    REGENCIES.put("${r.code}", new Regency(${JSON.stringify(r.name)}, "${r.provinceCode}", "${r.type}"));`).join('\n')}\n  }\n}\n`;
writeFileSync(join(outDir, 'Regions.java'), `${javaHeader}${javaProvinces}`);

// ---------- Dart ----------
const dartHeader = `// Generated from data/regions.json. Do not edit by hand.\n// Source: ${meta.name} (${meta.upstream})\n\n`;
const dartProvinces = `const Map<String, String> provinces = {\n${data.provinces.map((p) => `  '${p.code}': ${JSON.stringify(p.name)},`).join('\n')}\n};\n\n`;
const dartClass = `class Regency {\n  final String name;\n  final String province;\n  final String type;\n  const Regency(this.name, this.province, this.type);\n}\n\n`;
const dartRegencies = `const Map<String, Regency> regencies = {\n${data.regencies.map((r) => `  '${r.code}': Regency(${JSON.stringify(r.name)}, '${r.provinceCode}', '${r.type}'),`).join('\n')}\n};\n`;
writeFileSync(join(outDir, 'regions.dart'), `${dartHeader}${dartProvinces}${dartClass}${dartRegencies}`);

// ---------- SQL ----------
const sqlHeader = `-- Generated from data/regions.json. Do not edit by hand.\n-- Source: ${meta.name} (${meta.upstream})\n\nCREATE TABLE IF NOT EXISTS provinces (\n  code CHAR(2) PRIMARY KEY,\n  name VARCHAR(64) NOT NULL\n);\n\nCREATE TABLE IF NOT EXISTS regencies (\n  code CHAR(4) PRIMARY KEY,\n  province_code CHAR(2) NOT NULL REFERENCES provinces(code),\n  name VARCHAR(96) NOT NULL,\n  type VARCHAR(12) NOT NULL CHECK (type IN ('kabupaten','kota'))\n);\n\n`;
const sqlBody = data.provinces.map((p) => `INSERT INTO provinces (code, name) VALUES ('${p.code}', '${p.name.replace(/'/g, "''")}');`).join('\n') + '\n\n'
  + data.regencies.map((r) => `INSERT INTO regencies (code, province_code, name, type) VALUES ('${r.code}', '${r.provinceCode}', '${r.name.replace(/'/g, "''")}', '${r.type}');`).join('\n') + '\n';
writeFileSync(join(outDir, 'regions.sql'), `${sqlHeader}${sqlBody}`);

// ---------- Kecamatan: JSON, CSV, SQL ----------
writeFileSync(join(outDir, 'districts.min.json'), JSON.stringify({ source: meta, districts }));

const csv = (s) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
writeFileSync(join(outDir, 'districts.csv'), `code,regency_code,name\n${districts.map((d) => `${d.code},${d.regencyCode},${csv(d.name)}`).join('\n')}\n`);

const sqlDistrictHeader = `-- Generated from data/districts.json. Do not edit by hand.\n-- Source: ${meta.name} (${meta.upstream})\n-- Load regions.sql first.\n\nCREATE TABLE IF NOT EXISTS districts (\n  code CHAR(6) PRIMARY KEY,\n  regency_code CHAR(4) NOT NULL REFERENCES regencies(code),\n  name VARCHAR(96) NOT NULL\n);\n\n`;
writeFileSync(join(outDir, 'districts.sql'), sqlDistrictHeader
  + districts.map((d) => `INSERT INTO districts (code, regency_code, name) VALUES ('${d.code}', '${d.regencyCode}', '${d.name.replace(/'/g, "''")}');`).join('\n') + '\n');

console.log('output:', ['regions.min.json', 'regions.php', 'regions.py', 'regions.rb', 'regions.go', 'Regions.java', 'regions.dart', 'regions.sql', 'districts.min.json', 'districts.csv', 'districts.sql'].join(', '));
