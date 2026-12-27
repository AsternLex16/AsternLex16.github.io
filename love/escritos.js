const tiles = document.querySelector('#tiles')
const viewer = document.querySelector('#viewer')
const statusText = document.querySelector('#status')
let entries = []
let nextUnlock = Infinity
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
    entries = await listImages('../escritos.json')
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
