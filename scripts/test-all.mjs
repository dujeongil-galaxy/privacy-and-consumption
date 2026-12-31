#!/usr/bin/env node
/* 全量校验入口：站点自身 + 友链卡片 + 故障注入。
 * 推前必须跑这一份（.githooks/pre-push 亦调用它）：全部通过才允许推送，禁止 --no-verify 绕过。
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STEPS = [
  ['站点自身校验', 'scripts/verify-site.mjs', []],
  ['站点校验故障注入', 'scripts/verify-site.mjs', ['--selftest']],
  ['友链区块校验', 'scripts/verify-friendlinks.mjs', []],
  ['友链卡片校验', 'scripts/verify-friend-cards.mjs', []],
];

const failed = [];
for (const [label, script, args] of STEPS) {
  console.log(`\n===== ${label}  (node ${script} ${args.join(' ')})`.trimEnd());
  const r = spawnSync(process.execPath, [script, ...args], { cwd: ROOT, stdio: 'inherit' });
  if (r.status !== 0) failed.push(label);
}

console.log('\n===== 全量结果');
for (const [label] of STEPS) console.log(`${failed.includes(label) ? 'FAIL' : 'PASS'}  ${label}`);
if (failed.length) {
  console.log(`\n${failed.length} 步失败，禁止推送：${failed.join(' / ')}`);
  process.exit(1);
}
console.log('\n全量校验通过。');
