/* ============ ĐĂNG KÝ NGÂN HÀNG CÂU HỎI THEO LỚP ============
   Mỗi lớp: GRADES[n] = { ready, topics:{key:{n:'Tên chủ đề',n_en:'Topic name',hk:1|2}}, gen:{key:()=>câu hỏi} }
   Song ngữ: trong bộ sinh câu hỏi dùng L('tiếng Việt','English'); số dùng fmt()/fmtD() để tự đổi dấu phân cách.
   Câu hỏi trả về 1 trong 2 dạng:
     {type:'mc',  text, visual, opts:[html...], ai:<chỉ số đáp án đúng>, explain}
     {type:'num', text, visual, ans:<số nguyên>, unit, explain}
   Thêm lớp mới: tạo file questions/gradeN.js theo đúng mẫu này và khai báo trong src/index.html. */
const GRADES={};
const curHK=()=>{const m=new Date().getMonth()+1;return m>=2&&m<=7?2:1};
const GR=()=>GRADES[S.grade]&&GRADES[S.grade].ready?GRADES[S.grade]:GRADES[4];
const GNAME=(n=S.grade)=>L('Lớp ','Grade ')+n;
const TNAME=k=>TX(TP()[k],'n');
const TP=()=>GR().topics;
const GN=()=>GR().gen;
function defaultTopics(){const t=TP(),hk=curHK();const k=Object.keys(t).filter(k=>t[k].hk===hk);return k.length?k:Object.keys(t)}
function CT(){const g=S.grade;if(!S.tp[g]||!S.tp[g].length||!S.tp[g].every(k=>TP()[k]))S.tp[g]=defaultTopics();return S.tp[g]}
function CS(){return S.st[S.grade]=S.st[S.grade]||{}}
