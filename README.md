<div align="center">

# CCC 간사 홈페이지 템플릿

**한국CCC 간사님의 사역과 기도편지를 링크 하나로 전하는 홈페이지**

[![Use this template](https://img.shields.io/badge/Use%20this%20template-2E2622?style=for-the-badge&logo=github&logoColor=white)](https://github.com/GoBeromsu/ccc-staff-homepage/generate)
&nbsp;
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FGoBeromsu%2Fccc-staff-homepage&project-name=ccc-staff-homepage&repository-name=ccc-staff-homepage)
&nbsp;
[예시 보기](https://simjuyeong.vercel.app) · [에이전트 안내](AGENTS.md) · [디자인 기준](docs/DESIGN.md) · [사진 가이드](docs/MEDIA.md)

<img src="docs/preview.jpg" alt="휴대폰에서 본 홈페이지: 소개, 사역 사진, 기도편지 보기, 다크 모드" width="100%">

</div>

SLM, P2C, GSM, VLM, SHINE 어느 부서의 간사님이든 쓸 수 있는 사역 홈페이지 템플릿입니다. 인스타그램 스토리나 카카오톡으로 링크를 받은 사람이 휴대폰으로 열었을 때, 간사님이 누구인지와 어떤 사역을 하는지, 무엇을 위해 기도해 달라는지가 바로 보이도록 만들었습니다.

간사님이 파일을 직접 고치지 않아도 됩니다. AI 에이전트에게 이 저장소 주소를 주면 에이전트가 [AGENTS.md](AGENTS.md)를 읽고, 질문을 하며 간사님의 홈페이지로 바꾸고, 배포까지 돕습니다.

## 시작하기

### 방법 1. AI 에이전트에게 맡기기 (추천)

Claude, ChatGPT, Codex 같은 에이전트에게 아래 문장을 그대로 붙여 넣으세요.

```text
이 템플릿으로 내 CCC 간사 홈페이지를 만들어 줘.
https://github.com/GoBeromsu/ccc-staff-homepage
저장소 전체를 복제해 원본 site/와 scripts/build.mjs를 그대로 사용해 줘. https://simjuyeong.vercel.app 예시의 디자인과 기능을 유지하고 별도 HTML이나 축약판으로 다시 만들지 마.
AGENTS.md에 따라 먼저 인스타그램이나 기도편지 링크처럼 나를 소개할 자료가 있는지 물어봐 줘. 자료가 없으면 대화로 시작하고, 공개할 내용은 나에게 확인한 뒤 배포까지 도와줘. 배포 전 원본 빌드와 모바일·PC, 라이트·다크 모드 검사를 하고 실제 배포 주소에서도 확인해 줘.
```

**처음부터 자기소개를 새로 쓰실 필요는 없어요.** 아래에서 편한 자료 한 가지만 골라 위 문장과 함께 보내세요. 자료가 없다면 이름과 어떤 사역을 하는지부터 이야기해 주세요.

- 인스타그램 프로필이나 사역을 잘 보여 주는 게시물 링크
- 최근 기도편지 링크, PDF 또는 사진
- 간증문, 블로그 글, 기존 홈페이지나 사역 소개 영상 링크

예를 들어 “인스타그램은 사진 분위기만 참고해 주세요. 기도편지는 첫 문단을 소개로 쓰고 싶어요”처럼 알려 주세요. 링크를 열 수 없다면 공개해도 되는 부분만 복사해 보내셔도 됩니다. 자료를 보냈다고 홈페이지에 그대로 공개하지는 않아요.

사진은 나중에 [원본으로 준비](docs/MEDIA.md)해 주세요. 후원 안내가 필요하면 간사번호와 CMS에 표시되는 이름도 그때 확인합니다.

### 방법 2. 템플릿으로 내 저장소 만들고 배포하기

이 저장소는 GitHub 템플릿입니다. 먼저 내 저장소와 사이트를 만들고, 내용은 나중에 바꾸는 방법입니다. 아래 두 길 중 하나를 고르세요.

**2-1. Use this template (GitHub에서 시작)**

1. 위의 **Use this template** 버튼(또는 저장소 오른쪽 위 **Use this template → Create a new repository**)을 누릅니다.
2. 저장소 이름(예: `hong-gildong`)을 정하고 공개(**Public**)로 두고 **Create repository**를 누릅니다. 이 템플릿의 파일이 커밋 기록 없이 깨끗하게 복사됩니다.
3. [vercel.com/new](https://vercel.com/new)에서 GitHub로 로그인하고, 방금 만든 저장소의 **Import → Deploy**를 누릅니다. 설정은 그대로 두면 됩니다.
4. 아래 2-2의 3번부터 이어서 합니다.

**2-2. Deploy with Vercel (Vercel에서 한 번에)**

1. 위의 **Deploy with Vercel** 버튼을 누릅니다.
2. GitHub 계정으로 로그인하고, 저장소 이름(예: `hong-gildong`)을 정해 **Create**를 누릅니다. 내 GitHub에 이 템플릿이 복사되고 Vercel이 바로 배포를 시작합니다.
3. 1분쯤 지나면 `https://<저장소-이름>.vercel.app` 주소가 생깁니다. 이 단계에서는 예시 간사님의 내용이 보입니다.
4. 방법 1의 문장에서 저장소 주소를 **내 저장소 주소**로 바꿔 에이전트에게 붙여 넣습니다. 에이전트가 내 저장소에서 내용을 바꾸고 커밋하면 Vercel이 자동으로 다시 배포합니다.
5. (선택) 내 도메인이 있으면 Vercel 프로젝트의 **Settings → Domains**에서 연결합니다. 주소가 바뀌면 `content/profile.json`의 `site.url`도 함께 바꿉니다.
6. 카카오톡에 주소를 보내 미리보기(사진과 이름)가 내 것으로 나오는지 확인합니다.

빌드 설정은 `vercel.json`에 들어 있어 따로 손댈 것이 없습니다. Vercel 무료(Hobby) 플랜으로 충분합니다.

### 방법 3. 직접 수정하기

```bash
node scripts/build.mjs        # dist/ 에 사이트를 만듭니다 (설치할 패키지 없음)
node scripts/check.mjs        # 빠진 항목, 사진 크기·용량·위치정보, 날짜, 색 대비
npm i -D playwright-core      # 아래 두 명령에 필요 (Chrome 필요)
node scripts/qa.mjs           # 휴대폰·PC, 라이트·다크 실제 화면 검사, qa/ 에 스크린샷
node scripts/assets.mjs       # 아이콘과 링크 미리보기 다시 만들기
```

바꿀 파일은 [AGENTS.md](AGENTS.md#바꾸는-곳과-두는-곳)에, 단계별 절차는 [docs/ONBOARDING.md](docs/ONBOARDING.md)에 있습니다.

## 들어 있는 것

| | |
|---|---|
| **소개** | 프로필 사진, 이름, 직분, 사명 한 줄. 첫 화면 바로 아래에 부서와 사역이 사진 카드로 이어집니다. |
| **부서 사역** | 사역마다 사진 카드를 두고, 누르면 사진 넘기기와 설명, 영상 링크가 열립니다. |
| **한국CCC 소개** | 표어, 비전, 역사, 간사 현황, 네 가지 사역. 모든 간사님이 같은 내용을 씁니다. |
| **부르심 나눔** | 사명 문장과 간증. 첫 문단만 보이고 나머지는 펼쳐서 읽습니다. |
| **기도편지** | 보낸 날짜순으로 쌓이는 타임라인. 편지지를 전체 화면에서 넘기고 확대하며, 글로도 읽을 수 있습니다. |
| **기도제목** | 한 번에 복사하거나 카카오톡으로 공유합니다. 방문자는 기도제목을 사이트 안의 폼으로 남깁니다. |
| **후원 안내** | 정기후원 전화, CMS 신청, 일시후원 계좌 복사 |
| **하단 막대** | 연락(문자·전화·SNS·메일), 기도제목, 후원하기 |
| **그 밖에** | 라이트·다크 모드, 휴대폰 우선 배치, AVIF/WebP 자동 이미지 최적화, 파비콘·앱 아이콘·링크 미리보기, 오프라인에서도 열림 |

## 간사님마다 다른 것, 모두 같은 것

| 간사님마다 다른 것 | 모두 같은 것 |
|---|---|
| 이름, 직분, 부서, 사명, 부르심, 사역, 연락처, 후원 안내, 동역자 팀, 색 (`content/profile.json`) | 한국CCC 소개 (`content/ccc.json`) |
| 프로필·사역 사진, 기도편지, 아이콘 색, 링크 미리보기 | 화면 구조, 모바일 배치, 글꼴, 편지 보기, 검사 기준 |

부서 소개 초안은 `content/departments/`에 있습니다(SLM, P2C, GSM, VLM은 한국CCC 공식 소개, SHINE은 예시 간사님 홈페이지 기준).

## 품질을 지키는 방법

이 템플릿으로 만든 홈페이지가 모두 같은 수준으로 나오도록, 에이전트가 따르는 기준과 자동 검사를 함께 넣었습니다. Anthropic과 OpenAI가 공개한 에이전트 작업 지침을 따랐습니다.

| 장치 | 하는 일 |
|---|---|
| [AGENTS.md](AGENTS.md) | 짧은 지도입니다. 명령, 문서 위치, 지켜야 할 것, 완료 기준만 담습니다. 자세한 절차는 `docs/`에 나눠 두었습니다. |
| [docs/DESIGN.md](docs/DESIGN.md) | 글·구조·색·글꼴 기준, 네 항목 검토 루브릭(전체 인상, 고유함, 완성도, 쓰기 편함), 마감 체크리스트 |
| [docs/MEDIA.md](docs/MEDIA.md) | 사진을 받고, 고르고, 다듬고, 넣고, 화면에서 확인하는 체크리스트 |
| `scripts/check.mjs` | 빠진 항목, 예시 간사 흔적, 작은 사진, 2MB 넘는 사진, 위치정보가 남은 사진, 미래 날짜 편지, 색 대비 4.5:1 |
| `scripts/qa.mjs` | 휴대폰 320·390px과 PC, 라이트·다크에서 실제로 열어 흐린 사진, 가로 넘침, 14px 미만 글자, 깨진 이미지, 콘솔 오류, 창 열고 닫기를 검사 |
| 별도 검토자 | 작업한 에이전트가 스스로 평가하지 않습니다. 다른 에이전트나 간사님이 스크린샷을 루브릭으로 봅니다. |
| `onboarding/progress.json` | 단계별 진행과 근거를 남겨, 대화가 끊겨도 다음 세션이 이어서 합니다. |

참고한 글: Anthropic [Best practices for Claude Code](https://www.anthropic.com/engineering/claude-code-best-practices), [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents), [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps) · OpenAI [Harness engineering](https://openai.com/index/harness-engineering), [Custom instructions with AGENTS.md](https://developers.openai.com/codex/guides/agents-md)

## 디자인 기준

[docs/DESIGN.md](docs/DESIGN.md)에 이 템플릿이 지키는 기준과 사진 가이드, 마감 체크리스트가 있습니다. 요약하면 다음과 같습니다.

- 간사님이 쓴 글은 고치지 않고 배치만 바꿉니다. 같은 정보는 한 번만 보여 줍니다.
- 처음에는 필요한 만큼만 보여 주고 나머지는 눌러서 펼칩니다. 아이콘으로 전해지는 것은 글자로 쓰지 않습니다.
- 색은 간사님 기도편지와 인스타그램에서 고른 밝은 강조색 하나와 형광펜 하나입니다. 무거운 색을 넓게 깔지 않습니다.
- 글꼴은 하나, 글자는 14px 이상입니다. 사진은 실제 현장 사진을 쓰고, 작은 사진을 키우지 않습니다.
- 기도편지는 실제로 보낸 것만 날짜순으로 쌓습니다. 편지 주기는 간사님마다 다릅니다.

## 새 기도편지 올리기

홈페이지를 만든 뒤에는 편지만 올리면 됩니다. 에이전트에게 "이 편지 올려 줘"라고 맡겨도 되고, GitHub 웹사이트에서 직접 올려도 됩니다.

1. `letters` 폴더에서 **Add file → Create new file**을 누릅니다.
2. 파일 이름 칸에 `2027-01/letter.md`처럼 `날짜/letter.md`를 적습니다. 날짜는 `2027-01` 또는 `2027-01-15` 형식이고, 슬래시(`/`)를 치면 폴더가 만들어집니다.
3. 편지 글을 붙여 넣고 **Commit changes**를 누릅니다.
4. 그 폴더에서 **Add file → Upload files**로 편지지 이미지(`01.jpg`, `02.jpg` …)를 올리고 다시 **Commit changes**를 누릅니다.

1분쯤 뒤 새 편지가 타임라인 맨 위에 "최신"으로 올라갑니다.

편지마다 주소가 따로 있습니다(`https://<주소>/letters/2027-01/`). 이 주소를 카카오톡에 보내면 그 편지의 제목과 표지가 미리보기로 뜹니다. 에이전트에게 맡기면 표지와 제목을 가로로 담은 미리보기 카드(`og.jpg`)도 만들어 줍니다. 직접 올렸을 때는 표지가 그대로 미리보기로 쓰입니다.

<details>
<summary><b>letter.md 쓰는 법</b></summary>

```markdown
---
title: 편지 제목
label: 짧은 이름 (예: 두 번째 기도편지)
summary: 카카오톡 미리보기 설명 (선택, 없으면 첫 문단)
---

인사말 문단을 씁니다. 문단 사이에는 빈 줄을 한 줄 둡니다.
강조하고 싶은 말은 **이렇게** 감쌉니다.

## 숫자

- 3주 | 숫자 아래에 들어갈 설명
- 35명 | 숫자 아래에 들어갈 설명

## 소제목

본문 문단을 씁니다.

## 기도제목: 기도 동역을 부탁드립니다

- **기도제목 한 줄** 이어지는 설명
- **기도제목 한 줄** 이어지는 설명
```

- `## 숫자` 칸은 없어도 됩니다. 있으면 편지 위쪽에 숫자 카드로 보입니다.
- `## 기도제목:` 뒤에 쓴 말이 기도제목 묶음의 제목이 됩니다. 이 칸의 항목은 방문자가 한 번에 복사하거나 카카오톡 등으로 공유할 수 있습니다.
- 나머지 `## 소제목`은 편지 본문에 순서대로 들어갑니다.

</details>

## 폴더 구조

```
AGENTS.md                AI 에이전트 안내 (CLAUDE.md가 이 파일을 불러옵니다)
docs/ONBOARDING.md       인터뷰, 필드, 색, 편지, 배포 절차
docs/DESIGN.md           디자인 기준과 마감 체크리스트
docs/MEDIA.md            사진·미디어 체크리스트
onboarding/              진행 기록 템플릿
content/profile.json     간사님 개인 정보와 글
content/ccc.json         한국CCC 공통 소개
content/departments/     부서 소개 초안
letters/<날짜>/           기도편지 (이미지 + letter.md + 미리보기 og.jpg)
site/                    화면 코드, 사진, 아이콘
scripts/build.mjs        사이트 빌드
scripts/check.mjs        내용·파일 검사
scripts/qa.mjs           실제 화면 검사 (휴대폰·PC, 라이트·다크)
scripts/assets.mjs       아이콘·링크 미리보기·편지 미리보기 카드 다시 만들기
```

## 만든 사람과 라이선스

고범수([beomsukoh.com](https://beomsukoh.com))가 심주영 간사님께 선물한 홈페이지를 바탕으로 만들었습니다.

코드는 MIT 라이선스입니다. 글, 사진, 기도편지, 연락처는 각 간사님과 CCC·SHINE의 것이니 템플릿으로 쓸 때는 반드시 내 것으로 바꿔 주세요. 자세한 내용은 [LICENSE](LICENSE)에 있습니다.
