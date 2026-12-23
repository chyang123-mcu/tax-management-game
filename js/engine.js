(function(root){
const clamp=(n,lo=0,hi=100)=>Math.max(lo,Math.min(hi,n));
const round=Math.round;
const corpTax=p=>p<=120000?0:round(Math.min(p*.2,(p-120000)*.5));
const vat=(sales,eligiblePurchases)=>round(sales*.05)-round(eligiblePurchases*.05);
const credit=(expense,tax)=>round(Math.min(expense*.15,tax*.3));
const weighted=(r)=>round(r[0]*.30+r[1]*.25+r[2]*.25+r[3]*.15+r[4]*.05);
const metrics=(rows)=>{
 const n=rows.length, sum=k=>rows.reduce((a,r)=>a+r[k],0);
 const dims=[0,1,2,3,4].map(i=>n?round(rows.reduce((a,r)=>a+r.ratings[i],0)/n):0);
 return {cash:10000000+sum('netCash'),profit:sum('profit'),tax:sum('tax'),vat:sum('vat'),compliance:n?dims[2]:100,risk:n?100-dims[3]:0,score:n?round(rows.reduce((a,r)=>a+r.score,0)/n):0,dims};
};
function eventFor(ratings,random=Math.random) {
 const roll=random(); const low=ratings[3]<70;
 if(roll<(low?.65:.20))return low?{label:'補強內控',text:'文件不足，需聘請顧問及補強流程。教學假設現金支出與損失 25,000 元。',cash:-25000}:{label:'例行覆核',text:'內部覆核完成，教學假設覆核支出與損失 5,000 元。',cash:-5000};
 if(roll>.85)return {label:'流程改善',text:'數位化減少作業成本，教學假設現金節省與收益 10,000 元。',cash:10000};
 return {label:'營運平穩',text:'本關無額外現金事件。',cash:0};
}
function settle(option,random){
 const incomeTax=option.tax??corpTax(option.taxable??option.pbt??0);
 const e=eventFor(option.ratings,random);
 const score=weighted(option.ratings);
 const profit=(option.pbt??0)-incomeTax+e.cash;
 return {tax:incomeTax,vat:option.vat??0,profit,netCash:(option.cashBeforeTax??option.pbt??0)-incomeTax+e.cash,score,ratings:option.ratings.slice(),event:e};
}
const csvCell=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s)&&typeof v!=='number')s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
const csv=(rows)=>'\uFEFF'+[['關卡','主題','決策','營所稅','營業稅應納','稅後損益','現金增減','分數','獲利','規劃','合規','風控','責任','事件'],...rows.map(r=>[r.id,r.title,r.choice,r.tax,r.vat,r.profit,r.netCash,r.score,...r.ratings,r.event.label])].map(row=>row.map(csvCell).join(',')).join('\r\n');
const api={clamp,corpTax,vat,credit,weighted,metrics,eventFor,settle,csv};if(typeof module!=='undefined')module.exports=api;else root.Engine=api;
})(globalThis);
