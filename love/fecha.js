const lima = new Intl.DateTimeFormat('en-CA', {
  timeZone:'America/Lima', year:'numeric', month:'2-digit', day:'2-digit'
})
function todayInLima() {
  const parts = Object.fromEntries(lima.formatToParts().map(part=>[part.type, Number(part.value)]))
  return Date.UTC(parts.year, parts.month-1, parts.day)
}
