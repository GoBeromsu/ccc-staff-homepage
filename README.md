# CCC 간사 홈페이지와 기도편지함

홈에서 간사님의 사역 이야기와 최근 기도편지 세 통을 읽을 수 있습니다. 편지함을 공유하면 지난 편지까지 최신순으로 볼 수 있습니다.

[홈페이지 예시](https://simjuyeong.vercel.app/) · [기도편지함 예시](https://simjuyeong.vercel.app/letters/)

## 처음이라면

처음이라면 아래 문장 하나로 시작하세요. 이미 홈페이지가 있다면 **내 작업 폴더**에서 [편지만 추가](#새-편지-올리기)하거나 [원하는 부분만 수정](docs/PROMPTS.md)하세요.

이 저장소는 실제 예시 사이트입니다. **Fork나 Use this template을 눌러도 예시 사진과 편지가 남습니다.** 복사본을 바로 배포하지 마세요. AI가 예시와 분리한 개인 폴더를 만들고, 공개할 때 내 비공개 저장소에 연결합니다. [코드 업데이트용 Fork는 선택입니다.](docs/ACCOUNTS.md#fork로-시작하기)

**1. 아래 문장을 복사하세요.** Claude Code, Codex, Antigravity, Aside처럼 파일을 열고 고칠 수 있는 AI에 붙여 넣으세요.

```text
AGENTS.md부터 읽고 내 홈페이지를 만들어 줘. 하나씩 묻고 공개 전에 먼저 보여 줘.
https://github.com/GoBeromsu/ccc-staff-homepage
```

**2. 질문에 하나씩 답하세요.** 소개 글이나 사진이 있으면 공개해도 되는 원본을 보내세요. 아직 없다면 이름과 소속부터 알려 주세요. [가입](docs/ACCOUNTS.md)은 필요할 때 안내받으면 됩니다.

**3. 공개 전에 확인하세요.** 휴대폰 화면과 카카오톡에 주소를 붙였을 때의 미리보기를 살펴보세요. 내용과 주소를 확인하고 공개를 허락하기 전에는 내 컴퓨터에만 둡니다.

부르심과 말씀, 기도편지는 직접 쓰신 그대로 싣습니다. 공개하기 어려운 내용이 있으면 AI가 고치거나 가리지 않고 해당 글이나 편지 한 통을 통째로 보류합니다. 나중에 직접 준비한 공개용 원본을 보내셔도 됩니다.

## 새 편지 올리기

기존 홈페이지 폴더나 개인 저장소를 열고, 직접 쓴 글이나 순서대로 놓은 쪽별 이미지와 함께 아래 문장을 보내세요. 다시 가입할 필요는 없습니다.

```text
기도편지 한 통만 추가해 줘. 원본 이미지는 유지하고 글도 그대로 옮겨서 공개 전에 보여 줘.
```

공개 후에는 내 홈페이지의 **편지 한 통 주소**나 **편지함 주소**를 골라 보내세요. 자동으로 발송하지 않습니다. [한 통 예시](https://simjuyeong.vercel.app/letters/2026-12/) · [편지함 예시](https://simjuyeong.vercel.app/letters/)

[처음 만들기](docs/ONBOARDING.md) · [다른 요청 예시](docs/PROMPTS.md) · [사진과 PDF](docs/LETTERS.md) · [수정과 복구](docs/LETTERS.md#수정과-복구)

## 혼자 고치기 어려울 때

[간사 템플릿 문의](mailto:gobeumsu@gmail.com?subject=CCC%20간사%20홈페이지%20템플릿%20문의) · [문제 신고](https://github.com/GoBeromsu/ccc-staff-homepage/issues/new) · [기여 안내](CONTRIBUTING.md)

공개 가능한 주소와 막힌 단계만 알려 주세요. 학생 정보, 원본 편지, 비밀번호와 인증번호는 보내지 마세요.

<details><summary>에이전트와 개발자를 위한 안내</summary>

- [공통 규칙](AGENTS.md) · [Claude Code](CLAUDE.md) · [계정 연결](docs/ACCOUNTS.md) · [편지 운영](docs/LETTERS.md) · [화면](docs/DESIGN.md) · [사진](docs/MEDIA.md)
- 먼저 `node scripts/guide.mjs`로 예시·개인 폴더와 다음 질문을 확인합니다. 이 명령은 읽기 전용입니다.
- 새 홈페이지에만 `node scripts/new-site.mjs ../my-homepage`를 실행합니다. 공용 저장소는 심주영 간사 홈페이지와 연결돼 있습니다. 개인 자료는 새 개인 폴더에서만 다루고, 예시를 그대로 배포하지 마세요.
- `content/profile.json`은 공개 프로필, `content/ccc.json`은 공통 소개, `letters/<발행일>/`은 공개한 한 통, `site/`는 화면 원본입니다. `.private/`는 로컬 전용입니다. 비공개 저장소도 배포한 페이지는 누구나 읽을 수 있습니다.
- 빌드: `node scripts/build.mjs`. 검증: `node scripts/test.mjs`, `node scripts/prepare.mjs`, `node scripts/qa.mjs`. 결과물 `dist/`는 직접 고치지 않습니다.

</details>

고범수([beomsukoh.com](https://beomsukoh.com))가 심주영 간사님께 선물한 홈페이지에서 시작했습니다. 코드는 [MIT](LICENSE)이며 글과 사진, 편지, 로고는 각 권리자의 것입니다.
