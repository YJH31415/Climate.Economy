import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync("index.html", "utf8");
const failures = [];
const assert = (condition, message) => { if (!condition) failures.push(message); };

assert(/<html lang="ko">/.test(html), "문서 언어가 한국어(ko)가 아닙니다.");
assert(/tiles\.openfreemap\.org/.test(html), "실제 지도 타일 스타일 주소가 없습니다.");
assert(/psl\.noaa\.gov\/thredds\/wms/.test(html), "NOAA THREDDS WMS 주소가 없습니다.");
assert(/noaaglobaltemp\/v6\/air\.mon\.anom\.v6\.nc/.test(html), "NOAA 전 지구 기온 격자 자료가 없습니다.");
assert(/Datasets\/prec\/precip\.mon\.anom\.nc/.test(html), "NOAA 전 지구 강수 편차 자료가 없습니다.");
assert(/LAYERS:variable/.test(html) && /REQUEST:'GetMap'/.test(html), "WMS 지도 이미지 요청 구성이 없습니다.");
assert(/step="1"/.test(html), "시간 슬라이더가 월 단위로 설정되지 않았습니다.");
assert(!/open-meteo\.com|archive-api\.open-meteo\.com/.test(html), "이전 Open-Meteo 요청 경로가 남아 있습니다.");
assert(!/24개 표본 좌표|표본 지점 평균 기온/.test(html), "이전 표본 지점 데모 UI가 남아 있습니다.");

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
const duplicateIds = ids.filter((id, i) => ids.indexOf(id) !== i);
assert(duplicateIds.length === 0, "중복 DOM id: " + [...new Set(duplicateIds)].join(", "));

const references = [...html.matchAll(/\$\('([^']+)'\)/g)].map(m => m[1]);
const missing = [...new Set(references.filter(id => !ids.includes(id)))];
assert(missing.length === 0, "존재하지 않는 DOM id 참조: " + missing.join(", "));

const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
assert(inlineScripts.length === 1, "인라인 애플리케이션 스크립트 수가 예상과 다릅니다.");
for (const [i, source] of inlineScripts.entries()) {
  try { new vm.Script(source, { filename: "index.inline-" + i + ".js" }); }
  catch (error) { failures.push("JavaScript 문법 오류: " + error.message); }
}

if (failures.length) {
  console.error("사이트 정적 검증 실패:");
  for (const failure of failures) console.error("- " + failure);
  process.exit(1);
}
console.log("사이트 정적 검증 통과: HTML, DOM 참조, JavaScript, NOAA WMS 격자 연결");
