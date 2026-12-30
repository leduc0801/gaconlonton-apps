// Song ngữ: app tự chọn tiếng Việt khi máy để tiếng Việt, các ngôn ngữ khác dùng tiếng Anh.
// App đặt window.__lang trước khi trang chạy; không có thì đọc ngôn ngữ của trình duyệt.
window.EN=(function(){var l=(window.__lang||navigator.language||'vi').toLowerCase();return l.indexOf('vi')!==0})();
window.L=function(vi,en){return window.EN?en:vi};
(function(){
 if(!window.EN)return;
 var T={
  swipe:"Swipe to see what today has for you",
  cKick:"Little clock",cH:"How long to go?",
  jKick:"Today's smile",jNext:"Another one",
  fKick:"Today's fun fact",fNext:"Another fact",
  qKick:"Tiny mission",
  dKick:"Little kitchen",dNext:"Another dish",
  mKick:"How's today?",mH:"Pick a mood",m7:"Last 7 days",
  vKick:"Doodle corner",vH:"Draw anything",vP:"A wonky panda is still art.",clr:"New page",keep:"Keep it",
  muKick:"Chill music",muH:"Pick a tune",muNote:"The app plays these tunes note by note. No copyrighted music.",
  sKick:"Song of the day",sYT:"Listen on YouTube",
  rKick:"Gentle daily nudge",rH:"A tiny reminder",rP:"One note a day: days left until the weekend and the next holiday, plus a fun fact.",
  rOnL:"Daily reminder",rTimeL:"Time",rSet:"Open Settings",rTest:"Preview today's reminder",
  eH:"A little treat",eP:"You made it through every card. That's enough chill for today.",boom:"Fireworks!",dev:"More apps by gaconlonton",
  prev:"Previous card",next:"Next card",mus:"Music on or off",
  askT:"A gentle note each morning?",askP:"Every day at 8:00, a tiny note: days left until the weekend and the next holiday, plus a fun fact. You can change the time on the Reminder card.",
  askNo:"Later",askYes:"Turn on",
  tKick:"Next trip",tH:"Where to fly next?",tP:"Spin and let the universe pick a destination. Don't like it? Spin again, the universe won't mind.",tTk:"Lucky boarding pass",tWhy:"Tap spin to open your ticket",tSpin:"Spin a destination"};
 document.documentElement.lang='en';
 document.querySelectorAll('[data-t]').forEach(function(e){var v=T[e.dataset.t];if(v)e.textContent=v});
 document.querySelectorAll('[data-ta]').forEach(function(e){var v=T[e.dataset.ta];if(v)e.setAttribute('aria-label',v)});
})();
