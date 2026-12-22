// Shared by the browser and the PR builder. Only validated public fields reach files.
function requireValid(condition, message='Некоректний формат заявки') {
  if (!condition) throw new Error(message)
}
function clean(value, limit) {
  requireValid(typeof value === 'string' && value.length <= limit && !/[\x00-\x1f<>\u202a-\u202e\u2066-\u2069]/u.test(value))
  return value.trim()
}
export function phaseFor(p) {
  if (p.number >= 72 && p.number <= 154) return '3'
  if (p.number >= 155 && p.number <= 224) return '4'
  return p.map
}
export function applyChange(data, {plan, contacts, layers}) {
  const idOf = p => p.map + ':' + p.number
  function resolve(ref) {
    const matches = plan.filter(p => ref === idOf(p) || String(ref) === String(p.number) ||
      (ref?.number === p.number && String(ref.phase) === phaseFor(p)))
    requireValid(matches.length === 1, 'Перевірте номер ділянки. Для повторюваних номерів укажіть чергу.')
    return idOf(matches[0])
  }
  requireValid(data && typeof data === 'object')
  if (data.type === 'contact' || data.type === 'deleteContact') {
    const plot = resolve(data.plot)
    const rows = contacts.filter(c => c.plot !== plot)
    if (data.type === 'contact') {
      requireValid(data.consent === true, 'Немає згоди на публікацію')
      const owner = clean(data.owner ?? '',100)
      const phone = clean(data.phone ?? '',40)
      const address = clean(data.address ?? '',180)
      requireValid(owner || phone,'Укажіть ім’я або телефон')
      requireValid(!phone || /^[+\d() .-]+$/.test(phone),'Перевірте номер телефону')
      rows.push({plot,owner,phone,address})
    }
    rows.sort((a,b)=>a.plot.localeCompare(b.plot,'en',{numeric:true}))
    requireValid(JSON.stringify(contacts)!==JSON.stringify(rows),'Контакт не змінено')
    return {file:'contacts.json', rows}
  }
  requireValid(data.type === 'layer')
  const name = clean(data.name,45)
  requireValid(name && Array.isArray(data.add) && Array.isArray(data.remove))
  const add = data.add.map(resolve)
  const remove = data.remove.map(resolve)
  requireValid(!add.some(id=>remove.includes(id)), 'Ділянку одночасно додано та вилучено')
  const existing = layers.find(l=>l.name===name)
  const marks = new Set(existing?.plots || [])
  requireValid(add.some(id=>!marks.has(id)) || remove.some(id=>marks.has(id)), 'У шарі немає змін')
  remove.forEach(id=>marks.delete(id))
  add.forEach(id=>marks.add(id))
  const rows = layers.slice()
  const item = {name,plots:plan.map(idOf).filter(id=>marks.has(id))}
  if (existing) rows[rows.indexOf(existing)] = item
  else rows.push(item)
  return {file:'layers.json', rows}
}
