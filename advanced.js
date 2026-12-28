const $ = id => document.getElementById(id);
const places = {
 KOR:{name:"대한민국",lat:37.5665,lon:126.9780},USA:{name:"미국",lat:38.9072,lon:-77.0369},
 CHN:{name:"중국",lat:39.9042,lon:116.4074},IND:{name:"인도",lat:28.6139,lon:77.2090},
 JPN:{name:"일본",lat:35.6762,lon:139.6503},DEU:{name:"독일",lat:52.5200,lon:13.4050},
 BRA:{name:"브라질",lat:-23.5505,lon:-46.6333},AUS:{name:"호주",lat:-33.8688,lon:151.2093},
 ZAF:{name:"남아프리카공화국",lat:-25.7461,lon:28.1881},NGA:{name:"나이지리아",lat:6.5244,lon:3.3792}
};
const state={stats:{},climate:null,foodRisk:30,supplyRisk:30,companyProfit:0,policyCost:0};
const number=n=>Number.isFinite(n)?new Intl.NumberFormat("ko-KR",{maximumFractionDigits:1}).format(n):"자료 없음";
const val=id=>Number($(id).value)||0;
const show=(id,v)=>$(id).textContent=v;
async function wb(code,indicator){
 const url=`https://api.worldbank.org/v2/country/${code}/indicator/${indicator}?format=json&per_page=70`;
 const response=await fetch(url);if(!response.ok)throw new Error("World Bank API "+response.status);
 const data=await response.json();if(!Array.isArray(data)||!Array.isArray(data[1]))return null;
 const row=data[1].find(x=>x.value!==null);return row?{value:Number(row.value),year:row.date}:null;
}
async function climate(place,model){
 const url=new URL("https://climate-api.open-meteo.com/v1/climate");
 url.search=new URLSearchParams({latitude:place.lat,longitude:place.lon,start_date:"1995-01-01",end_date:"2050-12-31",models:model,daily:"temperature_2m_mean,temperature_2m_max,precipitation_sum"}).toString();
 const response=await fetch(url);if(!response.ok)throw new Error("CMIP6 API HTTP "+response.status);
 const data=await response.json();if(!data.daily?.time)throw new Error("CMIP6 일별 자료를 받지 못했습니다.");
 const d=data.daily,groups=new Map();
 for(let i=0;i<d.time.length;i++){
  const year=Number(d.time[i].slice(0,4));if(!groups.has(year))groups.set(year,{t:[],hot:0,rain:0,days:0});
  const g=groups.get(year),t=d.temperature_2m_mean?.[i],mx=d.temperature_2m_max?.[i],p=d.precipitation_sum?.[i];
  if(Number.isFinite(t))g.t.push(t);if(Number.isFinite(mx)?mx>=30:(Number.isFinite(t)&&t>=30))g.hot++;
  if(Number.isFinite(p)){g.rain+=p;g.days++;}
 }
 const period=(a,b)=>{const list=[...groups.entries()].filter(([y])=>y>=a&&y<=b).map(([y,g])=>g);
  const temps=list.flatMap(g=>g.t),years=list.length;
  return {temp:temps.length?temps.reduce((x,y)=>x+y,0)/temps.length:null,hot:years?list.reduce((s,g)=>s+g.hot,0)/years:null,rain:years?list.reduce((s,g)=>s+g.rain,0)/years:null,years};
 };
 const base=period(1995,2014),future=period(2031,2050);
 if(!base.years||!future.years||base.temp===null||future.temp===null)throw new Error("기준/미래기간의 모델 자료가 충분하지 않습니다.");
 return {base,future,deltaTemp:future.temp-base.temp,deltaRain:(future.rain/base.rain-1)*100,model,heatMetric:"일 최고기온 30°C 초과일(모델 미제공 시 일평균기온 30°C 초과일 대체)"};
}
async function load(){
 const code=$("advCountry").value,place=places[code],model=$("advModel").value;
 $("loadAdvanced").disabled=true;show("advStatus","World Bank와 CMIP6 자료 조회 중…");
 try{
  const ids=["AG.YLD.CREL.KG","NV.AGR.TOTL.ZS","AG.PRD.FOOD.XD","TM.VAL.FOOD.ZS.UN","NE.TRD.GNFS.ZS"];
  const results=await Promise.allSettled([...ids.map(id=>wb(code,id)),climate(place,model)]);
  const keys=["yield","agShare","foodIndex","foodImport","trade"];
  keys.forEach((key,i)=>{const r=results[i],item=r.status==="fulfilled"?r.value:null;state.stats[key]=item;});
  const c=results[5];if(c.status!=="fulfilled")throw c.reason;state.climate=c.value;
  show("advYield",state.stats.yield?number(state.stats.yield.value)+" kg/ha ("+state.stats.yield.year+")":"자료 없음");
  show("advAgShare",state.stats.agShare?number(state.stats.agShare.value)+"% ("+state.stats.agShare.year+")":"자료 없음");
  show("advFoodIndex",state.stats.foodIndex?number(state.stats.foodIndex.value)+" ("+state.stats.foodIndex.year+")":"자료 없음");
  show("advFoodImport",state.stats.foodImport?number(state.stats.foodImport.value)+"% ("+state.stats.foodImport.year+")":"자료 없음");
  show("advTrade",state.stats.trade?number(state.stats.trade.value)+"% ("+state.stats.trade.year+")":"자료 없음");
  $("advHeatBase").textContent=number(state.climate.base.hot);$("advHeatBase").title=state.climate.heatMetric;
  $("advHeatFuture").textContent=number(state.climate.future.hot);$("advHeatFuture").title=state.climate.heatMetric;
  show("advTempChange",(state.climate.deltaTemp>=0?"+":"")+number(state.climate.deltaTemp)+"°C");
  show("advRainChange",(state.climate.deltaRain>=0?"+":"")+number(state.climate.deltaRain)+"%");
  show("advStatus",place.name+" · "+model+" · 모델 "+state.climate.base.years+"/"+state.climate.future.years+"개 연도 집계 완료");
  calculateAll();
 }catch(e){console.error(e);show("advStatus","조회 실패: "+e.message);}
 finally{$("loadAdvanced").disabled=false;}
}
function calculateAll(){
 const c=state.climate;
 const heatDelta=c?Math.max(0,c.future.hot-c.base.hot):0;
 const rainStress=c?Math.max(0,-c.deltaRain):0;
 const climateStress=Math.min(100,heatDelta*1.2+rainStress*.35);
 const sensitivity=val("cropSensitivity")/100,depend=val("foodImportDependence")/100;
 const observedImport=state.stats.foodImport?.value;
 const importFactor=observedImport===undefined?depend:Math.max(depend,Math.min(1,observedImport/100));
 state.foodRisk=Math.min(100,climateStress*sensitivity+importFactor*35);
 show("foodRiskResult",number(state.foodRisk)+"/100");
 const revenue=Math.max(1,val("companyRevenue")),energy=val("energyShare")/100,downtime=val("downtimeShare")/100;
 const shock=Math.min(.8,downtime+climateStress/100*.12);
 const baselineMargin=.12,energyShock=energy*.25;
 state.companyProfit=revenue*(baselineMargin-shock-energyShock);
 show("companyResult","영업이익 "+number(state.companyProfit)+"백만 US$ · 모형");
 const concentration=val("supplierConcentration")/100,substitution=val("substitutionCapacity")/100;
 const trade=Math.min(1,(state.stats.trade?.value||100)/200);
 state.supplyRisk=Math.min(100,(climateStress*.45+concentration*45+trade*20)*(1-substitution*.7));
 show("supplyRiskResult",number(state.supplyRisk)+"/100");
 updateLabels();runPolicy();
}
function runPolicy(){
 const revenue=Math.max(1,val("companyRevenue")),energy=val("energyShare")/100,downtime=val("downtimeShare")/100;
 const tax=val("carbonTax"),adapt=val("adaptInvest")/100,subsidy=val("farmSupport")/100,relief=val("reliefSupport")/100;
 const climateStress=state.climate?Math.min(100,Math.max(0,state.climate.future.hot-state.climate.base.hot)*1.2+Math.max(0,-state.climate.deltaRain)*.35):20;
 const shock=Math.min(.8,downtime+climateStress/100*.12);
 const before=revenue*(.12-shock-energy*.25);
 const carbonCost=revenue*energy*(tax/200)*.35;
 const adaptCost=revenue*adapt,subsidyCost=revenue*subsidy*.3,reliefCost=revenue*shock*relief;
 const damageAfter=shock*(1-Math.min(.75,adapt*3+relief*.25));
 const after=revenue*(.12-damageAfter-energy*.25)-carbonCost-adaptCost+reliefCost;
 const foodAfter=Math.max(0,state.foodRisk*(1-Math.min(.65,adapt*1.5+subsidy*.8)));
 const supplyAfter=Math.max(0,state.supplyRisk*(1-Math.min(.65,adapt*1.2+relief*.25)));
 show("policyProfitBefore",number(before));show("policyProfitAfter",number(after));
 show("policyFoodRisk",number(foodAfter)+"/100");show("policySupplyRisk",number(supplyAfter)+"/100");
 show("policyCost",number(adaptCost+subsidyCost+reliefCost));
 state.policyCost=adaptCost+subsidyCost+reliefCost;
}
function updateLabels(){
 [["cropSensitivity","cropSensitivityValue","%"],["foodImportDependence","foodImportValue","%"],["energyShare","energyShareValue","%"],["downtimeShare","downtimeValue","%"],["supplierConcentration","supplierValue","%"],["substitutionCapacity","substitutionValue","%"],["carbonTax","carbonTaxValue",""],["adaptInvest","adaptInvestValue","%"],["farmSupport","farmSupportValue","%"],["reliefSupport","reliefValue","%"]].forEach(([id,out,suffix])=>show(out,val(id)+suffix));
}
function reset(){
 const defaults={cropSensitivity:50,foodImportDependence:50,companyRevenue:100,energyShare:15,downtimeShare:5,supplierConcentration:60,substitutionCapacity:40,carbonTax:50,adaptInvest:5,farmSupport:10,reliefSupport:20};
 Object.entries(defaults).forEach(([id,v])=>$(id).value=v);calculateAll();
}
["cropSensitivity","foodImportDependence","companyRevenue","energyShare","downtimeShare","supplierConcentration","substitutionCapacity","carbonTax","adaptInvest","farmSupport","reliefSupport"].forEach(id=>$(id).addEventListener("input",calculateAll));
$("loadAdvanced").addEventListener("click",load);
$("runPolicy").addEventListener("click",runPolicy);
$("resetPolicy").addEventListener("click",reset);
load();
