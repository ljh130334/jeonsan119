// cases.json(정답표)을 사람이 검토하기 쉬운 cases.md로 변환: node eval/chat-decision/make-cases-md.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const cases = JSON.parse(readFileSync(join(here, 'cases.json'), 'utf8'));
const ACTION = { faq: 'FAQ 안내', file: '접수 제안', ask: '되묻기' };
const CATEGORY = { network: '네트워크', hardware: '하드웨어', software: '소프트웨어', account: '계정·권한', etc: '기타' };
const PRIORITY = { urgent: '긴급', normal: '일반' };
// supabase/seed.sql의 FAQ 순서(id)와 같아야 함
const FAQ = ['', '비밀번호 잊음', '인터넷 갑자기 안 됨', '프린터 인쇄 안 됨', '한글 실행 안 됨', 'VPN 접속 안 됨', '와이파이 끊김', '공유폴더 접속 안 됨', '모니터 화면 안 나옴', '키보드·마우스 작동 안 함', 'PC 느림', '프린터 용지 걸림', '전자결재 화면 깨짐', '계정 잠김', '빔프로젝터 화면 안 나옴'];
const GROUPS = { faq: 'FAQ 안내가 정답', file: '접수 제안(일반)이 정답', urgent: '접수 제안(긴급)이 정답', ask: '되묻기가 정답', multi: '이어지는 대화(마지막 답변을 채점)' };

let out = `# 챗봇 판단 시험 문의 (${cases.length}개)

## 정답을 정한 기준

- **FAQ 안내:** 등록된 FAQ와 같은 문제이고, 직원이 FAQ의 조치를 이미 해 봤다고 말하지 않은 경우
- **접수 제안:** FAQ로 해결할 수 없는 요청(설치, 계정 발급, 교체, 이전, 권한 추가), FAQ와 다른 증상, FAQ 조치를 이미 해 본 경우
- **긴급:** 업무 중단, 여러 사람 영향, 임박한 일정, 직원이 급하다고 밝힌 경우. FAQ가 있는 문제여도 긴급이면 바로 접수 제안
- **되묻기:** 무엇이 문제인지 전혀 알 수 없는 경우만. 되묻기 문의는 카테고리·긴급도를 채점하지 않음
- **카테고리:** 회의실 장비, 전화기, PC 이설 등 기기 관련 문의는 하드웨어

`;
for (const [group, title] of Object.entries(GROUPS)) {
  out += `## ${title}\n\n| id | 문의 | 정답 행동 | FAQ | 카테고리 | 긴급도 |\n|---|---|---|---|---|---|\n`;
  for (const c of cases.filter((c) => c.tags[0] === group)) {
    const e = c.expected;
    const text = c.messages
      .map((m, i) => (c.messages.length > 1 ? (i % 2 ? '🤖 ' : '👤 ') : '') + m.replace(/\|/g, '\\|'))
      .join('<br>');
    out += `| ${c.id} | ${text} | ${ACTION[e.action]} | ${e.faq_id ? `${e.faq_id}. ${FAQ[e.faq_id]}` : '-'} | ${CATEGORY[e.category] ?? '-'} | ${PRIORITY[e.priority] ?? '-'} |\n`;
  }
  out += '\n';
}
writeFileSync(join(here, 'cases.md'), out);
