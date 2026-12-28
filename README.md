# 기후와 경제 (Climate.Economy)

기후위기, 인구 이동, 지역 경제, 기업 경영의 상호작용을 분석하는 한국어 웹 프로젝트입니다.

## 현재 구현 범위 — 전 지구 기후 격자 기반

- MapLibre GL JS와 OpenFreeMap 타일을 이용한 실제 세계 지도
- NOAA GlobalTemp 월별 전 지구 지표면 온도 편차 격자 WMS 표시 (5° × 5°)
- NOAA/PSL Precipitation Reconstruction 월별 강수율 편차 격자 WMS 표시 (2.5° × 2.5°)
- 기온·강수 레이어 전환
- 1948년 1월부터 2026년 8월까지 월별 시간 슬라이더
- 재생·일시정지 및 이전/다음 월 탐색
- 지도 위 인구 이동 방향 화살표 오버레이 토글 및 경로 클릭 설명 (현재는 가상 예시 경로이며 실제 이주량 데이터 아님)
- NOAA ERDDAP WMS에서 월별 래스터 이미지 직접 요청
- 브라우저에서 대량 ERA5 자료를 내려받는 기존 Open-Meteo 호출 경로 제거

## 데이터 출처와 해석

- NOAA Global Surface Temperature / NOAA GlobalTemp v6: https://www.psl.noaa.gov/data/gridded/data.noaaglobaltemp.html
- NOAA/PSL Precipitation Reconstruction: https://www.psl.noaa.gov/data/gridded/data.prec.html
- NOAA ERDDAP WMS: https://upwell.pfeg.noaa.gov/erddap/wms/
- 지도 렌더링: https://maplibre.org/maplibre-gl-js/docs/
- 지도 타일: https://openfreemap.org/

기온 레이어는 육상 지표 기온과 해수면 온도를 결합한 월별 지표면 온도 편차입니다. 절대 기온이 아닙니다. 격자 해상도는 5° × 5°입니다.

강수 레이어는 월별 평균 강수율의 편차(mm/day)이며 2.5° × 2.5° 격자입니다. 강수 편차는 가뭄 또는 홍수의 단서로 활용할 수 있지만 SPI/SPEI나 홍수 피해 확률과 동일하지 않습니다.

현재 공통 표시 기간은 1948년 1월부터 2026년 8월까지로 제한했습니다. 데이터 제공처가 갱신되면 최신 월을 확인한 뒤 범위를 업데이트해야 합니다. 색상은 격자 자료를 전 지구 지도에 투영한 것으로, 지역별 미세기후나 국지 재해 위험을 직접 나타내지 않습니다.

## 429 오류 대응

이전 구현은 Open-Meteo Archive API에 24개 위치의 30년치 일별 기온을 한 번에 요청했습니다. Open-Meteo는 위치·기간·변수 수에 따라 요청 비용을 계산하고 무료 API의 동시 요청도 제한하므로, 해당 구조는 429 응답을 일으킬 수 있었습니다.

현재 브라우저에서 Open-Meteo를 호출하지 않습니다. 대신 NOAA ERDDAP WMS에서 선택 월의 전 지구 격자 이미지를 요청합니다. 따라서 기존 Open-Meteo 요청 경로로 인한 429는 제거했습니다. 단, NOAA WMS 또는 지도 타일 서비스의 장애·요청 제한까지 보장하는 것은 아닙니다.

## 재해 모델 상태

- 강수 편차 시각화: 구현
- SPI/SPEI 가뭄지수: 미구현
- 유역·지형·토양수분 기반 홍수모형: 미구현
- 토양수분·증발산·유출량 자료 연결: 후속 단계
- 인구 이동 화살표: 시각화 레이어·토글 구현, 경로는 설명용 가상 예시
- 실제 국내·국제 이주량 추정 및 기후 귀인 분석: 미구현
- 경제·기업 모델: 미구현

월별 강수 편차만으로 가뭄이나 홍수 위험도를 확정하지 않습니다. SPI는 누적 강수량의 확률분포 표준화가 필요하며, SPEI는 증발산을 포함해야 합니다. 홍수모형은 강수뿐 아니라 지형고도, 토양 포화도, 유역 경계, 하천 유량 및 배수 조건을 고려해야 합니다.

## 배포

정적 사이트는 GitHub Pages에서 제공합니다. `main` 브랜치에 push하면 `.github/workflows/pages.yml`이 정적 검증 후 배포합니다.

예상 주소: https://yjh31415.github.io/Climate.Economy/

대규모 수문·기후 계산과 원자료 처리는 추후 별도 백엔드/데이터 스토리지에서 수행해야 합니다.
