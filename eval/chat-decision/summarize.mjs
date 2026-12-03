// 평가 결과 요약: node eval/chat-decision/summarize.mjs .claude/hillclimb/chat-decision baseline [v1 ...]
// results.jsonl과 cases.json(정답표)을 합쳐 지표별 정확도와 95% 신뢰구간을 출력한다.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [flow, ...variants] = process.argv.slice(2);
const here = dirname(fileURLToPath(import.meta.url));
const cases = new Map(JSON.parse(readFileSync(join(here, 'cases.json'), 'utf8')).map((c) => [c.id, c]));
const state = JSON.parse(readFileSync(join(flow, '_state.json'), 'utf8'));
const testIds = new Set(state.test_ids ?? []);

// 비율과 정규근사 95% 신뢰구간 반폭
function rate(hits, n) {
  if (n === 0) return '-';
  const p = hits / n;
  const half = 1.96 * Math.sqrt((p * (1 - p)) / n);
  return `${(p * 100).toFixed(0)}% (${hits}/${n}, ±${(half * 100).toFixed(0)})`;
}

for (const variant of variants) {
  const rows = readFileSync(join(flow, variant, 'results.jsonl'), 'utf8')
    .split('\n')
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l))
    .map((r) => ({ ...r, exp: cases.get(r.prompt_id).expected, group: cases.get(r.prompt_id).tags[0] }));
  const count = (pred) => rows.filter(pred).length;
  const metric = (name, pick) => {
    const scored = rows.filter((r) => r.grade[name] != null && pick(r));
    return rate(scored.filter((r) => r.grade[name] === 1).length, scored.length);
  };
  const lat = rows.map((r) => r.latency_s).sort((a, b) => a - b);

  console.log(`\n## ${variant} (${rows.length}개 응답)\n`);
  console.log('| 지표 | 전체 | 학습용 | 시험용 |');
  console.log('|---|---|---|---|');
  for (const [id, label] of [['decision', '판단 정확도'], ['category', '카테고리'], ['priority', '긴급도']]) {
    console.log(`| ${label} | ${metric(id, () => true)} | ${metric(id, (r) => !testIds.has(r.prompt_id))} | ${metric(id, (r) => testIds.has(r.prompt_id))} |`);
  }

  console.log('\n| 세부 지표 | 값 |');
  console.log('|---|---|');
  const faqExp = rows.filter((r) => r.exp.action === 'faq');
  const faqPred = rows.filter((r) => r.predicted.action === 'faq');
  const ok = (r) => r.predicted.action === 'faq' && r.predicted.faq_id === r.exp.faq_id;
  console.log(`| FAQ 재현율 (FAQ가 정답인 문의를 맞는 FAQ로 안내) | ${rate(faqExp.filter(ok).length, faqExp.length)} |`);
  console.log(`| FAQ 정밀도 (FAQ로 안내한 것 중 맞는 안내) | ${rate(faqPred.filter((r) => r.exp.action === 'faq' && ok(r)).length, faqPred.length)} |`);
  const urgExp = rows.filter((r) => r.exp.priority === 'urgent');
  const urgPred = rows.filter((r) => r.predicted.priority === 'urgent');
  console.log(`| 긴급 재현율 (긴급 문의를 긴급으로) | ${rate(urgExp.filter((r) => r.predicted.priority === 'urgent').length, urgExp.length)} |`);
  console.log(`| 긴급 정밀도 (긴급 판정 중 실제 긴급) | ${rate(urgPred.filter((r) => r.exp.priority === 'urgent').length, urgPred.length)} |`);
  const askExp = rows.filter((r) => r.exp.action === 'ask');
  const notAsk = rows.filter((r) => r.exp.action !== 'ask');
  console.log(`| 되묻기 재현율 (되물어야 할 때 되물음) | ${rate(askExp.filter((r) => r.predicted.action === 'ask').length, askExp.length)} |`);
  console.log(`| 불필요한 되묻기 (되물을 필요 없는데 되물음) | ${rate(notAsk.filter((r) => r.predicted.action === 'ask').length, notAsk.length)} |`);
  console.log(`| 응답 시간 중앙값 / 최대 | ${lat[Math.floor(lat.length / 2)]?.toFixed(1)}s / ${lat.at(-1)?.toFixed(1)}s |`);

  console.log('\n| 묶음 | 판단 정확도 |');
  console.log('|---|---|');
  for (const g of ['faq', 'file', 'urgent', 'ask', 'multi']) console.log(`| ${g} | ${metric('decision', (r) => r.group === g)} |`);

  const wrong = rows.filter((r) => r.grade.decision === 0);
  console.log(`\n틀린 판단 ${wrong.length}건 (rep별):`);
  for (const r of wrong) console.log(`- ${r.prompt_id} rep${r.rep}: ${r.explanation.decision}`);
  if (count((r) => r.grade.category === 0)) {
    console.log('\n틀린 카테고리:');
    for (const r of rows.filter((r) => r.grade.category === 0)) console.log(`- ${r.prompt_id} rep${r.rep}: ${r.explanation.category}`);
  }
  if (count((r) => r.grade.priority === 0)) {
    console.log('\n틀린 긴급도:');
    for (const r of rows.filter((r) => r.grade.priority === 0)) console.log(`- ${r.prompt_id} rep${r.rep}: ${r.explanation.priority}`);
  }
}
