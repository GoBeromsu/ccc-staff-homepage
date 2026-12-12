# CCC 간사 홈페이지와 편지함

**처음엔 내 이야기를 들려주고, 다음부터는 새 편지 한 통만 건네세요.**

[홈페이지 예시](https://simjuyeong.vercel.app/) · [편지함 예시](https://simjuyeong.vercel.app/letters/) · [가입부터 공개까지](docs/ACCOUNTS.md) · [수정 도움 요청](mailto:gobeumsu@gmail.com?subject=CCC%20홈페이지%20수정%20문의)

홈에서는 간사님의 사역과 최신 소식을 아래로 읽습니다. **편지함**에서는 지난 기도편지와 사역보고만 모아 보고, 원하는 편지 한 통을 골라 카카오톡으로 나눌 수 있습니다.

## 처음이라면

1. Claude Code, Codex, Antigravity, Aside처럼 **폴더를 열고 파일을 고칠 수 있는 에이전트**에 아래 문장을 복사하세요. 읽기만 가능한 대화창에서는 자료 정리까지 하고, 실제 제작은 폴더를 다룰 수 있는 도구에서 이어 가세요.
2. 최근 편지, 사역 소개서, 사진, 인스타그램 주소 중 편한 것 하나로 시작하세요. 자료가 없다면 누구를 만나고 어떤 일을 하는지 직접 이야기해도 됩니다. 더 많이 알려 주셔도 다 공개하지는 않습니다.
3. 내 화면과 공유 이미지를 보고 공개할 부분을 정하세요. [GitHub와 Vercel 가입](docs/ACCOUNTS.md)은 필요할 때 본인이 진행합니다. 비밀번호나 인증번호는 채팅에 쓰지 마세요.

```text
이 템플릿으로 내 CCC 홈페이지를 만들어 줘.
https://github.com/GoBeromsu/ccc-staff-homepage
저장소 전체와 AGENTS.md를 사용해 줘. 내 자료부터 읽고 모르는 것만 하나씩 물어봐. 부르심·말씀·후원은 내가 정한 것만 넣고, GitHub와 Vercel 가입부터 도와줘. 공개 전에는 휴대폰 화면과 카카오 미리보기를 보여줘.
```

> 기도편지에 나온 말씀이 꼭 내 부르심의 말씀은 아닙니다. 부르심 나눔이나 후원 안내가 없어도 됩니다. 후원은 **표시 안 함 / 문의만 / 기간을 정한 계획 / 신청 방법** 중 선택할 수 있습니다.

## 새 편지 올리기

**내 홈페이지를 만들었던 폴더나 개인 저장소**를 다시 열고 PDF, 사진 또는 글과 함께 아래 문장을 보내세요. 새 홈페이지를 만들거나 다시 가입할 필요가 없습니다.

```text
내 홈페이지 폴더의 AGENTS.md와 docs/LETTERS.md를 읽고 첨부한 편지 한 통만 추가해 줘. 지난 편지와 주소는 그대로 둬. 발행일·공개 범위가 불분명하면 먼저 묻고, 본문과 카카오 카드를 보여줘. 승인 뒤 배포하고 이 편지 주소와 전체 편지함 주소를 확인해 줘.
```

- 이번 편지 한 통을 보낼 때: 에이전트가 확인한 **개별 주소**를 복사하세요. 예시: [첫 편지](https://simjuyeong.vercel.app/letters/2026-12/).
- 지난 편지도 보여 주고 싶을 때: **`내 홈페이지 주소/letters/`**를 보내세요. 기도편지만 먼저 보이고, 다른 종류가 있으면 버튼으로 골라 볼 수 있습니다. 모든 기록을 모아 보내려면 **`/letters/?kind=all`**을 쓰세요.
- 발행은 원할 때만 합니다. 자동으로 카카오톡이나 메일을 보내지 않습니다. 기간·내용을 정해 둔 편지라도 공개 전에는 초안입니다.

[자료와 말투를 전달하는 예시](docs/PROMPTS.md) · [사진과 PDF 올리기](docs/LETTERS.md) · [잘못 올린 편지 수정](docs/LETTERS.md#수정과-복구)

## 혼자 고치기 어려울 때

[고범수에게 메일 보내기](mailto:gobeumsu@gmail.com?subject=CCC%20홈페이지%20수정%20문의) · [사용 중 불편했던 점 알리기](https://github.com/GoBeromsu/ccc-staff-homepage/issues/new) · [기여하기](CONTRIBUTING.md)

공개 가능한 주소와 막힌 단계만 알려 주셔도 됩니다. 학생 정보와 계좌, 비밀번호, 인증번호는 보내지 마세요. 도움이 되었다면 [공용 GitHub 저장소](https://github.com/GoBeromsu/ccc-staff-homepage)의 **Star**를 눌러 주셔도 좋습니다. 선택입니다.

<details><summary>에이전트와 개발자를 위한 안내</summary>

- [AGENTS.md](AGENTS.md): 처음 만들기, 기존 사이트 수정, 편지 추가를 구분하는 공통 규칙. [CLAUDE.md](CLAUDE.md)도 이 파일을 읽습니다.
- [온보딩](docs/ONBOARDING.md) · [프롬프트](docs/PROMPTS.md) · [계정과 연결](docs/ACCOUNTS.md) · [편지 운영](docs/LETTERS.md) · [화면](docs/DESIGN.md) · [사진](docs/MEDIA.md)
- 개인 사이트를 새로 시작할 때 `node scripts/new-site.mjs ../my-homepage`로 예시 인물과 편지가 없는 별도 폴더를 만듭니다. **이 공용 저장소는 심주영 간사 홈페이지와 연결돼 있습니다. 개인 자료를 여기로 푸시하거나 예시 그대로 다른 주소에 배포하지 마세요.**
- `content/profile.json`은 공개 프로필, `content/ccc.json`은 공통 소개, `letters/<발행일>/`은 공개한 한 통, `site/`는 원본 화면, `dist/`는 빌드 결과입니다. `.private/`는 이 컴퓨터에만 두는 자료입니다. 저장소가 비공개여도 Vercel 공개 페이지는 누구나 읽을 수 있습니다.
- 빌드: `node scripts/build.mjs`. 검증: `node scripts/test.mjs`, `node scripts/prepare.mjs`, `node scripts/qa.mjs`. `dist/`를 직접 고치지 않습니다.

</details>

고범수([beomsukoh.com](https://beomsukoh.com))가 심주영 간사님께 선물한 홈페이지에서 시작했습니다. 코드는 [MIT](LICENSE)이며 글과 사진, 편지, 로고는 각 권리자의 것입니다.
