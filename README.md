# 실시간 날씨·미세먼지 대시보드 (`26-w10-weather`)

> 이 README는 실습을 완성한 뒤, 배포 직전 단계에서 직접 채워 넣습니다.
> 자세한 실습 절차는 [`guide.md`](./guide.md)를 참고하세요.

## 소개

장지훈의 날씨 대시보드는 Open-Meteo의 공개 API로 현재 날씨, 미세먼지, 24시간 기온, 7일 예보를 보여 줍니다. 주요 도시 빠른 선택과 도시 검색을 지원합니다.

## 어떻게 만들었나요 (Antigravity IDE 경험)

Implementation Plan을 먼저 정리해두니 화면 구성과 API 흐름이 한눈에 보여 구현 방향을 잡기 쉬웠습니다. 구현 후 도시 검색, 날씨·대기질 갱신, 오류·로딩 상태를 확인하면서 계획 단계에서 검증 항목까지 정리하는 게 도움이 됐습니다. Open-Meteo처럼 API 키가 없는 공개 API는 브라우저에서 쓸 수 있지만, 키가 필요한 유료 API는 프론트엔드에 두지 않고 서버에서 관리해야 한다고 느꼈습니다.

## 데이터는 어떻게 가져오나요 (외부 API 아키텍처)

Open-Meteo는 API 키 없이 HTTPS로 사용할 수 있는 공개 API입니다. API 호출은 `src/api/weather.js`, 도시 선택과 검색은 `src/components/CitySearch.jsx`, 각 대시보드 영역은 별도 컴포넌트로 분리했습니다. 검색 입력이 멈춘 뒤 400ms 후에 요청하고, 다음 입력이 오면 이전 요청을 취소해 불필요한 호출을 줄입니다.

## 보안에서 확인한 것 (사이버보안과 체크포인트)

공개 API는 키 없이 브라우저에서 직접 호출할 수 있지만, Secret Key가 필요한 API를 프론트엔드에서 호출하면 빌드 결과와 네트워크 요청에서 키가 노출됩니다. 이런 요청은 백엔드 프록시/BFF에서 처리해야 합니다. HTTPS 페이지에서 HTTP API를 호출하면 Mixed Content 보안 정책으로 차단될 수 있으므로 모든 Open-Meteo 요청은 HTTPS를 사용합니다.

## 실행 및 배포 링크

- GitHub Pages 배포 URL: https://hunhoonhun.github.io/26-w10-weather/
- Netlify 배포 URL: https://jh-26-w10-weather.netlify.app/

## 커스터마이징한 부분

현재 날씨 카드에 현지 일출·일몰 시각을 추가했습니다. PM10과 PM2.5는 서로 다른 환경부 기준으로 등급을 표시합니다. 시간별 차트는 SVG 꺾은선으로 구현했습니다.

## 실행 및 검증

- 로컬 미리보기: `http://127.0.0.1:5210/`
- `npm run build`: 통과
- `npm run lint`: 통과
- 375px 화면에서 페이지 가로 넘침 없음, 검색 결과 선택 및 날씨 갱신 확인
- GitHub Pages와 Netlify에서 화면과 실시간 날씨·대기질 데이터 제공 확인
