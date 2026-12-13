# 가입부터 첫 공개까지

**이미 홈페이지가 있다면 가입부터 다시 하지 마세요.** 내 홈페이지 주소나 작업 폴더를 에이전트에게 알려 주세요. 편지만 올릴 때는 [새 편지 한 통 올리기](LETTERS.md)로 바로 가세요.

## 간사님이 하실 일

GitHub는 홈페이지 파일을 보관하는 곳이고, Vercel은 사람들이 볼 수 있는 주소에 홈페이지를 올리는 곳입니다. 이미 가입한 곳은 건너뛰세요. 명령어를 입력할 필요는 없습니다.

1. **계정이 없다면** [GitHub 가입](https://github.com/signup)에서 본인 계정을 만들고 이메일을 인증하세요. 이미 계정이 있으면 로그인만 하세요. 비밀번호와 인증번호는 해당 사이트에만 입력하세요.
2. **파일을 보관할 곳이 필요할 때만** GitHub의 **New repository**를 여세요. [화면별 안내](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository) 소유자(Owner)가 본인인지 확인하고 이름을 정하세요. **Private**을 고르고 다른 파일은 추가하지 마세요. 만든 보관함의 주소만 알려 주세요.
3. [Vercel 가입](https://vercel.com/signup)에서 **GitHub**로 이어 가세요. 기존 계정이 있다면 같은 계정으로 로그인하세요. 저장소 접근을 묻는다면 **Only select repositories**로 내 홈페이지 하나만 선택하세요. 권한과 비용은 직접 확인하세요. 가입만 원하셨다면 여기까지입니다.
4. **공개할 때** 내 컴퓨터에서 휴대폰 화면과 카카오 공유 카드를 먼저 보세요. 사진과 글을 그대로 공개해도 되는지, 주소가 맞는지 확인하세요. 어려운 부분이 있으면 해당 글이나 사진, 기도편지 한 통 전체를 빼 두세요. 직접 준비한 공개용 원본으로 나중에 올릴 수 있습니다.

**Private은 보관함만 비공개로 만듭니다.** 공개한 홈페이지는 누구나 읽을 수 있습니다. 자료를 보냈거나 로그인했다고 해서 공개에 동의한 것은 아닙니다. 예시 사이트를 그대로 복제하거나 바로 배포하는 버튼은 누르지 마세요.

### Fork로 시작하기

1. [공용 저장소 Fork](https://github.com/GoBeromsu/ccc-staff-homepage/fork)에서 내 계정을 선택하고 기본 브랜치만 복사하세요. 이미 만든 Fork가 있다면 그걸 쓰세요. GitHub가 낯설다면 이 단계 없이 위의 비공개 저장소만 써도 됩니다.
2. AI에 “내 Fork를 기준으로 온보딩해 줘”라고 하고 Fork 주소를 주세요. 에이전트는 Fork를 내려받아 `node scripts/new-site.mjs ../my-homepage`로 저장소 밖에 개인 폴더를 만듭니다. 공개 Fork는 코드용입니다. 사진, 연락처, 편지, 초안과 배포 설정은 올리지 마세요.
3. 공개를 승인한 개인 폴더만 별도 Private 저장소에 연결하고 그 저장소를 Vercel에서 선택하세요. Fork의 예시 페이지를 배포하지 마세요.
4. 개선 사항은 **Sync fork**로 먼저 코드 쪽에 받고 개인 폴더에는 변경점만 검토해 옮깁니다. 프로필·편지·사진·기존 주소는 유지합니다. 공용 코드 기여만 원하면 [기여 안내](../CONTRIBUTING.md)를 따르세요.

## 에이전트용 연결 절차

### 기존 연결부터 확인

- [AGENTS.md](../AGENTS.md)에 따라 실제 개인 폴더·계정·저장소·브랜치와 [Vercel 대시보드](https://vercel.com/dashboard)의 팀·프로젝트·도메인을 대조한다. **Settings → Git → Connected Git Repository**와 운영 브랜치를 확인한다. 이미 맞게 연결됐다면 유지한다. 기존 프로젝트가 보이지 않거나 소유자가 다르면 연결 해제·재생성하지 말고 계정과 팀부터 확인한다.
- 새 홈페이지를 만들 때만 [온보딩](ONBOARDING.md)대로 공용 원본 밖에 깨끗한 개인 폴더를 만든다. 기존 개인 폴더에 저장소만 없을 때도 먼저 원본을 보존한다. 두 경우 모두 개인 계정의 **빈 Private 저장소**를 우선한다. 템플릿, README, .gitignore, 라이선스를 추가하지 않는다. 공용 원본의 main은 예시 사이트와 연결돼 있다. 개인 자료를 그곳에 올리지 않는다.
- 이미 예시를 복제했다면 그 기록을 통째로 올리거나 즉시 배포하지 않는다. 기존 본인 자료를 보존하고 예시 인물·사진·편지·연락처·후원 정보·연결이 섞이지 않은 개인용 파일만 준비한다. 공개 여부를 바꾸거나 기록을 지우지 않는다.

### 공개 전과 첫 배포

1. 계정 생성·인증·권한·비용 결정은 간사님이 직접 한다. 한 번에 한 화면씩 필요한 선택만 안내한다. 비밀번호·인증번호·토큰을 받지 않는다. 접근 권한이 부족해도 전체 저장소 접근이나 유료 전환으로 우회하지 않는다.
2. 프로필의 `site.url`은 경로 없는 HTTPS 운영 주소다. 신규라면 계획한 주소와 확정된 주소를 구분한다. 로컬에서 [화면과 카드](LETTERS.md#검사-환경)를 확인하고 변경 내용·제외한 정보·대상 저장소·배포할 주소를 보여 준다. **승인 전에는 로컬에서만** 작업한다. 작업 브랜치에 올려도 외부 미리보기(Preview)가 생길 수 있다.
3. 공개할 내용과 그 사이트로의 배포가 승인되면 필요한 소스·승인한 원본·해당 편지의 `original.sha256`·공유 이미지만 선별해 개인 저장소에 반영한다. 글의 공백과 순서, 이미지 바이트가 다르면 업로드하지 않는다. 전체 폴더를 한꺼번에 올리지 않는다. `.private/`, `onboarding/progress.json`, `.env*`, `.vercel/`, `qa/`, `dist/`, 미승인 원본은 제외한다. 저장소 공개 전환은 별도 요청과 이력 검토가 필요하다.
   - 처음 연결할 때만 개인 폴더의 Git 최상위 경로가 본인 폴더인지 확인한다. 상위 저장소에 속해 있으면 중단한다. Git이 없다면 이 폴더에서만 초기화한다. 비공개 빈 저장소의 소유자·주소를 확인해 원격이 없을 때만 연결한다. 기존 원격을 덮어쓰지 않는다.
   - 에이전트가 파일별로 선별해 스테이징하고 `git diff --cached --name-only`로 목록을 검토한다. 신규는 설정·스크립트·템플릿·승인 자료와 생성 자산을 포함하고, 편지 한 통은 해당 날짜 폴더만 포함한다. 대상 브랜치와 승인 범위를 확인해 커밋하고 해당 원격·브랜치로 push한다. 연결돼 있으면 자동 배포를 기다린다. 같은 변경을 CLI로 또 배포하지 않는다. 권한이 없으면 대상과 필요한 권한만 알려 준다.
4. **새 프로젝트가 필요할 때만** [New Project](https://vercel.com/new)에서 그 개인 저장소를 **Import**한다. `vercel.json`이 있는 폴더, 승인한 버전, 운영 브랜치, 프로젝트 이름과 주소를 대조한 뒤 **Deploy**한다. 빌드 명령은 `vercel.json`의 `check → build → verify` 순서를 유지하고 출력은 `dist`다. 대시보드에서 이전 빌드 명령을 덮어쓰고 있지 않은지 확인한다. 기존 프로젝트에 연결만 없다면 대상과 배포 영향을 확인한 뒤 승인 범위에서 그 프로젝트에 연결한다. 재가입·재가져오기는 하지 않는다.
5. **Deployments**에서 승인한 버전과 **Production · Ready**, 실제 도메인을 대조한다. 예정과 다르면 주소를 잘못 안내하지 않는다. 주소 변경 범위를 확인하고 `site.url`을 맞춘 뒤 다시 준비·검토·배포한다. 연결된 저장소에 변경을 올리면 자동 배포될 수 있으므로 다음 편지도 승인부터 받는다.
6. [운영 검증](LETTERS.md#4-승인-후-반영과-확인)을 따른다. 편지가 없으면 `node scripts/verify.mjs --live`와 `node scripts/qa.mjs https://<실제주소>/`로 홈과 빈 편지함을 확인한다. 화면과 실제 주소를 대조하기 전에는 성공으로 보고하지 않는다.

### Vercel 설정 점검

프로젝트를 처음 연결했거나 넘겨받은 뒤 한 번 확인한다. 화면 위치는 프로젝트의 **Settings**다. 바꾸는 것은 간사님이 승인한 범위만이다.

| 항목 | 맞는 상태 | 하지 않는 일 |
|---|---|---|
| 빌드 (**Build and Deployment**) | Framework Preset `Other`, Root Directory는 `vercel.json`이 있는 폴더. 빌드·출력 명령은 비워 두어 `vercel.json`의 `check → build → verify`, `dist`를 쓴다 | 대시보드에서 명령을 덮어써 검사를 건너뛰기 |
| 주소 (**Domains**) | 운영 주소 하나를 정해 `site.url`과 같게 둔다. 도메인을 샀다면 `www`와 `<프로젝트>.vercel.app`은 **Edit → Redirect to**에서 그 주소로 보내고 영구 이동을 고른다. 카톡 카드와 검색이 한 주소로 모인다 | 같은 사이트를 여러 주소로 따로 공유하기 |
| 도메인 구매 | 간사님 본인 팀에서 본인 명의로 사고 자동 갱신을 켠다. 결제와 등록자 정보 입력은 본인이 한다 | 에이전트가 대신 결제하거나 다른 사람 명의로 등록 |
| 접근 보호 (**Deployment Protection**) | 기본값 **Standard Protection + Vercel Authentication** 유지. 운영 도메인만 공개되고 미리보기·배포별 고유 주소는 로그인해야 열린다 | 미리보기 주소를 지인에게 공유하기(로그인 화면이 뜬다), 보호 끄기, 유료 비밀번호 보호 켜기 |
| 이미지 최적화 | `vercel.json`의 `images`가 사진과 편지를 화면 크기에 맞는 AVIF·WebP로 보낸다([사진 안내](MEDIA.md#사진이-많을-때-vercel-이미지-최적화)). Hobby는 월 변환 5천 건이 무료이고 넘으면 새 변환만 실패한다. **Usage**에서 가끔 본다 | `images` 설정을 지우거나 원본을 압축해 해결하기 |
| 캐시 | `app.js`·`styles.css`·JSON·편지 HTML은 매번 새로 확인하고, `img/`·`letters/` 파일은 7일, 변환본은 최대 31일 남는다 | 공개한 사진을 **같은 파일 이름으로 교체**하기. 재방문자가 옛 사진을 본다. 새 이름으로 넣고 경로를 바꾼다 |
| 소유권 | 다른 사람이 대신 만든 프로젝트는 간사님 팀으로 [이전](https://vercel.com/docs/projects/transferring-projects)받는다. 이전 링크는 24시간 유효하고 받은 사람만 써야 한다. 이전 뒤 도메인·Git 연결·접근 보호를 이 표대로 다시 본다 | 이전 링크를 공개 채팅이나 게시판에 올리기 |

운영에 올리기 직전에는 현재 **Production** 배포 주소를 적어 둔다. 문제가 생기면 그 배포로 [Instant Rollback](https://vercel.com/docs/instant-rollback)한다. 사진이나 편지를 내렸다면 운영 주소에서 그 경로가 404인지 확인한다. 이전 배포의 고유 주소에는 파일이 남고 접근 보호로만 막힌다. 그 배포까지 지울지는 간사님과 따로 정한다.

### 복구와 재개

한 통만 잘못됐다면 [편지 수정과 복구](LETTERS.md#수정과-복구)를 따른다. 민감한 자료는 해당 통 전체를 비공개로 돌리는 범위부터 확인한다. 사이트 전체 복구가 필요하면 현재 버전과 이전 정상 버전, 함께 사라질 수 있는 새 편지와 변경을 먼저 확인한다. 승인받은 범위에서만 **Instant Rollback**을 사용하고 실제 도메인과 편지 주소를 확인한다. 저장소의 원인도 따로 고친다. 자동 공개가 멈춘 경우 수정본 검토와 승인 뒤 [복구와 재개 안내](https://vercel.com/docs/instant-rollback)에 따라 올바른 배포를 선택해 재개하고 다시 검증한다.

### 공식 안내

- GitHub: [가입](https://docs.github.com/en/get-started/start-your-journey/creating-an-account-on-github) · [빈 저장소 만들기](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-new-repository)
- Vercel: [가입과 로그인](https://vercel.com/docs/accounts) · [GitHub 연결과 권한](https://vercel.com/docs/git/vercel-for-github) · [자동 배포](https://vercel.com/docs/git) · [접근 보호](https://vercel.com/docs/deployment-protection) · [도메인](https://vercel.com/docs/domains/managing-domains) · [주소 이동](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting) · [이미지 한도](https://vercel.com/docs/image-optimization/limits-and-pricing) · [프로젝트 이전](https://vercel.com/docs/projects/transferring-projects) · [배포 확인](https://vercel.com/docs/deployments) · [복구와 재개](https://vercel.com/docs/instant-rollback)
