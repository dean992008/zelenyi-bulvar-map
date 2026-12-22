// Data from the local JSON directory is never passed to this form.
export function contactForm({plot, contact, submit, cancel}) {
  const form = document.createElement('form')
  form.className = 'contact-editor'
  const fields = [
    ['owner', 'Ім’я', 100],
    ['phone', 'Телефон', 40],
    ['address', 'Адреса', 180]
  ]
  for (const [key, title, max] of fields) {
    const label = document.createElement('label')
    label.textContent = title
    const input = document.createElement('input')
    input.name = key
    input.type = key === 'phone' ? 'tel' : 'text'
    input.maxLength = max
    input.value = contact?.[key] || ''
    label.append(input)
    form.append(label)
  }
  const description = document.createElement('p')
  description.textContent = 'Заявка буде публічною ще до перевірки. Дані можуть залишитися в історії GitHub навіть після видалення.'
  const consent = document.createElement('label')
  consent.className = 'consent'
  const box = document.createElement('input')
  box.type = 'checkbox'
  box.required = true
  consent.append(box,'Маю згоду на відкриту публікацію цих даних в інтернеті.')
  const save = document.createElement('button')
  save.className = 'primary'
  save.textContent = 'Переглянути заявку'
  const back = document.createElement('button')
  back.type = 'button'
  back.textContent = 'Скасувати'
  back.onclick = cancel
  const error = document.createElement('p')
  error.setAttribute('role', 'alert')
  form.append(description, consent, error, save, back)
  form.onsubmit = async event => {
    event.preventDefault()
    const values = Object.fromEntries(fields.map(([key])=>[key,form.elements.namedItem(key).value.trim()]))
    if (!values.owner && !values.phone) {
      error.textContent = 'Укажіть ім’я або телефон.'
      return
    }
    save.disabled = true
    try {
      await submit(plot,values)
    } catch (err) {
      error.textContent = err.message
    } finally {
      save.disabled = false
    }
  }
  return form
}
