
import React, {useEffect, useMemo, useRef, useState} from 'react';
import { createRoot } from 'react-dom/client';
import { Home, Heart, CalendarDays, Plus, Trash2, Star , Palette, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Check, BookOpen, Briefcase, House, Dumbbell, Camera, Gift, Music, ShoppingBag, ListChecks } from 'lucide-react';
import './style.css';

const pad = (n) => String(n).padStart(2,'0');
const todayISO = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone:'Asia/Seoul',
    year:'numeric',
    month:'2-digit',
    day:'2-digit'
  }).formatToParts(new Date()).reduce((acc,p)=>{ acc[p.type]=p.value; return acc; }, {});
  return `${parts.year}-${parts.month}-${parts.day}`;
};
const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseISODate = (iso) => {
  const [y,m,d] = iso.split('-').map(Number);
  return new Date(y, m-1, d, 12, 0, 0);
};
const startOfMonthFromISO = (iso) => {
  const [y,m] = iso.split('-').map(Number);
  return new Date(y, m-1, 1, 12, 0, 0);
};

const moveInArray = (arr, id, dir) => {
  const index = arr.findIndex(x => x.id === id);
  const target = index + dir;
  if(index < 0 || target < 0 || target >= arr.length) return arr;
  const next = [...arr];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
};


function OrderChevronUp(){
  return (
    <svg className="order-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5.5 15.5L12 9l6.5 6.5" />
    </svg>
  );
}

function OrderChevronDown(){
  return (
    <svg className="order-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5.5 8.5L12 15l6.5-6.5" />
    </svg>
  );
}


const themes = {
  strawberry: {name:'Strawberry', primary:'#ec6f9d', soft:'#ffe8f1', softer:'#fff7fa', border:'#f8bad0', text:'#5a2638', card:'#fffdfd', pattern:'#ffd6e5'},
  lemon: {name:'Lemon', primary:'#e2b43f', soft:'#fff2bf', softer:'#fffdf3', border:'#f0cf72', text:'#493922', card:'#fffef8', pattern:'#ffe79a'},
  lavender: {name:'Lavender', primary:'#a985dd', soft:'#eee4ff', softer:'#fbf8ff', border:'#d5bdf3', text:'#46335e', card:'#fffdfd', pattern:'#e8d9ff'},
  sky: {name:'Sky', primary:'#6aa7df', soft:'#e2f1ff', softer:'#f8fcff', border:'#b9d9f5', text:'#243d55', card:'#fffdfd', pattern:'#cfe9ff'},
  mocha: {name:'Mocha', primary:'#9b6b53', soft:'#f2e1d7', softer:'#fff9f5', border:'#d8b9a8', text:'#412b22', card:'#fffdfb', pattern:'#e9d0c1'},
  midnight: {name:'Midnight', primary:'#f074a5', soft:'#35323e', softer:'#1f1e26', border:'#5d5362', text:'#fff6fb', card:'#2a2833', pattern:'#3b3744'},
};

const defaultShopping = [
  {id:'milk', emoji:'🥛', name:'Milk', count:2, subtitle:'needed, not wanted'},
  {id:'cookie', emoji:'🍪', name:'Cookie', count:0, subtitle:'tiny things i treasure'},
  {id:'cake', emoji:'🍰', name:'Cake', count:0, subtitle:"one day, i'll get it"},
  {id:'camera', emoji:'📷', name:'Camera', count:1, subtitle:'things to capture'},
  {id:'plush', emoji:'🧸', name:'Plush', count:0, subtitle:'soft little friends'},
];

const defaultTaskCats = [
  {id:'today', emoji:'🔥', name:'Today', smart:true, color:'#ff7b7b'},
  {id:'important', emoji:'⭐', name:'Important', smart:true, color:'#f4b533'},
  {id:'study', emoji:'📖', name:'Study', color:'#46a7df'},
  {id:'work', emoji:'💼', name:'Work', color:'#ec5f94'},
  {id:'home', emoji:'🏠', name:'Home', color:'#f2ae2e'},
  {id:'personal', emoji:'💗', name:'Personal', color:'#f586b6'},
  {id:'health', emoji:'🏋️', name:'Health', color:'#69bd65'},
];

