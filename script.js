
const COURSES = [
  {id:'js-101', title:'JavaScript Fundamentals', category:'Web Development', level:'Beginner', instructor:'Ravi', lessons:[{id:'js1',title:'Intro',video:'https://www.youtube.com/embed/W6NZfCO5SIk'}], students:1240, description:'Learn JS basics.'},
  {id:'react-boot', title:'React Bootcamp', category:'Web Development', level:'Intermediate', instructor:'Ananya', lessons:[{id:'r1',title:'Intro',video:'https://www.youtube.com/embed/Ke90Tje7VS0'}], students:860, description:'React practical.'},
  {id:'ml-start', title:'Intro to ML', category:'AI & ML', level:'Beginner', instructor:'Dr Meera', lessons:[{id:'m1',title:'ML Basics',video:'https://www.youtube.com/embed/GwIo3gDZCVQ'}], students:540, description:'ML fundamentals.'}
];
const QUIZZES = {'js-101':[ {id:'q1', q:'Which keyword declares a variable in JS?', options:['let','var','const','All of the above'], a:4 } ]};

function getStore(k,d){ return JSON.parse(localStorage.getItem(k) || JSON.stringify(d)); }
function setStore(k,v){ localStorage.setItem(k, JSON.stringify(v)); }

document.addEventListener('DOMContentLoaded', ()=>{
  document.querySelectorAll('#year,#year2,#year3,#year4,#year5,#year6,#year7,#year8').forEach(e=> e && (e.textContent = new Date().getFullYear()));
  document.getElementById('total-courses') && (document.getElementById('total-courses').textContent = COURSES.length);
  document.getElementById('total-learners') && (document.getElementById('total-learners').textContent = COURSES.reduce((s,c)=>s+c.students,0));
  const featured = document.getElementById('featured'); if(featured) COURSES.slice(0,3).forEach(c=> featured.appendChild(createCourseCard(c)));
  const grid = document.getElementById('courses-grid'); if(grid){ populateCategorySelect(); COURSES.forEach(c=> grid.appendChild(createCourseCard(c,true))); }
  document.getElementById('search-input')?.addEventListener('input',(e)=> filterCourses(e.target.value));
  document.getElementById('global-search')?.addEventListener('input',(e)=> filterGlobal(e.target.value));
  document.getElementById('notif-btn')?.addEventListener('click', toggleNotifPanel);
  document.getElementById('clear-notifs')?.addEventListener('click', ()=> { setStore('edu-notifs',[]); updateNotifCount(); });
  document.getElementById('theme-toggle')?.addEventListener('click', ()=> { const cur=document.body.getAttribute('data-theme'); const next=cur==='light'?'dark':'light'; document.body.setAttribute('data-theme', next); localStorage.setItem('edu-theme',next); document.getElementById('theme-toggle').textContent = next==='light'?'🌙':'☀️'; });
  const theme = localStorage.getItem('edu-theme')||'light'; document.body.setAttribute('data-theme', theme); document.getElementById('theme-toggle') && (document.getElementById('theme-toggle').textContent = theme==='light'?'🌙':'☀️');
  if(location.pathname.endsWith('course.html')) initCoursePage();
  if(location.pathname.endsWith('dashboard.html')) initDashboard();
  if(location.pathname.endsWith('quiz.html')) initQuiz();
  
  updateNotifCount();
});

function createCourseCard(c){ const div=document.createElement('div'); div.className='course-card'; div.dataset.id=c.id; div.innerHTML = `<h4>${c.title}</h4><p>${c.description}</p><div class="meta"><div><small>${c.category} • ${c.level}</small><div class="progress" style="width:160px;margin-top:8px"><i style="width:${getCourseProgress(c.id)}%"></i></div></div><div style="text-align:right"><div>${c.students} students</div><a class="btn ghost" href="course.html?id=${c.id}">Open</a></div></div>`; return div; }

