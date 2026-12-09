<div align="center">

<img src="src/app/icon.svg" width="72" alt="전산119 로고" />

# 전산119

**AI 챗봇이 1차 응대하고 자동으로 분류·배정하는 기관 내부 IT 헬프데스크**

건국대학교 컴퓨터공학부 졸업프로젝트2 (2026-2학기) 결과물

[서비스 바로가기](https://jeonsan119.netlify.app/) · 1인 개발, 한 학기 16주

![Next.js](https://img.shields.io/badge/Next.js_16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![Claude](https://img.shields.io/badge/Claude_Haiku_5.5-D97757?logo=anthropic&logoColor=white)
![Netlify](https://img.shields.io/badge/Netlify-00C7B7?logo=netlify&logoColor=white)

</div>

<p align="center">
  <img src="docs/images/chat.png" width="49%" alt="직원 챗봇 화면" />
  <img src="docs/images/board.png" width="49%" alt="관리자 칸반보드 화면" />
</p>

## 목차

1. [프로젝트 소개](#프로젝트-소개)
2. [주요 기능](#주요-기능)
3. [화면 구성](#화면-구성)
4. [반응형 지원](#반응형-지원)
5. [시스템 구조](#시스템-구조)
6. [AI 설계](#ai-설계)
7. [데이터 모델과 권한](#데이터-모델과-권한)
8. [기술 스택](#기술-스택)
9. [디렉터리 구조](#디렉터리-구조)
10. [실행 방법](#실행-방법)
11. [한계와 향후 과제](#한계와-향후-과제)
12. [프로젝트 정보](#프로젝트-정보)

## 프로젝트 소개

### 배경

기관 내부의 전산 문의는 "인터넷이 안 돼요", "프린터가 안 돼요", "비밀번호를 잊었어요"처럼 짧고 반복적인 경우가 많습니다. 이런 문의가 전화나 메신저로 담당자 개인에게 몰리면 다음 문제가 생깁니다.

- 문의 기록이 남지 않아 같은 문제가 반복돼도 파악하기 어렵습니다.
- 누가 어떤 문의를 처리하고 있는지, 어디까지 진행됐는지 공유되지 않습니다.
- 문의를 분야별로 나누고 담당자를 정하는 일을 사람이 매번 직접 합니다.

### 해결 방법

전산119는 **문의 접수부터 처리 완료까지의 흐름을 하나의 시스템으로 묶습니다.**

| 사용자 | 하는 일 |
| --- | --- |
| 직원 | 챗봇에 평소 말투로 문의합니다. 자주 묻는 문제는 그 자리에서 해결 방법을 받고, 나머지는 확인 후 접수합니다. |
| AI | 문의를 읽고 되묻기·FAQ 안내·접수 제안 중 하나를 고르며, 카테고리와 긴급도를 분류하고 제목과 요약을 만듭니다. |
| 시스템 | 카테고리에 따라 담당자를 자동 배정하고, 처리 시작·완료 시각을 기록합니다. |
| 전산 담당자 | 칸반보드에서 티켓을 처리하고 통계 대시보드로 현황을 봅니다. |

## 주요 기능

### 1. AI 챗봇 민원창구 (직원)

- **자연어 문의:** 정해진 양식 없이 평소 말투로 문의합니다.
- **FAQ 1차 응대:** FAQ에 해당하는 문의는 등록된 해결 방법을 바로 안내하고 `해결됐어요` / `해결 안 됐어요`로 결과를 받습니다.
- **되묻기:** "컴퓨터가 이상해요"처럼 무엇이 문제인지 알 수 없을 때만 꼭 필요한 질문을 하나 합니다. 앞선 대화 맥락을 이어서 판단합니다.
- **접수 전 확인:** AI는 접수를 제안만 하고, 직원이 `접수하기`를 눌러야 티켓이 만들어집니다.
- **접수증:** 접수번호(예: `#0016`), 분류, 긴급도, 배정된 담당자를 바로 보여 줍니다.

### 2. AI 자동분류와 자동 배정

- 카테고리 5종: 네트워크 / 하드웨어 / 소프트웨어 / 계정·권한 / 기타
- 우선순위 2종: 긴급 / 일반 (업무 중단, 여러 사람 영향, 임박한 일정 등 실제 긴급성으로 판단)
- 30자 이내 제목과 담당자용 한 문장 요약 자동 생성
- 카테고리별 고정 담당자를 **DB 트리거**가 배정

### 3. 칸반보드 (전산 담당자)

- 접수 → 처리중 → 완료를 드래그앤드롭으로 이동합니다.
- 카테고리·담당자 필터를 제공합니다.
- 티켓 상세 패널에서 원문 문의, AI 요약, 챗봇 대화 기록을 확인하고 담당자 재배정과 처리 메모를 남깁니다.
- 처리 시작·완료 시각은 상태 변경 시 DB가 자동 기록합니다.
- 저장에 실패하면 카드 위치를 되돌리고 안내합니다.

### 4. 통계 대시보드 (전산 담당자)

- 총 티켓 수, 상태별 건수, 처리율, 미처리 긴급 건수
- 카테고리별 분포 차트
- 평균 처리시간 (`완료 시각 - 접수 시각`)

### 5. 그 밖의 화면

- **내 문의:** 직원이 자신의 문의 목록과 진행 상황, 담당자, 경과 시간을 확인합니다.
- **FAQ:** 자주 묻는 질문과 해결 방법을 카테고리별로 직접 찾아봅니다.
- **로그인:** 이메일·비밀번호 로그인, 역할(직원/전산 담당자)에 따라 첫 화면이 나뉩니다.
- **오류 처리:** 데이터 불러오기 실패 시 다시 시도, 한국어 404·오류 화면을 제공합니다.

## 화면 구성

| 경로 | 사용자 | 내용 |
| --- | --- | --- |
| `/login` | 공통 | 로그인 |
| `/chat` | 직원 | AI 챗봇 |
| `/my-tickets` | 직원 | 내 문의 목록·진행 상황 |
| `/faq` | 직원 | 자주 묻는 질문과 해결 방법 |
| `/admin/board` | 전산 담당자 | 칸반보드 + 티켓 상세 패널 |
| `/admin/stats` | 전산 담당자 | 통계 대시보드 |

<table>
  <tr>
    <td width="50%"><b>로그인</b><br /><img src="docs/images/login.png" alt="로그인 화면" /></td>
    <td width="50%"><b>챗봇: 되묻기 후 접수 확인</b><br /><img src="docs/images/chat.png" alt="챗봇 화면" /></td>
  </tr>
  <tr>
    <td><b>챗봇: 접수 완료</b><br /><img src="docs/images/chat-receipt.png" alt="접수증 화면" /></td>
    <td><b>내 문의</b><br /><img src="docs/images/my-tickets.png" alt="내 문의 화면" /></td>
  </tr>
  <tr>
    <td><b>FAQ</b><br /><img src="docs/images/faq.png" alt="FAQ 화면" /></td>
    <td><b>칸반보드와 티켓 상세 패널</b><br /><img src="docs/images/board.png" alt="칸반보드 화면" /></td>
  </tr>
  <tr>
    <td colspan="2"><b>통계 대시보드</b><br /><img src="docs/images/stats.png" alt="통계 대시보드 화면" /></td>
  </tr>
</table>

## 반응형 지원

관리자 화면은 넓은 화면에서 쓰는 업무 도구이므로 **데스크톱 우선**으로 설계했고, 직원 화면은 휴대폰에서도 문의할 수 있도록 **모바일 폭까지 대응**합니다.

| 구분 | 데스크톱 | 모바일 |
| --- | --- | --- |
| 내비게이션 | 상단 헤더 메뉴 | 하단 탭바 (아이콘 + 라벨, 아이폰 하단 안전 영역 반영) |
| 챗봇 | 가운데 정렬된 대화 영역 | 화면 폭에 맞춘 말풍선, 입력창은 탭바 바로 위에 고정 |
| 칸반보드 | 3열 보드 + 상세 패널 | 열 단위로 넘기는 가로 스크롤 보드, **길게 눌러 드래그** (스크롤과 드래그 구분) |
| 통계 | 숫자 카드 4열, 차트 여러 열 배치 | 숫자 카드 2열, 차트는 한 열로 쌓아 가로 넘침 없이 표시 |

<p align="center">
  <img src="docs/images/mobile-chat.png" width="24%" alt="모바일 챗봇" />
  <img src="docs/images/mobile-my-tickets.png" width="24%" alt="모바일 내 문의" />
  <img src="docs/images/mobile-board.png" width="24%" alt="모바일 칸반보드" />
  <img src="docs/images/mobile-stats.png" width="24%" alt="모바일 통계" />
</p>

## 시스템 구조

별도 백엔드 서버 없이 **Next.js + Supabase** 하나의 저장소로 구성했습니다. AI 호출만 Next.js Route Handler에서 처리해 API 키가 브라우저에 노출되지 않게 했습니다.

```mermaid
flowchart LR
    subgraph Browser["브라우저"]
        UI["Next.js 화면<br/>(React, Zustand)"]
        API["src/lib/api.ts<br/>데이터 접근 단일 창구"]
        UI --> API
    end

    subgraph Netlify
        Route["/api/chat<br/>Route Handler"]
    end

    subgraph Supabase
        Auth["Auth<br/>로그인·세션"]
        DB[("PostgreSQL<br/>RLS + 트리거")]
    end

    Claude["Claude Haiku 5.5"]

    API -- "로그인, 조회, 접수, 상태 변경" --> Auth
    API -- "사용자 토큰으로 요청" --> DB
    API -- "대화 + 토큰" --> Route
    Route -- "토큰 검증, FAQ 조회" --> DB
    Route -- "API 키는 서버에만" --> Claude
```

- 화면 컴포넌트는 Supabase를 직접 호출하지 않고 모두 `src/lib/api.ts`의 함수를 거칩니다.
- 데이터 접근 권한은 화면이 아니라 **DB의 RLS 정책**이 최종적으로 판단합니다.
- 담당자 배정과 처리 시각 기록 같은 업무 규칙은 **DB 트리거**에 두어, 화면 코드와 관계없이 항상 같은 규칙이 적용됩니다.

## AI 설계

### 한 번의 호출로 응대와 분류를 함께

챗봇의 매 응답마다 Claude Haiku 5.5를 한 번 호출합니다. AI는 FAQ 목록과 지금까지의 대화를 받아, 아래 형식의 JSON을 돌려줍니다. 응답 형식은 JSON 스키마(Structured Outputs)로 고정해 파싱 오류가 나지 않게 했습니다.

```ts
interface AiResult {
  needs_clarification: boolean; // 되묻기가 필요한가
  resolved_by_faq: boolean;     // FAQ로 해결되는가
  faq_id: number | null;
  reply: string;                // 직원에게 보여 줄 문장
  category: TicketCategory;
  priority: TicketPriority;
  title: string;                // 30자 이내
  summary: string;              // 담당자용 한 문장 요약
}
```

### 대화 흐름

```mermaid
flowchart TD
    Q["직원 문의"] --> AI{"AI 판단"}
    AI -- "무엇이 문제인지 모름" --> Ask["되묻기 (최대 2회)"]
    Ask --> Q
    AI -- "FAQ와 같은 문제" --> FAQ["등록된 해결 방법 안내"]
    FAQ -- "해결됐어요" --> End["종료 (티켓 없음)"]
    FAQ -- "해결 안 됐어요" --> Confirm
    AI -- "그 외 또는 긴급" --> Confirm["담당자에게 접수할까요?"]
    Confirm -- "접수하기" --> Ticket["티켓 생성<br/>DB 트리거가 담당자 배정"]
    Confirm -- "접수 안 할게요" --> End
```

### AI가 틀릴 수 있다는 전제의 안전장치

AI의 판단은 **제안**으로 받고, 최종 규칙은 서버 코드와 DB, 그리고 직원이 정하도록 역할을 나눴습니다.

| 위험 | 대응 |
| --- | --- |
| AI가 해결 방법을 지어냄 | AI는 FAQ 번호만 고르고, 화면에는 **등록된 FAQ 원문**을 그대로 보여 줍니다. |
| 잘못된 자동 접수 | AI는 접수를 제안만 하며, 직원이 `접수하기`를 눌러야 티켓이 생성됩니다. |
| 담당자 배정 오류 | 배정은 AI가 아니라 카테고리 기준의 DB 트리거가 결정합니다. |
| 긴급 문의 지연 | 긴급으로 분류되면 서버가 되묻기와 FAQ 안내를 막고 바로 접수를 제안합니다. |
| 과도한 되묻기 | 되묻기는 최대 2회, FAQ 안내는 같은 답변을 반복하지 않도록 서버가 제한합니다. |
| 형식이 어긋난 응답 | JSON 스키마로 형식을 고정하고, 응답이 중간에 끊기면 실패로 처리합니다. 제목은 DB 제약(30자)에 맞춰 자릅니다. |
| 대화 속 지시문 (프롬프트 인젝션) | 대화를 별도 태그로 감싸고, 그 안의 지시는 따르지 않도록 명시했습니다. |
| 비정상 입력 | 역할 순서, 메시지 수(최대 7개), 길이(메시지당 2,000자)를 서버에서 검사합니다. |
| API 비용 남용 | 로그인한 사용자의 토큰을 검증한 뒤에만 AI를 호출합니다. 미로그인 요청은 401로 거부합니다. |

### 프롬프트 개선 과정

실제 대화로 시험하며 판단 기준을 구체화했습니다.

- **되묻기가 지나침:** "화면이 안 나와요"처럼 증상이 분명해도 진단 질문을 또 했습니다. "증상을 하나라도 알 수 있으면 더 묻지 않는다", "장소·모델명처럼 담당자가 나중에 확인할 내용은 묻지 않는다"는 기준을 추가했습니다.
- **접수 전 안내 문구:** 접수 전인데 접수한 것처럼 말하거나 추가 정보를 요청하지 않도록, 접수 여부만 묻는 한 문장으로 규칙을 정했습니다.
- **모델 선택:** 매 문의마다 호출되므로 비용과 응답 속도를 기준으로 Claude Haiku 5.5를 골랐습니다.

### 판단 정확도 평가

감으로 판단하지 않도록, 정답을 붙인 시험 문의로 AI 판단을 자동 채점했습니다.

- **시험 문의 72개:** FAQ 안내가 정답 29개, 일반 접수 20개, 긴급 접수 10개, 되묻기 8개, 이어지는 대화 5개 ([정답표](eval/chat-decision/cases.md))
- **채점:** 실제 `/api/chat`을 직원 계정으로 호출해 행동(되묻기·FAQ 안내·접수)과 FAQ 번호, 카테고리, 긴급도를 정답과 비교. 응답이 매번 조금씩 달라질 수 있어 문의마다 2회씩 실행
- **과적합 방지:** 문의를 학습용과 시험용으로 무작위로 나누고, 프롬프트는 학습용 문의의 오답만 보고 수정

평가 결과, FAQ로 해결할 수 있는 문의도 담당자 접수로 넘기는 문제가 드러났습니다. "조금이라도 다르면 FAQ가 아니다"라는 지나치게 엄격한 기준이 원인이어서, "같은 문제면 표현이 달라도 FAQ를 안내하되 요청·다른 증상·이미 해 본 경우는 접수"로 기준을 바꿨습니다.

| 지표 | 개선 전 | 개선 후 |
| --- | --- | --- |
| 판단 정확도 (전체) | 76% | **96%** |
| 판단 정확도 (시험용 문의만) | 79% | **97%** |
| FAQ로 안내해야 할 문의를 맞는 FAQ로 안내 | 45% | **90%** |
| FAQ로 안내한 것 중 맞는 안내 | 100% | 100% |
| 카테고리 / 긴급도 | 100% / 100% | 100% / 100% |
| 응답 시간 중앙값 | 1.9초 | 2.0초 |

FAQ 안내가 늘어나는 동안 잘못된 FAQ 안내나 불필요한 되묻기는 생기지 않았고, 긴급 문의도 모두 긴급으로 분류했습니다. 남은 오답은 "화면이 안 나와요", "집에서 원격 접속이 안 돼요"처럼 어떤 FAQ인지 사람도 판단이 갈릴 수 있는 문의입니다.

```bash
# 평가 다시 실행 (앱을 http://localhost:3119 에서 실행한 상태로)
EVAL_PASSWORD=<직원 계정 비밀번호> node eval/chat-decision/run-eval.mjs --flow .claude/hillclimb/chat-decision --variant v2 --reps 2
node eval/chat-decision/summarize.mjs .claude/hillclimb/chat-decision baseline v1 v2
```

## 데이터 모델과 권한

### 테이블

```mermaid
erDiagram
    profiles ||--o{ tickets : "요청 (requester_id)"
    profiles ||--o{ tickets : "담당 (assignee_id)"
    tickets ||--o{ ticket_notes : "처리 메모"
    profiles ||--o{ ticket_notes : "작성"
    profiles ||--o{ category_assignees : "카테고리 담당"

    profiles {
        uuid id PK
        text name
        text department
        user_role role
    }
    tickets {
        bigint id PK
        text title
        text description
        ticket_category category
        ticket_priority priority
        ticket_status status
        text ai_summary
        jsonb chat_log
        timestamptz created_at
        timestamptz started_at
        timestamptz resolved_at
    }
    ticket_notes {
        bigint id PK
        bigint ticket_id FK
        uuid author_id FK
        text body
    }
    faqs {
        bigint id PK
        ticket_category category
        text question
        text answer
    }
    category_assignees {
        ticket_category category PK
        uuid assignee_id FK
    }
```

### DB 트리거 (업무 규칙)

| 트리거 | 동작 |
| --- | --- |
| `tickets_assign_by_category` | 티켓 생성 시 카테고리별 고정 담당자를 배정 |
| `tickets_set_timestamps` | `처리중`이 되면 시작 시각, `완료`가 되면 완료 시각 기록. 되돌리면 해당 시각 초기화 |

### 행 단위 접근 권한 (RLS)

화면에서 버튼을 숨기는 것과 별개로, DB가 직접 요청을 거부합니다.

| 데이터 | 직원 | 전산 담당자 |
| --- | --- | --- |
| 티켓 조회 | 본인 문의만 | 전체 |
| 티켓 생성 | 본인 명의, `접수` 상태로만 | - |
| 티켓 수정 (상태, 담당자) | 불가 | 가능 |
| 처리 메모 | 조회·작성 불가 (내부용) | 조회, 본인 명의로 작성 |
| FAQ, 프로필 | 조회 | 조회 |
| 카테고리 담당자 표 | 접근 불가 (트리거만 사용) | 접근 불가 (트리거만 사용) |

그 밖의 보안 조치는 다음과 같습니다.

- 회원가입을 꺼서 관리자가 만든 계정만 로그인할 수 있습니다.
- Anthropic API 키는 서버 환경변수에만 두며, 배포된 JS 번들에 키가 포함되지 않았는지 확인했습니다.
- 배포 전 Next.js 보안 업데이트(16.4.5)를 적용했습니다.

## 기술 스택

| 분류 | 사용 기술 | 선택 이유 |
| --- | --- | --- |
| 프레임워크 | Next.js 16 (App Router), React 19, TypeScript | 화면과 서버 API(Route Handler)를 한 프로젝트에서 처리 |
| 스타일 | Tailwind CSS 4, Pretendard | 색상 토큰(`primary`, `coral`, `ink`, `background`)으로 일관된 디자인 유지 |
| 상태 관리 | Zustand | 로그인 상태처럼 작은 전역 상태에 충분히 가벼움 |
| 드래그앤드롭 | dnd-kit | 마우스와 터치(길게 누르기)를 모두 지원 |
| 차트 | Recharts | React 컴포넌트 방식의 차트 |
| DB·인증 | Supabase (PostgreSQL, Auth, RLS) | 별도 서버 없이 인증과 권한 규칙을 DB에서 처리 |
| AI | Claude Haiku 5.5 (`@anthropic-ai/sdk`) | 매 문의마다 호출되므로 낮은 비용과 빠른 응답 |
| 배포 | Netlify | 무료 플랜으로 Next.js 배포 |

## 디렉터리 구조

```
src/
  app/
    login/               # 로그인
    (employee)/          # 직원 화면 (chat, my-tickets, faq)
    admin/               # 전산 담당자 화면 (board, stats)
    api/chat/route.ts    # AI 호출 (서버 전용)
  components/            # 공용 UI (헤더, 로고, 권한 가드, ui/ 기본 요소)
  lib/
    api.ts               # 데이터 접근 함수 (Supabase 호출의 단일 창구)
    supabase.ts          # Supabase 클라이언트
    constants.ts         # 코드값 → 한국어 라벨, 색상 매핑
  store/                 # Zustand 스토어 (로그인 상태)
  types/index.ts         # 도메인 타입 (DB 스키마와 1:1)
eval/chat-decision/      # AI 판단 정확도 평가 (정답표, 실행·요약 스크립트)
supabase/
  migrations/
    001_init.sql         # 테이블, 처리 시각 트리거
    002_rls.sql          # 담당자 자동 배정 트리거, RLS 정책
  seed.sql               # 시연 데이터 (오늘 기준 날짜로 생성)
docs/images/             # README 화면 캡처
```

## 실행 방법

### 1. 준비물

- Node.js 20 이상
- Supabase 프로젝트
- Anthropic API 키

### 2. 데이터베이스 설정

1. Supabase의 Authentication에서 시연 계정을 만듭니다. (`seed.sql`이 이메일로 계정을 찾습니다.)
2. SQL Editor에서 아래 파일을 순서대로 실행합니다.
   1. `supabase/migrations/001_init.sql`
   2. `supabase/migrations/002_rls.sql`
   3. `supabase/seed.sql` (다시 실행하면 데이터를 지우고 오늘 기준 날짜로 새로 넣습니다)

### 3. 환경변수

프로젝트 루트에 `.env.local`을 만듭니다.

```bash
NEXT_PUBLIC_SUPABASE_URL=       # Supabase 프로젝트 URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=  # Supabase anon(public) 키
ANTHROPIC_API_KEY=              # 서버에서만 사용
```

### 4. 실행

```bash
npm install
npm run dev     # 개발 서버 (http://localhost:3000)
npm run build   # 프로덕션 빌드
npm run lint    # 린트
```

### 배포 (Netlify)

빌드 명령 `npm run build`, 배포 폴더 `.next`로 설정하고 위 환경변수 3개를 등록합니다.

> 시연 계정의 비밀번호는 저장소에 공개하지 않습니다.

## 한계와 향후 과제

- **평가 규모:** 시험 문의 72개는 직접 만든 문의입니다. 실제 사용 기록이 쌓이면 실제 문의로 평가 세트를 넓힐 수 있습니다.
- **호출 제한:** 사용자별 챗봇 호출 횟수 제한이 없습니다.
- **분류 수정:** 전산 담당자가 AI가 정한 카테고리·긴급도를 직접 고치는 기능이 없습니다.
- **알림:** 새 티켓 접수나 상태 변경 시 실시간 알림이 없습니다.
- **대화 유지:** 새로고침하면 진행 중이던 챗봇 대화가 사라집니다.
- **스트레치 목표:** SLA 추적, 처리 만족도 평가, 고급 검색
- **데이터:** FAQ와 직원·담당자는 모두 시연용 가상 데이터입니다.

## 프로젝트 정보

이 저장소는 **건국대학교 컴퓨터공학부 졸업프로젝트2** 교과목의 결과물입니다.

| 항목 | 내용 |
|---|---|
| 교과목 | 졸업프로젝트2 (2026학년도 2학기) |
| 소속 | 건국대학교 컴퓨터공학부 |
| 팀명 | 전산119 |
| 프로젝트명 | 전산119: AI 자동분류 챗봇 기반 기관 내부 IT 헬프데스크 시스템 |
| 개발 | 이지현 (1인 개발) |
| 지도교수 | 홍상우 교수 |
| 개발 기간 | 2026년 2학기 (16주) |

ANCHOR 사업으로 운영되는 교과목입니다.