function App(){
  const [themeKey,setThemeKey]=useState(()=>localStorage.getItem('dw_theme')||'strawberry');
  const theme=themes[themeKey];
  const [page,setPage]=useState('tasks');
  const [taskCats,setTaskCats]=useState(()=>{
    const saved = localStorage.getItem('dw_task_categories');
    if(saved) { try { return JSON.parse(saved); } catch(e) {} }
    return defaultTaskCats;
  });
  const [shoppingCats,setShoppingCats]=useState(()=>{
    const saved = localStorage.getItem('dw_shopping_categories');
    if(saved) { try { return JSON.parse(saved); } catch(e) {} }
    return defaultShopping;
  });
  const [shoppingItems,setShoppingItems]=useState(()=>{
    const saved = localStorage.getItem('dw_shopping_items');
    if(saved) { try { return JSON.parse(saved); } catch(e) {} }
    return {
      milk:[
        {id:101,title:'27 inch QHD monitor',photo:'🖥️',remind:'worried about blurry monitor',price:'178000',link:'coupang.com',bookmarked:false},
        {id:102,title:'pink keyboard',photo:'⌨️',remind:'for better desk setup',price:'53000',link:'coupang.com',bookmarked:false}
      ],
      cookie:[],
      cake:[],
      camera:[{id:201,title:'pink digital camera',photo:'📷',remind:'capture soft moments',price:'45000',link:'',bookmarked:false}],
      plush:[]
    };
  });
  const [selectedTaskCat,setSelectedTaskCat]=useState('work');
  const [selectedShop,setSelectedShop]=useState(null);
  const [selectedDate,setSelectedDate]=useState(todayISO());
  const [viewMonth,setViewMonth]=useState(()=>startOfMonthFromISO(todayISO()));
  const [tasks,setTasks]=useState(()=>{
    const saved = localStorage.getItem('dw_tasks');
    if(saved) { try { return JSON.parse(saved); } catch(e) {} }
    return [
      {id:1, title:'Finish portfolio', cat:'work', date:'2026-07-01', priority:'High', done:false, important:true},
      {id:2, title:'Reply to client email', cat:'work', date:'2026-07-01', priority:'Medium', done:false, important:false},
      {id:3, title:'Team meeting', cat:'work', date:'2026-07-01', priority:'Medium', done:true, important:false},
      {id:4, title:'English homework', cat:'study', date:'2026-07-01', priority:'High', done:false, important:false},
      {id:5, title:'Read a book', cat:'study', date:'2026-07-01', priority:'Low', done:false, important:false},
      {id:6, title:'Laundry', cat:'home', date:'2026-07-01', priority:'Medium', done:false, important:false},
      {id:7, title:'30 min workout', cat:'health', date:'2026-07-01', priority:'Low', done:false, important:false},
    ];
  });
  const [newTask,setNewTask]=useState('');
  const [newPriority,setNewPriority]=useState('Medium');
  const [taskFilter,setTaskFilter]=useState(()=>localStorage.getItem('dw_task_filter')||'all');
  const [editingTaskCatId,setEditingTaskCatId]=useState(null);
  const [editingTaskCatName,setEditingTaskCatName]=useState('');

  function startEditTaskCategory(cat,e){
    e?.stopPropagation?.();
    if(cat.smart) return;
    setEditingTaskCatId(cat.id);
    setEditingTaskCatName(cat.name);
  }

  function saveEditTaskCategory(id){
    const name = editingTaskCatName.trim();
    if(name) updateTaskCategory(id,{name});
    setEditingTaskCatId(null);
    setEditingTaskCatName('');
  }

  useEffect(()=>localStorage.setItem('dw_theme', themeKey), [themeKey]);
  useEffect(()=>localStorage.setItem('dw_task_filter', taskFilter), [taskFilter]);
  useEffect(()=>localStorage.setItem('dw_tasks', JSON.stringify(tasks)), [tasks]);
  useEffect(()=>localStorage.setItem('dw_task_categories', JSON.stringify(taskCats)), [taskCats]);
  useEffect(()=>localStorage.setItem('dw_shopping_categories', JSON.stringify(shoppingCats)), [shoppingCats]);
  useEffect(()=>localStorage.setItem('dw_shopping_items', JSON.stringify(shoppingItems)), [shoppingItems]);

  const setPageSafe=(p)=>{setPage(p); if(p!=='shopping') setSelectedShop(null)}
  const activeCat = taskCats.find(c=>c.id===selectedTaskCat)||taskCats.find(c=>!c.smart)||taskCats[0];

  const visibleTasks = useMemo(()=>{
    if(page==='calendar') return tasks.filter(t=>t.date===selectedDate);
    if(selectedTaskCat==='today') return tasks.filter(t=>t.date===todayISO());
    if(selectedTaskCat==='important') return tasks.filter(t=>t.important);
    return tasks.filter(t=>t.cat===selectedTaskCat);
  },[tasks,selectedTaskCat,page,selectedDate]);

  function addTask(){
    const title=newTask.trim();
    if(!title) return;
    const fallback = taskCats.find(c=>!c.smart)?.id || 'work';
    const cat = selectedTaskCat==='today'||selectedTaskCat==='important'?fallback:selectedTaskCat;
    setTasks(prev=>[{id:Date.now(), title, cat, date:selectedTaskCat==='today'?todayISO():selectedDate, priority:newPriority, done:false, important:false},...prev]);
    setNewTask('');
  }

  function addTaskCategory(){
    const emoji = prompt('Category emoji?', '📌');
    if(emoji===null) return;
    const name = prompt('Category name?', 'New Category');
    if(!name || !name.trim()) return;
    const colors = ['#46a7df','#ec5f94','#f2ae2e','#f586b6','#69bd65','#a985dd'];
    const id = 'task_' + Date.now();
    setTaskCats(prev=>[...prev,{id, emoji:emoji.trim() || '📌', name:name.trim(), color:colors[prev.length % colors.length]}]);
    setSelectedTaskCat(id);
    setPageSafe('tasks');
  }
  function deleteTaskCategory(cat){
    if(cat.smart) return;
    if(!confirm(`Delete ${cat.name} category? Tasks inside it will move to Study.`)) return;
    const fallback = taskCats.find(c=>!c.smart && c.id!==cat.id)?.id || 'study';
    setTasks(prev=>prev.map(t=>t.cat===cat.id ? {...t, cat:fallback} : t));
    setTaskCats(prev=>prev.filter(c=>c.id!==cat.id));
    if(selectedTaskCat===cat.id) setSelectedTaskCat(fallback);
  }
  function renameTaskCategory(cat){
    const emoji = prompt('Category emoji?', cat.emoji);
    if(emoji===null) return;
    const name = prompt('Category name?', cat.name);
    if(!name || !name.trim()) return;
    setTaskCats(prev=>prev.map(c=>c.id===cat.id ? {...c, emoji:(emoji.trim()||c.emoji), name:name.trim()} : c));
  }

  function updateTaskCategory(catId, patch){
    setTaskCats(prev=>prev.map(c=>c.id===catId ? {...c, ...patch} : c));
  }
  function addShoppingCategory(){
    const emoji = prompt('Category emoji?', '🎁');
    if(emoji===null) return;
    const name = prompt('Category name?', 'New Category');
    if(!name || !name.trim()) return;
    const id = 'shop_' + Date.now();
    setShoppingCats(prev=>[...prev,{id, emoji:emoji.trim() || '🎁', name:name.trim(), count:0, subtitle:'new little wishes'}]);
    setShoppingItems(prev=>({...prev,[id]:[]}));
    setSelectedShop(id);
    setPage('shopping');
  }
  function deleteShoppingCategory(cat){
    if(!confirm(`Delete ${cat.name} category?`)) return;
    setShoppingCats(prev=>prev.filter(c=>c.id!==cat.id));
    setShoppingItems(prev=>{ const next={...prev}; delete next[cat.id]; return next; });
    if(selectedShop===cat.id) setSelectedShop(null);
  }
  function renameShoppingCategory(cat){
    const emoji = prompt('Category emoji?', cat.emoji);
    if(emoji===null) return;
    const name = prompt('Category name?', cat.name);
    if(!name || !name.trim()) return;
    const subtitle = prompt('Subtitle?', cat.subtitle || 'new little wishes');
    if(subtitle===null) return;
    setShoppingCats(prev=>prev.map(c=>c.id===cat.id ? {...c, emoji:(emoji.trim()||c.emoji), name:name.trim(), subtitle:subtitle.trim() || c.subtitle} : c));
    setSelectedShop(cat.id);
    setPage('shopping');
  }

  function moveTaskCategory(id, dir){
    setTaskCats(prev=>{
      const smart = prev.filter(c=>c.smart);
      const regular = prev.filter(c=>!c.smart);
      const moved = moveInArray(regular, id, dir);
      return [...smart, ...moved];
    });
  }
  function moveShoppingCategory(id, dir){
    setShoppingCats(prev=>moveInArray(prev, id, dir));
  }

  const doneCount = visibleTasks.filter(t=>t.done).length;
  const progress = visibleTasks.length ? Math.round(doneCount/visibleTasks.length*100) : 0;

  function exportBackup(){
    const data = {
      version: 'dear-wish-v39',
      exportedAt: new Date().toISOString(),
      themeKey,
      taskCats,
      shoppingCats,
      shoppingItems,
      tasks
    };
    const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `dear-wish-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function importBackupFile(file){
    if(!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || '{}'));
        if(!data || typeof data !== 'object') throw new Error('Invalid backup file');
        if(data.themeKey && themes[data.themeKey]) setThemeKey(data.themeKey);
        if(Array.isArray(data.taskCats)) setTaskCats(data.taskCats);
        if(Array.isArray(data.shoppingCats)) setShoppingCats(data.shoppingCats);
        if(data.shoppingItems && typeof data.shoppingItems === 'object') setShoppingItems(data.shoppingItems);
        if(Array.isArray(data.tasks)) setTasks(data.tasks);
        alert('Dear Wish backup restored! 🎀');
      } catch(e) {
        alert('This backup file could not be restored.');
      }
    };
    reader.readAsText(file);
  }

  return <div className="app" style={{
    '--primary':theme.primary,'--soft':theme.soft,'--softer':theme.softer,'--border':theme.border,'--text':theme.text,'--card':theme.card,'--pattern':theme.pattern
  }}>
    <aside className="sidebar">
      <div className="brand" onClick={()=>setPageSafe('home')}>
        <img src="/icon.png"/>
        <div><h1>Dear Wish</h1><p>collecting things<br/>i love...<br/>♡</p></div>
      </div>
      <nav className="nav">
        <button className={page==='home'?'active':''} onClick={()=>setPageSafe('home')}><Home size={18}/>Home</button>
        <button className={page==='bookmarks'?'active':''} onClick={()=>setPageSafe('bookmarks')}><Heart size={18}/>Bookmarks</button>
        <button className={page==='calendar'?'active':''} onClick={()=>setPageSafe('calendar')}><CalendarDays size={18}/>Calendar</button>

        <SectionTitle title="Tasks"/>
        {taskCats.map(c=><button key={c.id} className={(page==='tasks'&&selectedTaskCat===c.id)?'active cat-row':'cat-row'} onClick={()=>{setPageSafe('tasks');setSelectedTaskCat(c.id); if(c.id==='today') setSelectedDate(todayISO())}} onDoubleClick={(e)=>startEditTaskCategory(c,e)}>
          <span className="emoji">{c.emoji}</span>
          {(!c.smart && editingTaskCatId===c.id) ? (
            <input
              className="cat-name-input"
              value={editingTaskCatName}
              autoFocus
              onClick={e=>e.stopPropagation()}
              onChange={e=>setEditingTaskCatName(e.target.value)}
              onBlur={()=>saveEditTaskCategory(c.id)}
              onKeyDown={e=>{
                if(e.key==='Enter') saveEditTaskCategory(c.id);
                if(e.key==='Escape'){ setEditingTaskCatId(null); setEditingTaskCatName(''); }
              }}
            />
          ) : (
            <span className="cat-name" title={c.smart?'Fixed smart category':'Click to edit'} onClick={(e)=>startEditTaskCategory(c,e)}>{c.name}</span>
          )}
          <i style={{background:c.color}}/>
          {!c.smart && <span className="move-mini" aria-label="Move category"><em onClick={(e)=>{e.stopPropagation();moveTaskCategory(c.id,-1)}}>⌃</em><em onClick={(e)=>{e.stopPropagation();moveTaskCategory(c.id,1)}}>⌄</em></span>}
          {!c.smart && <span className="cat-x" title="Delete category" onClick={(e)=>{e.stopPropagation();deleteTaskCategory(c)}}>×</span>}
        </button>)}
        <button onClick={addTaskCategory}><Plus size={16}/>New Category</button>

        <SectionTitle title="Shopping"/>
        <button className={page==='shopping' && !selectedShop?'active':''} onClick={()=>{setPage('shopping');setSelectedShop(null)}}><ShoppingBag size={17}/>Shopping</button>
        {shoppingCats.map(s=><button key={s.id} className={(page==='shopping'&&selectedShop===s.id)?'active cat-row':'cat-row'} onClick={()=>{setPage('shopping');setSelectedShop(s.id)}} onDoubleClick={()=>renameShoppingCategory(s)}>
          <span className="emoji">{s.emoji}</span><span className="cat-name">{s.name}</span><b>{(shoppingItems[s.id]||[]).length}</b>
          <span className="move-mini" aria-label="Move category"><em onClick={(e)=>{e.stopPropagation();moveShoppingCategory(s.id,-1)}}>⌃</em><em onClick={(e)=>{e.stopPropagation();moveShoppingCategory(s.id,1)}}>⌄</em></span>
          <span className="cat-edit" title="Edit category" onClick={(e)=>{e.stopPropagation();renameShoppingCategory(s)}}>✎</span>
          <span className="cat-x" title="Delete category" onClick={(e)=>{e.stopPropagation();deleteShoppingCategory(s)}}>×</span>
        </button>)}
        <button onClick={addShoppingCategory}><Plus size={16}/>New Category</button>

        <div className="bottom">
          <button className={page==='decor'?'active':''} onClick={()=>setPageSafe('decor')}><Palette size={18}/>Decor</button>

        </div>
      </nav>
    </aside>
    <main className="main">
      <header className="top">
        <div></div><div className="top-ribbon">🎀</div>
        <div className="top-actions"><select value={themeKey} onChange={e=>setThemeKey(e.target.value)} aria-label="Theme">{Object.entries(themes).map(([k,v])=><option key={k} value={k}>{v.name}</option>)}</select></div>
      </header>
      {page==='tasks' && <TasksPage activeCat={activeCat} visibleTasks={visibleTasks} tasks={tasks} setTasks={setTasks} newTask={newTask} setNewTask={setNewTask} addTask={addTask} newPriority={newPriority} setNewPriority={setNewPriority} progress={progress} doneCount={doneCount} selectedDate={selectedDate} setSelectedDate={setSelectedDate} setPage={setPage} setSelectedTaskCat={setSelectedTaskCat} taskFilter={taskFilter} setTaskFilter={setTaskFilter} updateTaskCategory={updateTaskCategory}/>}
      {page==='calendar' && <CalendarPage viewMonth={viewMonth} setViewMonth={setViewMonth} tasks={tasks} selectedDate={selectedDate} setSelectedDate={setSelectedDate} setPage={setPage} setSelectedTaskCat={setSelectedTaskCat}/>}
      {page==='shopping' && <ShoppingPage selectedShop={selectedShop} setSelectedShop={setSelectedShop} shoppingCats={shoppingCats} addShoppingCategory={addShoppingCategory} renameShoppingCategory={renameShoppingCategory} deleteShoppingCategory={deleteShoppingCategory} shoppingItems={shoppingItems} setShoppingItems={setShoppingItems} setShoppingCats={setShoppingCats}/>}
      {page==='home' && <HomePage tasks={tasks} shoppingItems={shoppingItems} setPage={setPage} setPageSafe={setPageSafe} setSelectedTaskCat={setSelectedTaskCat} setSelectedShop={setSelectedShop}/>}
      {page==='bookmarks' && <BookmarksPage tasks={tasks} shoppingItems={shoppingItems} shoppingCats={shoppingCats} setPage={setPage} setSelectedShop={setSelectedShop}/>}
      {page==='decor' && <DecorPage themeKey={themeKey} setThemeKey={setThemeKey} exportBackup={exportBackup} importBackupFile={importBackupFile}/>}
    </main>
  </div>
}

function SectionTitle({title}){ return <div className="section-title">{title}<span>⌄</span></div> }


function TasksPage({activeCat,visibleTasks,tasks,setTasks,newTask,setNewTask,addTask,newPriority,setNewPriority,progress,doneCount,selectedDate,setSelectedDate,setPage,setSelectedTaskCat,taskFilter,setTaskFilter,updateTaskCategory}){
  function moveTaskItem(id, dir, orderList){
    const idx = orderList.findIndex(t=>t.id===id);
    const target = orderList[idx + dir];
    if(!target) return;
    setTasks(prev=>{
      const next=[...prev];
      const a=next.findIndex(t=>t.id===id);
      const b=next.findIndex(t=>t.id===target.id);
      if(a<0 || b<0) return prev;
      [next[a], next[b]]=[next[b], next[a]];
      return next;
    });
  }
  const [moreOpen,setMoreOpen]=useState(false);
  const todo = visibleTasks.filter(t=>!t.done);
  const done = visibleTasks.filter(t=>t.done);
  const filteredTasks = taskFilter==='todo' ? todo : taskFilter==='completed' ? done : visibleTasks;
  const taskPageDate = activeCat.id==='today' ? todayISO() : selectedDate;
  function exportTasks(){
    const text = visibleTasks.map(t=>`${t.done?'✓':'☐'} ${t.title} (${t.date} · ${t.priority})`).join('\n');
    navigator.clipboard?.writeText(text);
    alert('Tasks copied to clipboard.');
    setMoreOpen(false);
  }
  function clearCompleted(){
    if(confirm('Delete completed tasks in this list?')){
      const ids = new Set(done.map(t=>t.id));
      setTasks(prev=>prev.filter(t=>!ids.has(t.id)));
    }
    setMoreOpen(false);
  }
  return <div className="content task-layout">
    <section className="center-panel">
      <div className="page-title">
        {activeCat.smart ? (
          <>
            <span className="cat-icon static-emoji" title="Smart category">{activeCat.emoji}</span>
            <div className="editable-heading">
              <h2 className="static-main-title">{activeCat.name}</h2>
              <p className="static-subtitle-line">{activeCat.note || 'Keep going, you’re doing great! 🎀'}</p>
            </div>
          </>
        ) : (
          <>
            <input
              className="cat-icon editable-emoji"
              value={activeCat.emoji}
              onChange={e=>updateTaskCategory(activeCat.id,{emoji:e.target.value})}
              title="Click to edit emoji"
            />
            <div className="editable-heading">
              <input
                className="editable-main-title"
                value={activeCat.name}
                onChange={e=>updateTaskCategory(activeCat.id,{name:e.target.value})}
                title="Click to edit title"
              />
              <input
                className="editable-subtitle-line"
                value={activeCat.note || 'Keep going, you’re doing great! 🎀'}
                onChange={e=>updateTaskCategory(activeCat.id,{note:e.target.value})}
                title="Click to edit subtitle"
              />
            </div>
          </>
        )}
        <div className="mini-actions clean"></div>
      </div>
      <div className="progress-card"><span>Today’s Progress</span><div className="bar"><div style={{width:progress+'%'}}/></div><b>{doneCount} / {visibleTasks.length}</b></div>
      <div className="add-card">
        <input placeholder="+ Add a new task..." value={newTask} onChange={e=>setNewTask(e.target.value)} onKeyDown={e=>{if(e.key==='Enter') addTask()}}/>
        <input type="date" value={taskPageDate} onChange={e=>setSelectedDate(e.target.value)} disabled={activeCat.id==='today'} title={activeCat.id==='today'?'Today is fixed to Korean date':'Choose date'}/>
        <select value={newPriority} onChange={e=>setNewPriority(e.target.value)}><option>High</option><option>Medium</option><option>Low</option></select>
        <button onClick={addTask}>Add Task</button>
      </div>
      <div className="tabs task-filters" role="tablist" aria-label="Task filters">
        <button className={taskFilter==='all'?'active':''} onClick={()=>setTaskFilter('all')}>All <em>{visibleTasks.length}</em></button>
        <button className={taskFilter==='todo'?'active':''} onClick={()=>setTaskFilter('todo')}>To-do <em>{todo.length}</em></button>
        <button className={taskFilter==='completed'?'active':''} onClick={()=>setTaskFilter('completed')}>Completed <em>{done.length}</em></button>
      </div>
      <div className="task-list">
        {taskFilter==='all' ? <>
          {todo.map(t=><TaskCard key={t.id} t={t} setTasks={setTasks} orderList={todo} onMove={moveTaskItem}/>)}
          {done.length>0 && <div className="completed-title">⌄ Completed</div>}
          {done.map(t=><TaskCard key={t.id} t={t} setTasks={setTasks} orderList={done} onMove={moveTaskItem}/>)}
        </> : filteredTasks.length ? filteredTasks.map(t=><TaskCard key={t.id} t={t} setTasks={setTasks} orderList={filteredTasks} onMove={moveTaskItem}/>) : <div className="empty-state">Nothing here yet 🎀</div>}
      </div>
    </section>
    <RightAgenda tasks={visibleTasks} date={taskPageDate} setSelectedDate={setSelectedDate} setPage={setPage} setSelectedTaskCat={setSelectedTaskCat}/>
  </div>
}

function TaskCard({t,setTasks,orderList=[],onMove}){
  return <div className={'task-card '+(t.done?'done':'')}>
    <input type="checkbox" checked={t.done} onChange={()=>setTasks(prev=>prev.map(x=>x.id===t.id?{...x,done:!x.done}:x))}/>
    <div className="task-info">
      <input
        className="task-title-input"
        value={t.title}
        onChange={e=>setTasks(prev=>prev.map(x=>x.id===t.id?{...x,title:e.target.value}:x))}
        placeholder="Task title"
        title="Click to edit task"
      />
      <p>📅 {t.date} · {t.priority==='High'?'🌺':t.priority==='Medium'?'🌼':'🌿'}{t.priority} · {t.cat}</p>
    </div>
    <div className="order-controls">
      <button disabled={orderList.findIndex(x=>x.id===t.id)<=0} onClick={()=>onMove?.(t.id,-1,orderList)}><OrderChevronUp/></button>
      <button disabled={orderList.findIndex(x=>x.id===t.id)>=orderList.length-1} onClick={()=>onMove?.(t.id,1,orderList)}><OrderChevronDown/></button>
    </div>
    <button className="star" onClick={()=>setTasks(prev=>prev.map(x=>x.id===t.id?{...x,important:!x.important}:x))}>{t.important?'★':'☆'}</button>
    <button className="trash" onClick={()=>{if(confirm('Delete this task?')) setTasks(prev=>prev.filter(x=>x.id!==t.id))}}><Trash2 size={18}/></button>
  </div>
}

function RightAgenda({tasks,date,setSelectedDate,setPage,setSelectedTaskCat}){
  const grouped = ['study','work','home','health','personal'].map(cat=>({cat,items:tasks.filter(t=>t.cat===cat)})).filter(g=>g.items.length);
  return <aside className="right-panel">
    <MiniCalendar date={date} tasks={tasks} setSelectedDate={setSelectedDate} setPage={setPage} setSelectedTaskCat={setSelectedTaskCat}/>
    <div className="day-card"><h3>{parseISODate(date).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',weekday:'short'})} <span>{tasks.length} tasks</span></h3>
    {grouped.map(g=><div className="agenda-group" key={g.cat}><h4>{g.cat}<b>{g.items.length}</b></h4>{g.items.map(i=><label key={i.id}><input type="checkbox" checked={i.done} readOnly/> {i.title}</label>)}</div>)}</div>
  </aside>
}

function MiniCalendar({date,tasks,setSelectedDate,setPage,setSelectedTaskCat}){
  const base = parseISODate(date);
  const year=base.getFullYear(), month=base.getMonth();
  const first=new Date(year,month,1,12,0,0); const start=first.getDay();
  const days=new Date(year,month+1,0,12,0,0).getDate();
  const cells=[];
  for(let i=0;i<start;i++) cells.push(null);
  for(let d=1;d<=days;d++) cells.push(new Date(year,month,d,12,0,0));
  while(cells.length<35) cells.push(null);
  return <div className="mini-calendar">
    <div><b>{base.toLocaleString('en-US',{month:'long'})} {year}</b></div>
    <div className="weekday">{['Su','Mo','Tu','We','Th','Fr','Sa'].map(w=><span key={w}>{w}</span>)}</div>
    <div className="mini-grid">{cells.map((d,i)=>{
      const iso=d?fmt(d):''; const count=tasks.filter(t=>t.date===iso).length;
      return <button key={i} className={iso===date?'sel':''} disabled={!d} onClick={()=>{setSelectedDate(iso);setSelectedTaskCat('today');setPage('tasks')}}>{d?.getDate()}{count>0 && <em/>}</button>
    })}</div>
    <button onClick={()=>{setSelectedDate(todayISO());setSelectedTaskCat('today');setPage('tasks')}}>Today</button>
  </div>
}

function CalendarPage({viewMonth,setViewMonth,tasks,setSelectedDate,setPage,setSelectedTaskCat}){
  const year=viewMonth.getFullYear(), month=viewMonth.getMonth();
  const first=new Date(year,month,1,12,0,0); const start=first.getDay();
  const days=new Date(year,month+1,0,12,0,0).getDate();
  const cells=[];
  for(let i=0;i<start;i++) cells.push(null);
  for(let d=1;d<=days;d++) cells.push(new Date(year,month,d,12,0,0));
  while(cells.length%7) cells.push(null);
  const monthName=viewMonth.toLocaleString('en-US',{month:'long'});
  return <div className="content single">
    <div className="calendar-head"><button onClick={()=>setViewMonth(new Date(year,month-1,1))}>‹</button><h2>{monthName} {year}</h2><button onClick={()=>setViewMonth(new Date(year,month+1,1))}>›</button><input type="number" value={year} onChange={e=>setViewMonth(new Date(Number(e.target.value),month,1))}/><button onClick={()=>setViewMonth(startOfMonthFromISO(todayISO()))}>Today</button></div>
    <div className="big-calendar"><div className="weekrow">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(w=><b key={w}>{w}</b>)}</div>{cells.map((d,i)=>{const iso=d?fmt(d):''; const count=tasks.filter(t=>t.date===iso).length; return <button key={i} className={!d?'muted':''} onClick={()=>{if(d){setSelectedDate(iso);setSelectedTaskCat('today');setPage('tasks')}}}>{d&&<><strong>{d.getDate()}</strong>{count>0&&<em className="task-dot" title={`${count} task${count>1?'s':''}`}></em>}</>}</button>})}</div>
  </div>
}



function ShoppingPage({selectedShop,setSelectedShop,shoppingCats,addShoppingCategory,renameShoppingCategory,deleteShoppingCategory,shoppingItems,setShoppingItems,setShoppingCats}){
  const cat = shoppingCats.find(x=>x.id===selectedShop);

  const blankItem = () => ({
    id: Date.now() + Math.floor(Math.random()*999),
    title: '',
    photo: '',
    remind: '',
    price: '',
    link: '',
    bookmarked: false,
    done: false
  });

  function updateWishItem(catId,itemId,patch){
    setShoppingItems(prev=>({
      ...prev,
      [catId]:(prev[catId]||[]).map(x=>x.id===itemId ? {...x,...patch} : x)
    }));
  }

  function addWishItem(catId){
    setShoppingItems(prev=>({...prev,[catId]:[...(prev[catId]||[]), blankItem()]}));
  }

  function deleteWishItem(catId,itemId){
    if(!confirm('Delete this wishlist item?')) return;
    setShoppingItems(prev=>({...prev,[catId]:(prev[catId]||[]).filter(x=>x.id!==itemId)}));
  }

  function moveWishItem(catId,itemId,dir){
    setShoppingItems(prev=>({...prev,[catId]:moveInArray(prev[catId]||[], itemId, dir)}));
  }

  function toggleWishBookmark(catId,itemId){
    setShoppingItems(prev=>({...prev,[catId]:(prev[catId]||[]).map(x=>x.id===itemId?{...x,bookmarked:!x.bookmarked}:x)}));
  }

  function updateShoppingCategory(catId, patch){
    setShoppingCats(prev=>prev.map(c=>c.id===catId ? {...c, ...patch} : c));
  }
  function editShoppingSubtitle(cat){
    const subtitle = prompt('Subtitle?', cat.subtitle || '');
    if(subtitle===null) return;
    updateShoppingCategory(cat.id,{subtitle: subtitle.trim()});
  }

  function fileToDataUrl(file, cb){
    const reader = new FileReader();
    reader.onload = () => cb(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  function setPhotoFromFile(catId,itemId,file){
    if(!file || !file.type.startsWith('image/')) return;
    fileToDataUrl(file, dataUrl => updateWishItem(catId,itemId,{photo:dataUrl}));
  }

  function handlePhotoPaste(e,catId,itemId){
    const items = Array.from(e.clipboardData?.items || []);
    const imageItem = items.find(item => item.type.startsWith('image/'));
    if(imageItem){
      e.preventDefault();
      const file = imageItem.getAsFile();
      setPhotoFromFile(catId,itemId,file);
      return;
    }
    const text = e.clipboardData?.getData('text/plain');
    if(text){
      e.preventDefault();
      updateWishItem(catId,itemId,{photo:text.trim()});
    }
  }

  function handlePhotoDrop(e,catId,itemId){
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    setPhotoFromFile(catId,itemId,file);
  }

  function renderPhoto(value){
    if(!value) return <span className="photo-placeholder">Paste / Drop</span>;
    if(value.startsWith('data:') || value.startsWith('http')){
      return <img className="sheet-photo" src={value} alt="wishlist item"/>;
    }
    return <span className="photo-text">{value}</span>;
  }

  if(cat) {
    const items = shoppingItems[cat.id] || [];
    return <div className="content single"><div className="shopping-detail sheet-detail">
      <div className="detail-head">
        <div className="editable-title">
          <div className="shopping-title-edit">
            <input
              className="editable-shop-emoji"
              value={cat.emoji}
              onChange={e=>updateShoppingCategory(cat.id,{emoji:e.target.value})}
              title="Click to edit emoji"
            />
            <input
              className="editable-shop-title"
              value={cat.name}
              onChange={e=>updateShoppingCategory(cat.id,{name:e.target.value})}
              title="Click to edit category title"
            />
          </div>
          <input
            className="subtitle-inline-input"
            value={cat.subtitle || ''}
            onChange={e=>updateShoppingCategory(cat.id,{subtitle:e.target.value})}
            placeholder="category subtitle"
            title="Click to edit subtitle"
          />
        </div>
        <div className="detail-tools clean"></div>
      </div>

      <div className="sheet-toolbar">
        <button onClick={()=>addWishItem(cat.id)}>＋ Add Row</button>
        <button className="soft-outline" onClick={()=>setSelectedShop(null)}>Back to Shopping</button>
        <span>Tip: click a cell and type. Paste an image with ⌘V / Ctrl+V or upload a downloaded photo.</span>
      </div>

      <div className="sheet-wrap">
        <table className="wishlist-sheet">
          <thead>
            <tr>
              <th className="col-check">✓</th>
              <th className="col-bookmark">♡</th>
              <th>item ♡</th>
              <th className="col-photo">photo</th>
              <th>remind me 🎀</th>
              <th>price</th>
              <th>where to get</th>
              <th className="col-order">order</th>
              <th className="col-delete"></th>
            </tr>
          </thead>
          <tbody>
            {items.length===0 && <tr><td colSpan="9" className="empty-row">No wishlist items yet. Press “Add Row” and fill it like a spreadsheet 🎀</td></tr>}
            {items.map(item=><tr key={item.id} className={item.done?'wish-done':''}>
              <td className="center"><input type="checkbox" checked={!!item.done} onChange={e=>updateWishItem(cat.id,item.id,{done:e.target.checked})}/></td>
              <td className="center"><button className="heart-btn" onClick={()=>toggleWishBookmark(cat.id,item.id)}>{item.bookmarked?'♥':'♡'}</button></td>
              <td><input className="sheet-input" value={item.title} placeholder="Item name" onChange={e=>updateWishItem(cat.id,item.id,{title:e.target.value})}/></td>
              <td>
                <div
                  className="photo-cell"
                  tabIndex={0}
                  onPaste={e=>handlePhotoPaste(e,cat.id,item.id)}
                  onDragOver={e=>e.preventDefault()}
                  onDrop={e=>handlePhotoDrop(e,cat.id,item.id)}
                  title="Paste image, drop image, or upload file"
                >
                  {renderPhoto(item.photo || '')}
                  <label className="photo-upload">＋<input type="file" accept="image/*" onChange={e=>setPhotoFromFile(cat.id,item.id,e.target.files?.[0])}/></label>
                  {item.photo && <button className="photo-clear" onClick={()=>updateWishItem(cat.id,item.id,{photo:''})}>×</button>}
                </div>
              </td>
              <td><textarea className="sheet-textarea" value={item.remind} placeholder="memo" onChange={e=>updateWishItem(cat.id,item.id,{remind:e.target.value})}/></td>
              <td><input className="sheet-input price" value={item.price} placeholder="0" onChange={e=>updateWishItem(cat.id,item.id,{price:e.target.value})}/></td>
              <td><input className="sheet-input" value={item.link} placeholder="link / shop" onChange={e=>updateWishItem(cat.id,item.id,{link:e.target.value})}/></td>
              <td className="center"><div className="order-controls sheet-order"><button disabled={items.findIndex(x=>x.id===item.id)<=0} onClick={()=>moveWishItem(cat.id,item.id,-1)}><OrderChevronUp/></button><button disabled={items.findIndex(x=>x.id===item.id)>=items.length-1} onClick={()=>moveWishItem(cat.id,item.id,1)}><OrderChevronDown/></button></div></td>
              <td className="center"><button className="sheet-trash" onClick={()=>deleteWishItem(cat.id,item.id)} title="Delete row"><Trash2 size={16}/></button></td>
            </tr>)}
          </tbody>
        </table>
      </div>
    </div></div>
  }
  return <div className="content single shopping-main">
    <div className="wish-hero"><div className="big-bow">🎀</div><h2>♡ SHOPPING ♡</h2><p>collecting things i love and dream of 🎀</p><div className="pearl">♡  p e a r l  🎀  p e a r l  ♡</div></div>
    <div className="wish-grid">{shoppingCats.map(c=><div className="wish-card-wrap" key={c.id}>
      <button className="wish-card" onClick={()=>setSelectedShop(c.id)} onDoubleClick={()=>renameShoppingCategory(c)}><span>{c.emoji}</span><b>{c.name.toUpperCase()}</b><small onClick={(e)=>{e.stopPropagation(); editShoppingSubtitle(c)}} title="Click to edit">{c.subtitle}</small></button>
      
    </div>)}<button className="wish-card new" onClick={addShoppingCategory}><span>＋</span><b>NEW CATEGORY</b></button></div>
  </div>
}


function HomePage({tasks,shoppingItems,setPage,setPageSafe,setSelectedTaskCat,setSelectedShop}){
  const today = todayISO();
  const todays = tasks.filter(t=>t.date===today);
  const remaining = todays.filter(t=>!t.done).length;
  const completed = todays.filter(t=>t.done).length;
  const wishCount = Object.values(shoppingItems||{}).reduce((sum,arr)=>sum+(arr?.length||0),0);
  return <div className="content single">
    <div className="home-grid">
      <div className="home-hero">
        <h2>♡ Dear Wish ♡</h2>
        <p>Today’s soft little plan 🎀</p>
      </div>
      <button className="dash-card click-card" onClick={()=>{setPageSafe('tasks');setSelectedTaskCat('today')}}>
        <h3>Today’s Tasks</h3>
        <b>{remaining}</b>
        <small>{completed} completed</small>
      </button>
      <button className="dash-card click-card" onClick={()=>{setPage('shopping');setSelectedShop(null)}}>
        <h3>Today’s Wishlist</h3>
        <b>{wishCount}</b>
        <small>open Shopping</small>
      </button>
      <button className="dash-card click-card" onClick={()=>setPage('calendar')}>
        <h3>Calendar</h3>
        <b>📅</b>
        <small>open monthly view</small>
      </button>
      <MusicPlayer/>
      <button className="dash-card click-card" onClick={()=>setPage('bookmarks')}>
        <h3>Bookmarks</h3>
        <b>{tasks.filter(t=>t.important).length}</b>
        <small>saved favorites</small>
      </button>
      <div className="dash-card letter"><h3>Dear Letter</h3><textarea placeholder="Dear me, today..."></textarea></div>
    </div>
  </div>
}

function MusicPlayer(){
  const audioRef = useRef(null);
  const [url,setUrl]=useState('');
  const [name,setName]=useState('No song selected');
  const [playing,setPlaying]=useState(false);
  function choose(e){
    const f=e.target.files?.[0];
    if(!f) return;
    if(url) URL.revokeObjectURL(url);
    const next=URL.createObjectURL(f);
    setUrl(next); setName(f.name); setPlaying(false);
    setTimeout(()=>{ if(audioRef.current) audioRef.current.load(); },0);
  }
  async function toggle(){
    if(!audioRef.current || !url) return;
    if(playing){ audioRef.current.pause(); setPlaying(false); }
    else { await audioRef.current.play(); setPlaying(true); }
  }
  return <div className="dash-card music pretty-music">
    <h3>Music</h3>
    <label className="file-pill">＋ Choose MP3<input type="file" accept="audio/*" onChange={choose}/></label>
    <span className="song-name">{name}</span>
    <button className="play-pink" onClick={toggle} disabled={!url}>{playing?'Pause':'Play'}</button>
    <audio ref={audioRef} src={url} onEnded={()=>setPlaying(false)} />
  </div>
}

function BookmarksPage({tasks,shoppingItems,shoppingCats,setPage,setSelectedShop}){
  const taskBookmarks = tasks.filter(t=>t.important);
  const wishBookmarks = Object.entries(shoppingItems||{}).flatMap(([catId,items])=>(items||[]).filter(i=>i.bookmarked).map(i=>({...i,catId,catName:(shoppingCats.find(c=>c.id===catId)?.name)||'Shopping'})));
  return <div className="content single"><h2>♡ Bookmarks</h2>
    <div className="bookmark-section"><h3>Tasks</h3><div className="task-list">{taskBookmarks.length===0&&<p className="empty-note">No bookmarked tasks yet.</p>}{taskBookmarks.map(t=><div className="task-card" key={t.id}><Heart/> <div className="task-info"><h3>{t.title}</h3><p>{t.date} · {t.cat}</p></div></div>)}</div></div>
    <div className="bookmark-section"><h3>Wishlist</h3><div className="task-list">{wishBookmarks.length===0&&<p className="empty-note">No bookmarked wishlist items yet.</p>}{wishBookmarks.map(w=><button className="task-card bookmark-wish" key={w.id} onClick={()=>{setPage('shopping');setSelectedShop(w.catId)}}><Heart/> <div className="task-info"><h3>{w.title||'Untitled item'}</h3><p>{w.catName} · {w.price||'no price'}</p></div></button>)}</div></div>
  </div>}
function DecorPage({themeKey,setThemeKey,exportBackup,importBackupFile}){return <div className="content single decor-page"><h2>Decor</h2><p>Choose a color theme.</p><div className="theme-grid">{Object.entries(themes).map(([k,v])=><button className={themeKey===k?'active':''} key={k} onClick={()=>setThemeKey(k)} style={{background:`linear-gradient(135deg,${v.soft},${v.primary})`}}><span>{v.name}</span></button>)}</div>
  <div className="backup-card">
    <h3>☁️ Backup & Restore</h3>
    <p>Save your Dear Wish data as a JSON file. You can keep it in iCloud Drive and restore it later.</p>
    <div className="backup-actions">
      <button onClick={exportBackup}>Download Backup</button>
      <label>Restore Backup<input type="file" accept="application/json,.json" onChange={e=>importBackupFile(e.target.files?.[0])}/></label>
    </div>
  </div>
</div>}

createRoot(document.getElementById('root')).render(<App/>);
