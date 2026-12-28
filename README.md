# 기후와 경제 (Climate.Economy)

기후위기, 인구 이동, 지역 경제, 기업 경영의 상호작용을 분석하는 한국어 웹 프로젝트입니다.

## 현재 구현 범위 — 1단계 데이터 기반

- MapLibre GL JS와 OpenFreeMap 타일을 이용한 실제 세계 지도
- Open-Meteo Historical Weather API를 통해 ERA5 재분석 일평균 2m 기온 조회
- 전 세계 24개 표본 좌표의 선택 월 평균기온 표시
- ERA5 1991~2020년 자료로 계산한 월별 평년값 대비 기온 편차
- 1940년 1월부터 최근 자료 제공 가능 월까지 월 단위 시간 슬라이더
- 월별 데이터 캐시 및 결측값 표시
- 지도 지점 클릭 시 기온·평년값·편차 표시
- 한국어 인터페이스와 모바일 반응형 레이아웃

## 데이터 출처 및 해석

- 기후 데이터: [ERA5 재분석](https://www.ecmwf.int/en/forecasts/dataset/ecmwf-reanalysis-v5) — Open-Meteo Archive API를 통해 조회
- 데이터 API: [Open-Meteo Historical Weather API](https://open-meteo.com/en/docs/historical-weather-api)
- 지도 렌더링: [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/)
- 지도 타일 스타일: [OpenFreeMap](https://openfreemap.org/)

지도에는 실제 지리 타일이 표시되지만 기후 값은 세계 24개 표본 좌표에서 조회한 값입니다. 이는 전 지구를 균일하게 대표하는 격자 자료가 아니며, 표본 평균은 면적 가중 전 지구 평균기온이 아닙니다. ERA5는 관측소 실측값 그 자체가 아니라 관측과 수치예보 모델을 결합한 재분석 자료입니다.

기준 평년값은 동일한 ERA5 자료의 1991~2020년 일별 기온을 월별로 평균해 계산합니다. 선택 월의 일별 값을 월평균으로 집계합니다. 누락된 자료를 관측값인 것처럼 보간하지 않습니다. API가 제공하지 않는 월은 오류 또는 결측으로 처리합니다.

## 아직 구현하지 않은 기능

- 홍수·가뭄·산불·산사태·해수면 상승 모델
- 인구 격자와 국내·국제 이주 모델 및 이동 화살표
- 지역 GDP·고용·소비·농업·주택 경제 모델
- 기업 생산비·공급망·입지·경영 의사결정 모델
- CMIP6 미래 전망 및 SSP 시나리오 계산
- 정책 실험과 모델 불확실성 검증

이 기능들은 현재 가상 수치로 표시하지 않습니다. 실제 데이터와 검증된 계산 모델을 연결한 뒤 구현합니다.

## 실행 및 배포

현재 프론트엔드는 정적 HTML/CSS/JavaScript이므로 index.html을 웹 서버에서 제공하면 됩니다. GitHub Pages는 정적 프론트엔드 호스팅에 사용합니다. 대규모 과학 계산과 데이터베이스가 필요한 후속 단계에서는 별도 API/백엔드와 데이터 스토리지를 추가해야 합니다.

GitHub Pages 배포:
1. 저장소의 Settings → Pages로 이동합니다.
2. Build and deployment → Source를 GitHub Actions로 설정합니다.
3. main 브랜치에 push하면 .github/workflows/pages.yml이 자동 배포합니다.
4. Actions의 배포 작업이 성공한 뒤 사이트를 확인합니다.

예상 주소: https://yjh31415.github.io/Climate.Economy/

## 기술적 주의

외부 지도 타일, MapLibre CDN, Open-Meteo API에 접속할 수 있어야 지도와 데이터가 표시됩니다. 외부 서비스 장애·요청 제한·네트워크 차단 시 데이터 로딩이 실패할 수 있습니다. API 자료의 이용 조건과 출처 표기를 준수해야 합니다.
