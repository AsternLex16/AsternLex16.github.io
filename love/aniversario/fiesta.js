const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const sky = document.createElement('div')
sky.id = 'sky'
sky.setAttribute('aria-hidden','true')
document.body.prepend(sky)
document.body.classList.add('festive')
const frame = document.querySelector('figure')
const picture = frame.querySelector('img')
picture.src = 'diciembre-2026.png'
picture.alt = 'Valeria y Joseph compartiendo una comida'
const card = document.createElement('button')
card.className = 'card'
card.innerHTML = '<span class="back">31 de agosto de 2024<b>♥</b><i>Toca para darle la vuelta</i></span><span class="front">28 meses juntos ♡</span>'
card.querySelector('.front').prepend(picture)
frame.replaceChildren(card)
title.textContent = '¿Te acuerdas de este día?'
const letter = document.querySelector('p')
letter.className = 'intro'
const signature = document.querySelector('em')
signature.hidden = true
signature.style.display = 'none'

function burst(x,y,color) {
  if(reduced.matches) return
  for(let i=0;i<36;i++) {
    const angle = i*Math.PI/18
    const radius = (i%2 ? 68 : 116)*Math.random() + 36
    const particle = document.createElement('i')
    particle.style.cssText = 'left:'+x+'%;top:'+y+'%;color:'+color
    sky.append(particle)
    const dx = Math.cos(angle)*radius
    const dy = Math.sin(angle)*radius
    particle.animate([
      {transform:'translate(0,0) scale(.4)',opacity:1},
      {transform:'translate('+dx+'px,'+dy+'px)',opacity:1,offset:.55},
      {transform:'translate('+dx*1.15+'px,'+(dy+55)+'px)',opacity:0}
    ],{duration:1500+Math.random()*500,easing:'ease-out'}).finished.then(()=>particle.remove())
  }
}
function celebrate() {
  if(reduced.matches) return
  const colors = ['#ffd68a','#ff91a9','#fff3d3']
  for(const [i,x] of [12,87,30,72,8,94,50].entries()) {
    setTimeout(()=>burst(x,12+(i*23)%62,colors[i%3]),i*520)
  }
  for(let i=0;i<18;i++) {
    const heart = document.createElement('span')
    heart.textContent = '♡'
    heart.style.cssText = 'bottom:-40px;left:'+Math.random()*100+'%;color:#ffc6b9'
    sky.append(heart)
    heart.animate([{transform:'translateY(0)',opacity:0},{opacity:.85,offset:.3},
      {transform:'translateY(-110vh) rotate(32deg)',opacity:0}],
      {duration:4600,delay:i*140}).finished.then(()=>heart.remove())
  }
}
async function readLetter() {
  const response = await fetch('../notas.html',{cache:'no-cache'})
  if(!response.ok) throw Error()
  const doc = new DOMParser().parseFromString(await response.text(),'text/html')
  return [...doc.getElementById('31diciembre2026').querySelectorAll('p')]
}
card.onclick = async ()=>{
  card.onclick = null
  card.classList.add('flipped')
  title.textContent = '28 meses juntos'
  celebrate()
  const intro = 'De este mes contigo quiero recordar…'
  const content = readLetter().catch(()=>[])
  for(const char of intro) {
    if(!reduced.matches) await new Promise(resolve=>setTimeout(resolve,55))
    letter.append(char)
  }
  const paragraphs = await content
  if(!paragraphs.length) letter.textContent = 'Feliz aniversario, mi cubito de azúcar. ♡'
  for(const paragraph of paragraphs) {
    paragraph.textContent = paragraph.textContent.replace(intro,'').trim()
    signature.before(paragraph)
    if(!reduced.matches) paragraph.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:850})
  }
  signature.hidden = false
  signature.style.display = ''
  const replay = document.createElement('button')
  replay.textContent = 'Volver a ver los fuegos artificiales ✧'
  replay.className = 'replay'
  replay.onclick = celebrate
  if(!reduced.matches) signature.after(replay)
}
