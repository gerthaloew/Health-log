# 안드로이드 앱 (APK)

배포된 웹앱(https://gerthaloew.github.io/Health-log/)을 크롬 엔진으로 띄우는 TWA(Trusted Web Activity) 포장이에요.
웹앱을 고치면 앱 화면도 그대로 바뀌어서, APK는 아이콘·이름·주소·버전 번호를 바꿀 때만 다시 만들어요.
웹 푸시 알림은 크롬을 통해 그대로 와요.

## 만드는 법
1. `android/` 아래를 고쳐서 올리면 GitHub Actions "안드로이드 APK"가 서명 안 된 APK와 `apksigner.jar`를 만들어요.
   (첨부 파일을 못 받는 환경을 위해 같은 내용을 로그의 `APK-B64-BEGIN` 다음 줄에 base64로도 남겨요.)
2. 서명 열쇠(.jks)는 저장소에 두지 않고 프로젝트 파일 `android-signing/`에 보관해요. 열쇠를 잃어버리면 같은 앱으로 업데이트할 수 없어요.
3. 서명: `java -jar apksigner.jar sign --ks health-log-release.jks --ks-key-alias healthlog --out health-log.apk app-release-unsigned.apk`
4. 다시 만들 때는 `app/build.gradle`의 `versionCode`를 1씩 올려요.

## 주소창 없애기 (남은 일)
TWA가 주소창 없이 뜨려면 `https://gerthaloew.github.io/.well-known/assetlinks.json`에 앱 서명 지문이 있어야 해요.
지금 사이트는 `/Health-log/` 아래라서, `gerthaloew.github.io` 이름의 저장소를 하나 더 만들어 그 파일을 올려야 해요.
그 전까지는 앱 위쪽에 얇은 주소 표시줄이 보여요.
