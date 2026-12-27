const tiles = document.querySelector('#tiles')
const viewer = document.querySelector('#viewer')
const statusText = document.querySelector('#status')
let entries = []
let nextUnlock = Infinity
function countdown() {
  const now = currentLimaTime()
  if(now >= nextUnlock && nextUnlock !== Infinity) {
    renderGallery(true)
    return
  }
  const timer = tiles.querySelector('time')
  if (!timer) return
  const seconds = Math.ceil((nextUnlock-now)/1000)
  const days = Math.floor(seconds/86400)
  const clock = [Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60]
  timer.textContent = (days ? days+' d · ' : '')+clock.map(n=>String(n).padStart(2,'0')).join(':')
}

function renderGallery(animate=false) {
  const previous = nextUnlock
  const now = currentLimaTime()
  nextUnlock = Math.min(...entries.map(item=>item.date).filter(date=>date>now))
  tiles.replaceChildren()
  statusText.textContent = entries.length ? '' : 'Pronto habrá algo bonito para ti aquí. ♡'
  for (const {file,date,label} of entries) {
    const button = document.createElement('button')
    if (date > now) {
      if(date===nextUnlock) {
        const timer = document.createElement('time')
        timer.setAttribute('aria-label','Tiempo restante en Lima')
        button.append(timer)
      }
      button.disabled = true
      button.append('Se abre el '+label)
    } else {
      if(animate && date>=previous) {
        button.className = 'unsealed'
        button.textContent = 'Para ti ♡ · Toca para descubrirlo'
        button.onclick = ()=>{
          button.className = ''
          button.replaceChildren()
          reveal(button,file,label)
        }
      } else reveal(button,file,label)
    }
    tiles.append(button)
  }
  countdown()
}

function reveal(button,file,label) {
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

async function loadGallery() {
  try {
    entries = await listImages('../escritos.json')
    entries.sort((a,b)=>a.order-b.order || b.date-a.date)
    renderGallery()
  } catch {
    statusText.textContent = 'No se pudo cargar el álbum. Vuelve a intentarlo en un momento.'
  }
}
loadGallery()
setInterval(countdown,1000)
