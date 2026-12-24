<img src="docs/icon.png" width="96" alt="바꿔줘 아이콘">

# 바꿔줘

칫솔, 정수기 필터, 엔진오일, 우유처럼 바꿀 때를 잊기 쉬운 물건을 담아 두면 때가 됐을 때 알려 주는 안드로이드 앱입니다.

<img src="docs/screens.png" width="640" alt="홈, 품목 찾기, 캐릭터 화면">

- 추천 주기가 들어 있는 품목 458개, 직접 추가 가능
- 물건마다 캐릭터가 있어서 오래 쓸수록 지친 표정으로 바뀜
- 당일, 1일 전, 3일 전, 7일 전 알림과 안 바꿨을 때 다시 알림
- 타이어와 엔진오일은 주행거리까지 함께 계산
- 홈 화면 위젯 두 크기. 앱을 열지 않아도 남은 날짜와 표정이 바뀜
- 회원가입 없음. 기록은 폰 안에만 저장

앱 아래쪽에는 Google AdMob 배너 광고가 나옵니다. '사러가기' 링크는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.

## 새 버전 올리기

1. **Add file > Upload files**에 `refill-friends.zip`을 풀지 말고 그대로 올리고 **Commit changes**를 누릅니다.
2. **Actions**에 초록 체크가 뜨면 끝입니다. 5분쯤 걸립니다.

| 만들어지는 파일 | 어디에 있나 | 쓰는 곳 |
|---|---|---|
| `refill-friends.apk` | Releases | 내 폰에 바로 설치해 시험 |
| `refill-friends-store.aab` | Actions > 맨 위 실행 기록 > Artifacts | 플레이 콘솔에 올리기 |

버전 이름은 `package.json`, `android/app/build.gradle`, `web/app.js`의 `VERSION` 세 곳을 같게 맞춥니다. 버전 번호(versionCode)는 Actions 실행 번호를 자동으로 씁니다.

## 광고

- 배너 설정은 `web/ad.js`, 띄우는 코드는 `src/native.js`, AdMob 앱 ID는 `android/app/src/main/res/values/strings.xml`에 있습니다.
- 시험용 APK는 `android/app/src/debug/assets/public/ad.js`가 대신 들어가서 구글 시험 광고("Test Ad")만 나옵니다. 눌러도 괜찮습니다.
- 스토어용 AAB에는 실제 광고가 나옵니다. 내 앱의 실제 광고를 직접 누르거나 테스터에게 눌러 달라고 하면 AdMob 계정이 정지될 수 있습니다.

## 서명 키

스토어용 파일은 저장소 **Settings > Secrets and variables > Actions**의 `KEYSTORE_B64`, `KEYSTORE_PASSWORD`로 서명합니다. 이 저장소는 공개되어 있으니 키 파일과 비밀번호를 여기에 올리면 안 됩니다.

`android/app/debug.keystore`는 시험용 키라 공개되어도 괜찮습니다. 시험용과 스토어용은 서명이 달라서, 시험용이 깔린 폰에는 스토어 버전이 덮어 설치되지 않습니다. 앱의 설정에서 백업한 뒤 지우고 새로 설치합니다.

## 폴더

| 위치 | 내용 |
|---|---|
| `web/app.js` | 앱 동작 |
| `web/items.js` | 품목, 추천 주기, 이유, 참고 자료 |
| `web/chars.js`, `motion.js`, `letter.js` | 캐릭터, 움직임, 제목 그림 글씨 |
| `web/partner.js` | 쿠팡 파트너스 링크 |
| `web/ad.js` | 하단 배너 광고 설정 |
| `src/native.js` | 폰 알림, 저장, 백업, 뒤로 가기, 배너 광고 |
| `android/app/src/main/java/` | 홈 화면 위젯 (`Widget*.java`). 모양은 `res/layout/widget_*.xml` |
| `docs/` | 개인정보 처리방침과 라이선스 웹페이지. `web/`의 같은 파일을 고치면 여기에도 복사 |
| `android/` | 안드로이드 프로젝트 (Capacitor 8) |

앱 고유 이름은 `kr.refillfriends.app`입니다. 스토어에 한 번 올리면 바꿀 수 없습니다.

## 권리

앱의 코드, 캐릭터, 글은 허락 없이 복사하거나 다시 배포할 수 없습니다. 함께 쓴 글꼴과 라이브러리는 각자의 라이선스를 따르며 [오픈소스 라이선스](docs/licenses.html)에 적었습니다.

문의: jeungminkyu@gmail.com
