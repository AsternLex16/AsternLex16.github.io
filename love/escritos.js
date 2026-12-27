const gallery = document.querySelector('#gallery')
const tiles = document.querySelector('#tiles')
const viewer = document.querySelector('#viewer')
let files = ['2026-12-24.png','2026-12-25.png','2026-12-26.png']

function renderGallery() {
  tiles.replaceChildren()
  const now = todayInLima()
  for (const file of files) {
    const date = file.match(/^\d{4}-\d{2}-\d{2}/)?.[0]
    const title = file.replace(/\.[^.]+$/, '').replace(/^\d{4}-\d{2}-\d{2}[ _-]*/, '').replaceAll('_',' ')
    const label = date ? new Date(date).toLocaleDateString('es-PE',{timeZone:'UTC',dateStyle:'long'}) : ''
    const button = document.createElement('button')
    if (date && Date.parse(date)>now) {
      button.disabled = true
      button.textContent = '♡ Se abre el '+label
    } else {
      const url = 'escritos/'+encodeURIComponent(file)
      const thumb = new Image()
      thumb.src = url
      thumb.alt = title || 'Carta de Joseph'
      button.append(thumb,[title,label].filter(Boolean).join(' · '))
      button.onclick = ()=>{
        viewer.querySelector('img').src = url
        viewer.querySelector('a').href = url
        viewer.showModal()
      }
    }
    tiles.append(button)
  }
}
async function openGallery() {
  renderGallery()
  gallery.showModal()
  try {
    const response = await fetch('escritos.json',{cache:'no-cache'})
    const names = (await response.json()).filter(name=>name && /\.(png|jpe?g)$/i.test(name))
    if(names.length) {
      files = names.sort((a,b)=>b.localeCompare(a,'es',{numeric:true}))
      renderGallery()
    }
  } catch {
    // La vista local sin Jekyll usa las tres cartas iniciales.
  }
}
