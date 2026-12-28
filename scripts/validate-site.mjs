import { readFileSync } from "node:fs";
import vm from "node:vm";
const html = readFileSync("index.html", "utf8");
const failures = [];
const assert = (ok, message) => { if (!ok) failures.push(message); };
assert(/<html lang="ko">/.test(html), "한국어 문서 언어 누락");
assert(/tiles\.openfreemap\.org/.test(html), "실제 지도 타일 주소 누락");
assert(/upwell\.pfeg\.noaa\.gov\/erddap\/wms\//.test(html), "NOAA ERDDAP WMS 주소 누락");
assert(/noaa_psl_d9a4_93e4_c44f/.test(html), "NOAA GlobalTemp 데이터 ID 누락");
assert(/noaa_psl_073c_dc5d_113f/.test(html), "NOAA 강수 편차 데이터 ID 누락");
assert(/request:'GetMap'/.test(html) && /layers:dataset\+':'\+variable/.test(html), "WMS GetMap 레이어 설정 누락");
assert(/step="1"/.test(html), "월 단위 슬라이더 설정 누락");
assert(/id="flowToggle"/.test(html) && /migration-demo-arrows/.test(html), "인구 이동 방향 화살표 레이어 누락");
assert(/실제 이동 통계 아님/.test(html) && /가상 예시 경로/.test(html), "예시 이동 경로의 가상 데이터 안내 누락");
assert(!/open-meteo\.com|archive-api\.open-meteo\.com/.test(html), "기존 Open-Meteo 호출이 남아 있음");
assert(!/24개 표본 좌표|표본 지점 평균 기온/.test(html), "기존 표본 지점 데모 문구가 남아 있음");
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert(ids.length===new Set(ids).size,"중복 DOM ID");
const refs=[...html.matchAll(/\$\('([^']+)'\)/g)].map(m=>m[1]);
assert(refs.every(id=>ids.includes(id)),"존재하지 않는 DOM ID 참조");
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
assert(scripts.length===1,"인라인 스크립트 수 오류");
for(const source of scripts){try{new vm.Script(source);}catch(e){failures.push("JavaScript 문법 오류: "+e.message);}}
if(failures.length){console.error(failures.join("\n"));process.exit(1);}
console.log("정적 검증 통과: DOM, JavaScript, NOAA ERDDAP WMS, 월별 슬라이더");
