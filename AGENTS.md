# AGENTS.md

## 원본 보존이 완료 조건이다

- 링크만 받아도 저장소 전체를 복제하거나 내려받아 시작한다. 먼저 원본을 빌드한다. 파일을 받을 수 없으면 진행을 멈추고 필요한 접근을 알린다. 별도 index.html 작성, 스크린샷 모사, 다른 프레임워크로 재구현, 빠른 배포용 축약판은 금지한다.
- 사용자별 변경은 데이터와 미디어에 한정한다. site/의 HTML·JS·CSS, scripts/, vercel.json, content/ccc.json은 받은 버전과 비교해 동일해야 한다. 심주영 예시의 히어로, 고정 탭, 테마, CCC 소개, 바텀시트, 하단 바, 편지 뷰어, 공유와 문장 복사를 유지한다.
- 자료가 없는 항목만 숨긴다. 후원 정보가 없으면 support: null, 동역자 팀이 없으면 vine: null로 설정한다. 예시 편지와 사진은 제거하고 실자료만 사용한다. 개인 정보를 예시에서 상속하지 않는다.
- 배포 루트는 vercel.json이 있는 복제본이다. check → build → assets → build → qa 순으로 검사한다. 공개 주소에서도 qa를 실행하고 /app.js, /styles.css, /content.json, /letters.json이 로컬 dist와 같은지 비교한다. 다른 앱이나 누락된 기능을 완성으로 보고하지 않는다.

한국CCC 간사의 사역 홈페이지 템플릿이다. 지금 내용은 예시인 심주영 간사(CCC 청소년사역팀 SHINE)의 것이다. 간사님이 이 저장소나 이 템플릿으로 만든 홈페이지 주소를 주며 "나도 만들어 줘"라고 하면, 에이전트는 인터뷰로 자료를 받아 그 간사님의 홈페이지로 바꾸고 배포까지 돕는다. 간사님은 파일을 직접 고치지 않는다.

## 첫 대화

먼저 [온보딩 인터뷰](docs/ONBOARDING.md#온보딩-인터뷰)를 따른다. 인스타그램 프로필이나 최근 기도편지 링크 등 소개 자료 한 가지를 선택 사항으로 안내한다. 이미 받은 자료는 다시 묻지 않는다. 자료가 없으면 이름과 사역부터 대화로 시작한다. 자료를 참고할 수 있다는 뜻과 홈페이지에 공개해도 된다는 뜻을 구분한다.

## 명령

```bash
node scripts/build.mjs          # dist/ 생성. 설치할 패키지 없음
node scripts/check.mjs          # 내용·사진 파일·날짜·색 대비·위치정보 검사 (0이면 통과)
node scripts/qa.mjs [url]       # 실제 화면 검사: 휴대폰·PC, 라이트·다크, 흐린 사진, 넘침, 상호작용. qa/ 에 스크린샷
node scripts/assets.mjs         # 아이콘·favicon·링크 미리보기(og.jpg)·편지 미리보기 카드 다시 만들기 (letters 인자: 편지 카드만)
```

`qa.mjs`와 `assets.mjs`는 Chrome과 `playwright-core`가 필요하다(`npm i -D playwright-core`).

## 문서 지도

| 무엇을 할 때 | 읽을 것 |
|---|---|
| 인터뷰, 필드 채우기, 색 정하기, 편지 넣기, 배포 | [docs/ONBOARDING.md](docs/ONBOARDING.md) |
| 화면·글·색·글꼴 판단, 마감 기준 | [docs/DESIGN.md](docs/DESIGN.md) |
| 사진을 받고, 고르고, 다듬고, 넣을 때 | [docs/MEDIA.md](docs/MEDIA.md) |
| 편지 형식(`letter.md`) | [README.md](README.md)의 "letter.md 쓰는 법" |

## 바꾸는 곳과 두는 곳

- **간사님 것으로 바꾼다:** `content/profile.json`(이름, 부서, 사명, 사역, 연락처, 후원, 색), `site/img/portrait.jpg`, `site/img/work/`, `site/img/brand/`, `letters/`, `site/og.jpg`와 PNG 아이콘
- **그대로 둔다:** `content/ccc.json`(한국CCC 공통 소개), `site/app.js`·`site/styles.css`·`site/index.html`·`scripts/`(버그일 때만 고친다), 하단의 "제작 beomsukoh.com"과 GitHub 템플릿 링크
- 부서 소개 초안은 `content/departments/`(SLM, P2C, GSM, VLM, SHINE)에서 고른다.

## 지켜야 할 것

- 간사님이 쓴 간증, 사명, 편지, 사역 설명은 문장을 고치지 않는다. 배치만 바꾼다.
- 예시 간사(심주영)의 글, 사진, 편지, 연락처, 계좌를 남기거나 섞지 않는다. `check.mjs`가 잡는다.
- 연락처, 계좌, 사진 속 사람은 간사님이 공개에 동의한 것만 넣는다.
- 아직 보내지 않은 편지, 예시 편지, 앞으로 올 편지 자리를 만들지 않는다. 편지 주기는 간사마다 다르다.
- 모금 현황처럼 자주 바뀌는 숫자와, 간사님이 정하지 않은 약속은 넣지 않는다.
- 작은 사진을 키우지 않는다. 더 큰 원본을 찾는다.
- 로그인, 결제, 계정 연결, 배포 승인은 간사님이 직접 한다. 비밀번호나 토큰을 대화로 받지 않는다.

## 진행 기록

온보딩은 한 번에 끝나지 않는다. 시작할 때 `onboarding/progress.json`을 만들고(`onboarding/progress.example.json`을 복사), 단계를 마칠 때마다 갱신한다. 새 세션은 이 파일과 `git log`를 먼저 읽고 이어서 한다. 각 단계의 `done`은 그 단계의 확인을 실제로 통과했을 때만 `true`로 바꾸고, `evidence`에 실행한 명령이나 스크린샷 경로를 적는다. 단계 목록을 지우거나 바꾸지 않는다.

## 완료 기준

아래를 모두 만족해야 끝이다. 간사님께 "끝났다"고 말하기 전에, 실행한 명령과 결과를 함께 보여 준다.

1. `node scripts/check.mjs`가 0으로 끝난다.
2. `node scripts/qa.mjs`가 0으로 끝난다(로컬). 배포 후 `node scripts/qa.mjs https://<주소>/`도 0으로 끝난다.
3. `qa/` 스크린샷을 **작업한 에이전트와 다른 검토자**가 [DESIGN.md의 마감 체크리스트](docs/DESIGN.md#마감-체크리스트)와 [MEDIA.md](docs/MEDIA.md)로 본다. 서브에이전트를 쓸 수 있으면 새 서브에이전트에게 스크린샷과 체크리스트만 주고, 통과·실패와 이유를 받는다. 쓸 수 없으면 간사님께 스크린샷을 보여 드리고 확인받는다. 자기 작업을 스스로 평가하면 후하게 보게 되므로, 검토자에게는 "문제를 찾아라, 스타일 취향은 제외"라고 요청한다.
4. 간사님이 실제 주소를 휴대폰으로 열어 보고 괜찮다고 했다.

## 실수가 반복되면

같은 지적을 두 번 받으면 그 규칙을 이 파일이나 `docs/`의 해당 문서에 한 줄로 추가한다. 기계로 검사할 수 있는 규칙이면 `scripts/check.mjs`나 `scripts/qa.mjs`에 검사를 추가하는 편이 낫다.