function populateCategorySelect(){ const sel=document.getElementById('category-select'); if(!sel) return; const cats=[...new Set(COURSES.map(c=>c.category))]; cats.forEach(cat=> sel.appendChild(new Option(cat,cat))); sel.addEventListener('change', ()=> filterCourses(document.getElementById('search-input')?.value||'')); }

function filterCourses(term=''){ const grid=document.getElementById('courses-grid'); if(!grid) return; const cat=document.getElementById('category-select')?.value||''; const lvl=document.getElementById('level-select')?.value||''; term=term.toLowerCase(); grid.querySelectorAll('.course-card').forEach(card=>{ const id=card.dataset.id; const course=COURSES.find(c=>c.id===id); let ok=true; if(cat && course.category!==cat) ok=false; if(lvl && course.level!==lvl) ok=false; if(term && !(course.title.toLowerCase().includes(term)||course.description.toLowerCase().includes(term))) ok=false; card.style.display = ok? '':'none'; }); }

function filterGlobal(t){ t=t.toLowerCase(); document.querySelectorAll('.course-card').forEach(card=>{ const c=COURSES.find(x=>x.id===card.dataset.id); card.style.display = (c.title.toLowerCase().includes(t)||c.description.toLowerCase().includes(t)||c.instructor.toLowerCase().includes(t))? '':'none'; }); }

function getProgress(){ return getStore('edu-progress', {}); }
function setProgress(p){ setStore('edu-progress', p); }
function getCourseProgress(id){ const p=getProgress(); const c=p[id]||{completedLessons:0,totalLessons:(COURSES.find(x=>x.id===id)?.lessons.length||1)}; return Math.round((c.completedLessons/c.totalLessons)*100); }

function initCoursePage(){ const id=new URLSearchParams(location.search).get('id')||COURSES[0].id; const course=COURSES.find(c=>c.id===id); if(!course) return; document.getElementById('course-title').textContent=course.title; document.getElementById('course-desc').textContent=`${course.category} • ${course.level} • ${course.lessons.length} lessons • Instructor: ${course.instructor}`; const ls=document.getElementById('lessons-list'); ls.innerHTML=''; const prog=getProgress(); prog[id]=prog[id]||{totalLessons:course.lessons.length,completedLessons:0,completed:{}}; setProgress(prog); course.lessons.forEach((l,idx)=>{ const li=document.createElement('li'); li.innerHTML = `<span>${idx+1}. ${l.title}</span><div><input type="checkbox" data-course="${id}" data-lesson="${l.id}" ${prog[id].completed[l.id]?'checked':''}></div>`; ls.appendChild(li); li.querySelector('input').addEventListener('change', (e)=>{ const st=getProgress(); st[id]=st[id]||{totalLessons:course.lessons.length,completedLessons:0,completed:{}}; const checked=e.target.checked; if(checked && !st[id].completed[l.id]){ st[id].completed[l.id]=true; st[id].completedLessons++; } if(!checked && st[id].completed[l.id]){ delete st[id].completed[l.id]; st[id].completedLessons--; } setProgress(st); updateProgressAcross(); }); }); setCourseVideo(course.lessons[0].video); document.getElementById('mark-complete').addEventListener('click', ()=>{ const st=getProgress(); st[id]=st[id]||{totalLessons:course.lessons.length,completedLessons:0,completed:{}}; const unchecked = course.lessons.find(l=>!st[id].completed[l.id]); if(unchecked){ st[id].completed[unchecked.id]=true; st[id].completedLessons++; setProgress(st); updateProgressAcross(); alert('Marked one lesson complete'); } else alert('All done!'); }); document.getElementById('next-lesson').addEventListener('click', ()=> changeLesson(1,course)); document.getElementById('prev-lesson').addEventListener('click', ()=> changeLesson(-1,course)); document.getElementById('open-quiz').addEventListener('click', ()=> location.href='quiz.html?course='+id); document.getElementById('enroll-btn')?.addEventListener('click', ()=>{ const e=getStore('edu-enrolled',{}); e[id]={enrolledAt:new Date()}; setStore('edu-enrolled',e); pushNotif('Enrolled in '+course.title); alert('Enrolled!'); }); updateProgressAcross(); }

