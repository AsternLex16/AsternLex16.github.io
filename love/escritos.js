const tiles = document.querySelector('#tiles')
const viewer = document.querySelector('#viewer')
const statusText = document.querySelector('#status')
const formatDate = new Intl.DateTimeFormat('es-PE',{timeZone:'UTC',dateStyle:'long'})
let entries = []
let nextUnlock = Infinity
const limaClock = new Intl.DateTimeFormat('en-CA',{
  timeZone:'America/Lima',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23'
})

function currentLimaHour() {
  const parts = Object.fromEntries(limaClock.formatToParts(new Date()).map(part=>[part.type,Number(part.value)]))
  return Date.UTC(parts.year,parts.month-1,parts.day,parts.hour)
}

function parseImage(file) {
  if (typeof file !== 'string' || !/\.(png|jpe?g)$/i.test(file)) return null
  const name = file.replace(/\.[^.]+$/, '')
  const free = name.match(/^all([1-9]\d*)$/i)
  if (free) return {file, label:'Recuerdo '+free[1], order:Number(free[1]), date:0}
  const match = name.match(/^(\d{2})-(\d{2})-(\d{2})(?:-(0?[1-9]|1[0-2])(am|pm))?$/i)
  if (!match) return null
  const [,day,month,year] = match.map(Number)
  const period = match[5]?.toLowerCase()
  const hour = period ? Number(match[4])%12 + (period==='pm' ? 12 : 0) : 0
  const date = Date.UTC(2000+year,month-1,day,hour)
  const value = new Date(date)
  if (value.getUTCDate()!==day || value.getUTCMonth()!==month-1) return null
  const time = period ? ' a las '+Number(match[4])+' '+period.toUpperCase() : ''
  return {file, label:formatDate.format(date)+time, date, order:0}
}

function renderGallery() {
  const now = currentLimaHour()
  nextUnlock = Infinity
  tiles.replaceChildren()
  statusText.textContent = entries.length ? '' : 'Pronto habrá algo bonito para ti aquí. ♡'
  for (const {file,date,label} of entries) {
    const button = document.createElement('button')
    if (date > now) {
      nextUnlock = Math.min(nextUnlock,date)
      button.disabled = true
      button.textContent = 'Se abre el '+label
    } else {
      const url = encodeURIComponent(file)
      const thumb = new Image()
      thumb.loading = 'lazy'
      thumb.src = url
      thumb.alt = 'Escrito para Valeria'
      button.append(thumb,label)
      button.onclick = ()=>{
        viewer.querySelector('img').src = url
        viewer.querySelector('a').href = url
        viewer.showModal()
      }
    }
    tiles.append(button)
  }
}

async function loadGallery() {
  try {
    const response = await fetch('../escritos.json',{cache:'no-cache'})
    if (!response.ok) throw Error()
    entries = (await response.json()).map(parseImage).filter(Boolean)
    entries.sort((a,b)=>a.order-b.order || b.date-a.date)
    renderGallery()
  } catch {
    statusText.textContent = 'No se pudo cargar el álbum. Vuelve a intentarlo en un momento.'
  }
}
loadGallery()
setInterval(()=>{
  if (nextUnlock !== Infinity && currentLimaHour() >= nextUnlock) renderGallery()
},1000)
