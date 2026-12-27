const months = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ')
const lima = new Intl.DateTimeFormat('en-CA', {
  timeZone:'America/Lima', year:'numeric', month:'2-digit', day:'2-digit'
})
function todayInLima() {
  const parts = Object.fromEntries(lima.formatToParts().map(part=>[part.type, Number(part.value)]))
  return Date.UTC(parts.year, parts.month-1, parts.day)
}
function anniversary(offset) {
  return Date.UTC(2024, 8+offset, 0)
}
function elapsed(today) {
  const date = new Date(today)
  let count = (date.getUTCFullYear()-2024)*12 + date.getUTCMonth()-7
  if (anniversary(count)>today) count--
  return [Math.floor(count/12), count%12, (today-anniversary(count))/86400000]
}

const grid = document.querySelector('#grid')
const popup = document.querySelector('#note')
const pinForm = document.querySelector('#pin')
const message = document.querySelector('#message')
const notes = new Map()
let today = todayInLima()
let month = new Date(today)
month.setUTCDate(1)

function draw() {
  const year = month.getUTCFullYear()
  const index = month.getUTCMonth()
  const last = new Date(Date.UTC(year,index+1,0)).getUTCDate()
  document.querySelector('#month').textContent = months[index]+' '+year
  grid.replaceChildren()
  for(let day=1;day<=last;day++) {
    const date = Date.UTC(year,index,day)
    const key = day+months[index]+year
    const cell = document.createElement('button')
    cell.textContent = day
    if(day===1) cell.style.gridColumnStart = (month.getUTCDay()+6)%7+1
    if(day===last) cell.append(' ♥')
    if(date===today) cell.setAttribute('aria-current','date')
    const ready = notes.has(key)
    cell.disabled = date>today || !ready
    cell.className = date<today ? 'past' : ''
    if(ready && date<=today) cell.classList.add('written')
    cell.setAttribute('aria-label',day+' de '+months[index]+(date>today?' · Próximamente':!ready?' · Sin nota':date<today?' · Con PIN':' · Abrir nota'))
    cell.onclick = ()=>openNote(date,key,day+' de '+months[index]+' de '+year)
    grid.append(cell)
  }
  document.querySelector('#status').textContent = notes.has(new Date(today).getUTCDate()+months[new Date(today).getUTCMonth()]+new Date(today).getUTCFullYear()) ? 'Tu carta de hoy está lista ♡' : 'Hoy aún no hay una carta.'
}

function openNote(date,key,title) {
  const now = todayInLima()
  if(date>now || !notes.has(key)) return
  document.querySelector('#date').textContent = title
  message.replaceChildren()
  pinForm.reset()
  pinForm.hidden = date===now
  pinForm.onsubmit = event => {
    event.preventDefault()
    if(pinForm.elements.code.value !== '1620') {
      pinForm.elements.code.setCustomValidity('PIN incorrecto')
      pinForm.elements.code.reportValidity()
      return
    }
    pinForm.hidden = true
    message.append(notes.get(key).cloneNode(true))
  }
  if(date===now) message.append(notes.get(key).cloneNode(true))
  popup.showModal()
}
pinForm.elements.code.oninput = event => event.target.setCustomValidity('')
function changeMonth(delta) {
  month.setUTCMonth(month.getUTCMonth()+delta)
  draw()
}
function refresh() {
  const now = todayInLima()
  if(now!==today) {
    popup.close()
    if(month.toISOString().slice(0,7)===new Date(today).toISOString().slice(0,7)) {
      month = new Date(now)
      month.setUTCDate(1)
    }
    today = now
    if (document.querySelector("#gallery").open) renderGallery()
  }
  const units = ['año','mes','día']
  document.querySelector('#duration').textContent = elapsed(today).map((n,i)=>
    n+' '+units[i]+(n===1?'':i===1?'es':'s')).join(' · ')
  document.querySelector('#days').textContent = (today-anniversary(0))/86400000+' días juntos'
  draw()
}
async function loadNotes() {
  try {
    const response = await fetch('notas.html',{cache:'no-cache'})
    if(!response.ok) throw Error()
    const doc = new DOMParser().parseFromString(await response.text(),'text/html')
    notes.clear()
    for(const article of doc.querySelectorAll('article[id]')) notes.set(article.id,article)
    draw()
  } catch {
    document.querySelector('#status').textContent = 'No se pudieron cargar las cartas. Recarga la página.'
  }
}
refresh()
loadNotes()
setInterval(()=>{
  if(today!==todayInLima()) {
    refresh()
    loadNotes()
  }
},1000)
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden) {
    refresh()
    loadNotes()
  }
})
