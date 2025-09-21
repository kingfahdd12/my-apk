const form = document.getElementById('task-form');
const text = document.getElementById('task-text');
const timeIn = document.getElementById('task-time');
const list = document.getElementById('tasks');

let tasks = JSON.parse(localStorage.getItem('tasks')||'[]');

function save(){ 
  localStorage.setItem('tasks', JSON.stringify(tasks)); 
  render(); 
  scheduleNotifications(); 
}

function render(){
  list.innerHTML = '';
  tasks.forEach((t, i)=>{
    const li = document.createElement('li');
    li.className = 'task';
    li.innerHTML = `<div>
      <strong>${escapeHtml(t.text)}</strong><br>
      <small>${t.time? new Date(t.time).toLocaleString() : 'No due time'}</small>
    </div>
    <div class="actions">
      <button onclick="toggle(${i})">${t.done? 'Undo':'Done'}</button>
      <button onclick="removeTask(${i})">Delete</button>
    </div>`;
    list.appendChild(li);
  });
}

function addTask(textVal, timeVal){
  tasks.unshift({text:textVal, time: timeVal || null, done:false, id:Date.now()});
  save();
}

form.addEventListener('submit', e=>{
  e.preventDefault();
  addTask(text.value.trim(), timeIn.value ? new Date(timeIn.value).toISOString() : null);
  text.value=''; timeIn.value='';
});

window.toggle = i => { tasks[i].done = !tasks[i].done; save(); };
window.removeTask = i => { tasks.splice(i,1); save(); };

function escapeHtml(s){ 
  return s.replace(/[&<>"']/g, c => (
    {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]
  ));
}

// Notifications
async function requestNotificationPerm(){
  if (!('Notification' in window)) return;
  if (Notification.permission === 'default') await Notification.requestPermission();
}
requestNotificationPerm();

function scheduleNotifications(){
  if (!('Notification' in window)) return;
  if (window._taskTimers) window._taskTimers.forEach(id=>clearTimeout(id));
  window._taskTimers = [];

  const now = Date.now();
  tasks.forEach(t=>{
    if (!t.time) return;
    const when = new Date(t.time).getTime();
    const delay = when - now;
    if (delay > 0 && !t.notified){
      const id = setTimeout(()=> {
        showNotification(t);
        t.notified = true;
        save();
      }, Math.min(delay, 2147483647));
      window._taskTimers.push(id);
    }
  });
}

function showNotification(task){
  if (Notification.permission === 'granted') {
    navigator.serviceWorker.getRegistration().then(reg=>{
      if (reg) {
        reg.showNotification('Task due: '+task.text, {
          body: task.time? new Date(task.time).toLocaleString() : '',
          tag: String(task.id)
        });
      } else {
        new Notification('Task due: '+task.text);
      }
    });
  }
}

scheduleNotifications();
render();