function changeLesson(dir, course){ const iframe=document.getElementById('course-video'); const src=iframe.src; const idx = course.lessons.findIndex(l=> src.includes(l.video.split('/').pop())); let nextIdx = idx+dir; if(nextIdx<0) nextIdx=0; if(nextIdx>=course.lessons.length) nextIdx=course.lessons.length-1; setCourseVideo(course.lessons[nextIdx].video); }
function setCourseVideo(src){ const iframe=document.getElementById('course-video'); if(!iframe) return; iframe.src = src; }

function initDashboard(){ const list=document.getElementById('progress-list'); list.innerHTML=''; const enrolled=getStore('edu-enrolled',{}); const progress=getProgress(); Object.keys(enrolled).forEach(id=>{ const course = COURSES.find(c=>c.id===id); const p = progress[id]||{totalLessons:course.lessons.length,completedLessons:0}; const div=document.createElement('div'); div.className='progress-item'; div.innerHTML=`<div style="flex:1"><strong>${course.title}</strong><div style="color:var(--muted)">${p.completedLessons} / ${p.totalLessons} lessons</div></div><div style="width:240px"><div class="progress"><i style="width:${Math.round((p.completedLessons/p.totalLessons)*100)}%"></i></div></div><div><a class="btn ghost" href="course.html?id=${course.id}">Open</a></div>`; list.appendChild(div); }); if(Object.keys(enrolled).length===0) list.innerHTML='<div class="card">No enrolled courses. Browse <a href="courses.html">courses</a>.</div>'; const analytics = document.getElementById('analytics'); if(analytics){ analytics.innerHTML='<div class="course-card">Simple analytics available on progress.</div>'; } }

function initQuiz(){ const courseId = new URLSearchParams(location.search).get('course') || Object.keys(QUIZZES)[0]; const quiz = QUIZZES[courseId] || []; document.getElementById('quiz-title').textContent = 'Quiz'; const area = document.getElementById('quiz-area'); area.innerHTML=''; quiz.forEach((q,idx)=>{ const div=document.createElement('div'); div.className='quiz-question'; div.innerHTML = `<div><strong>${idx+1}. ${q.q}</strong></div><div>${q.options.map((opt,i)=>`<label><input type="radio" name="q${idx}" value="${i+1}"/> ${opt}</label><br/>`).join('')}</div>`; area.appendChild(div); }); const submit=document.createElement('button'); submit.className='btn primary'; submit.textContent='Submit'; submit.addEventListener('click', ()=>{ let score=0; quiz.forEach((q,idx)=>{ const sel=document.querySelector(`input[name="q${idx}"]:checked`); if(sel && parseInt(sel.value)===q.a) score++; }); const pct = Math.round((score/quiz.length)*100); document.getElementById('quiz-result').classList.remove('hidden'); document.getElementById('quiz-result').innerHTML = `<h3>Result: ${score}/${quiz.length} (${pct}%)</h3>`; const scores = getStore('edu-scores', {}); scores[courseId] = pct; setStore('edu-scores', scores); pushNotif('Quiz completed: '+pct+'%'); }); area.appendChild(submit); }

function toggleNotifPanel(){ document.getElementById('notif-panel')?.classList.toggle('hidden'); }

function updateProgressAcross(){ document.querySelectorAll('.course-card .progress > i').forEach(el=>{ const card = el.closest('.course-card'); const id = card?.dataset.id; if(id) el.style.width = getCourseProgress(id) + '%'; }); if(location.pathname.endsWith('dashboard.html')) initDashboard(); }

function goBack(){ history.back(); }
