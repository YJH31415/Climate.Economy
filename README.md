# 기후와 경제 (Climate.Economy)

기후위기, 인구 이동, 지역 경제, 기업 경영의 상호작용을 탐색하는 한국어 인터랙티브 대시보드입니다.

## 현재 버전
- 순수 HTML/CSS/JavaScript 기반 정적 사이트
- 별도 빌드 도구, 서버, 패키지 설치 불필요
- 연도 슬라이더, 재생/일시정지, SSP 시나리오 선택, 지도 레이어 토글
- 데스크톱·모바일 반응형 레이아웃
- GitHub Actions를 통한 GitHub Pages 자동 배포

## 실행
저장소 루트의 `index.html`을 브라우저에서 열면 됩니다.

## GitHub Pages 배포
1. 저장소의 **Settings → Pages**로 이동합니다.
2. **Build and deployment → Source**를 **GitHub Actions**로 설정합니다.
3. `main` 브랜치에 변경 사항을 push하거나 Actions 탭에서 **Deploy to GitHub Pages**를 실행합니다.
4. 배포가 끝나면 Actions의 deploy 작업에 표시되는 사이트 주소를 엽니다.

예상 주소: https://yjh31415.github.io/Climate.Economy/

## 중요: 데이터 상태
현재 수치와 지도는 UI 동작을 보여주기 위한 예시값입니다. 관측값·공식 통계·검증된 예측값으로 오인하면 안 됩니다. 실제 데이터 연동 시 자료 출처, 기준기간, 공간·시간 해상도, 단위, 모델 버전, 불확실성 및 결측 처리 방법을 표시해야 합니다.

## 파일
- `index.html`: 사이트 전체(화면·스타일·상호작용)
- `.github/workflows/pages.yml`: GitHub Pages 자동 배포
- `.nojekyll`: Jekyll 처리 비활성화
