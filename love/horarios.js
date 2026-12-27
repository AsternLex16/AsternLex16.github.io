const formatDate = new Intl.DateTimeFormat('es-PE',{timeZone:'UTC',dateStyle:'long'})
const limaClock = new Intl.DateTimeFormat('en-CA',{
  timeZone:'America/Lima',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23',minute:'numeric',second:'numeric'
})

function currentLimaTime() {
  const parts = Object.fromEntries(limaClock.formatToParts(new Date()).map(part=>[part.type,Number(part.value)]))
  return Date.UTC(parts.year,parts.month-1,parts.day,parts.hour,parts.minute,parts.second)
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

async function listImages(url) {
  const response = await fetch(url,{cache:'no-cache'})
  if (!response.ok) throw Error('No se pudo cargar la lista de imágenes')
  return (await response.json()).map(parseImage).filter(Boolean)
}
