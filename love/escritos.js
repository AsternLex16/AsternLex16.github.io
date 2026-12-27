const tiles = document.querySelector('#tiles')
const viewer = document.querySelector('#viewer')
const statusText = document.querySelector('#status')
const formatDate = new Intl.DateTimeFormat('es-PE',{timeZone:'UTC',dateStyle:'long'})
let entries = []
let displayedDay

function parseImage(file) {
  if (typeof file !== 'string' || !/\.(png|jpe?g)$/i.test(file)) return null
  const name = file.replace(/\.[^.]+$/, '')
  const free = name.match(/^all([1-9]\d*)$/i)
  if (free) return {file, label:'Recuerdo '+free[1], order:Number(free[1]), date:0}
  const match = name.match(/^(\d{2})-(\d{2})-(\d{2})$/)
  if (!match) return null
  const [,day,month,year] = match.map(Number)
  const date = Date.UTC(2000+year,month-1,day)
  const value = new Date(date)
  if (value.getUTCDate()!==day || value.getUTCMonth()!==month-1) return null
  return {file, label:formatDate.format(date), date, order:0}
}

function renderGallery() {
  displayedDay = todayInLima()
  tiles.replaceChildren()
  statusText.textContent = entries.length ? '' : 'Pronto habrá algo bonito para ti aquí. ♡'
  for (const {file,date,label} of entries) {
    const button = document.createElement('button')
    if (date > displayedDay) {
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
  if (displayedDay !== undefined && displayedDay !== todayInLima()) renderGallery()
},1000)
