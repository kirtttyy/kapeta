/** Ask / HUSSHUSS KT — port of app/(customer)/ask/page.tsx */
;(function () {
  const LANG_KEY = 'kapeta-ask-lang'
  const CHAT_KEY = 'kapeta-ask-chat'
  const AVATAR = '/icon-192.png'
  const uid = () => Math.random().toString(36).slice(2, 10)

  let lang = 'auto'
  let messages = []
  let busy = false
  let ready = false

  function greeting(l) {
    return { id: uid(), role: 'bot', text: T[l === 'auto' ? 'en' : l].greeting }
  }

  function pickRow(pick) {
    const resolve = window.resolvePick || (window.Ask && window.Ask.resolvePick)
    if (!resolve) return ''
    const r = resolve(pick)
    if (!r) return ''
    const { shop, product, price } = r
    return `<a class="k-row" href="/shop?id=${encodeURIComponent(shop.id)}&item=${encodeURIComponent(product.id)}"><img src="${Cx.esc(product.image)}" alt="" loading="lazy" /><span class="k-row-main"><strong>${Cx.esc(product.name)}</strong><span class="k-row-sub"><span class="k-row-price">${KapeTa.peso(price)}</span> · ${Cx.esc(shop.name)} · ${Number(shop.distanceKm).toFixed(1)} km</span></span><span class="k-row-go">${Cx.i('chevron')}</span></a>`
  }

  function effectiveLang() {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.text || ''
    const detected = detectLang(lastUser)
    return lang === 'auto' ? detected || 'en' : lang
  }

  function persist() {
    if (!messages.length) return
    try {
      sessionStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-60)))
    } catch (_) {
      /* storage full or blocked: chat still works */
    }
  }

  function paintLang() {
    const group = document.getElementById('langGroup')
    group.innerHTML = LANG_OPTIONS.map(
      (o) =>
        `<button type="button" class="${lang === o.id ? 'active' : ''}" aria-pressed="${lang === o.id}" data-lang="${o.id}">${o.label}</button>`
    ).join('')
    group.querySelectorAll('[data-lang]').forEach((b) => {
      b.onclick = () => {
        lang = b.dataset.lang
        try {
          localStorage.setItem(LANG_KEY, lang)
        } catch (_) {
          /* ignore */
        }
        paint()
      }
    })
  }

  function paint() {
    const effective = effectiveLang()
    const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.text || ''
    const detected = detectLang(lastUser)
    document.getElementById('chatSub').textContent = T[effective].sub
    document.getElementById('clearChat').textContent = T[effective].clear
    const draft = document.getElementById('draft')
    draft.placeholder = T[effective].placeholder
    draft.setAttribute('aria-label', T[effective].placeholder)
    document.getElementById('sendBtn').setAttribute('aria-label', T[effective].send)

    paintLang()
    const hint = document.getElementById('langHint')
    if (lang === 'auto' && detected) {
      hint.hidden = false
      hint.textContent = `${T[effective].detected}: ${LANG_LABEL[detected]}`
    } else {
      hint.hidden = true
      hint.textContent = ''
    }

    const last = messages[messages.length - 1]
    const showChips = ready && !busy && last?.role === 'bot'

    const msgs = document.getElementById('msgs')
    msgs.innerHTML =
      messages
        .map((m) => {
          const picks =
            m.picks && m.picks.length
              ? `<div class="k-chat-picks">${m.picks.map(pickRow).filter(Boolean).join('')}</div>`
              : ''
          const note = m.role === 'bot' && m.offline ? `<span class="k-msg-note">${T[effective].offline}</span>` : ''
          const av =
            m.role === 'bot'
              ? `<span class="k-msg-av"><img src="${AVATAR}" alt="" /></span>`
              : ''
          return `<div class="k-msg ${m.role}">${av}<div class="k-msg-body"><div class="k-bubble">${Cx.esc(m.text)}</div>${picks}${note}</div></div>`
        })
        .join('') +
      (busy
        ? `<div class="k-msg bot"><span class="k-msg-av"><img src="${AVATAR}" alt="" /></span><div class="k-bubble k-typing" aria-label="HUSSHUSS KT is typing"><span></span><span></span><span></span></div></div>`
        : '') +
      (showChips
        ? `<div class="k-chat-chips">${CHIPS.map(
            (c) => `<button type="button" class="chip" data-chip="${c.id}">${Cx.esc(c.label[effective])}</button>`
          ).join('')}</div>`
        : '') +
      `<div class="k-chat-end" id="chatEnd"></div>`

    if (showChips) {
      msgs.querySelectorAll('[data-chip]').forEach((btn) => {
        const chip = CHIPS.find((c) => c.id === btn.dataset.chip)
        if (chip) btn.onclick = () => send(chip.label[effectiveLang()])
      })
    }

    document.getElementById('sendBtn').disabled = !draft.value.trim() || busy
    document.getElementById('chatEnd')?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }

  async function send(text) {
    const t = text.trim().slice(0, 400)
    if (!t || busy) return
    messages = [...messages, { id: uid(), role: 'user', text: t }]
    document.getElementById('draft').value = ''
    busy = true
    persist()
    paint()
    const res = await askHUSSHUSS(messages, lang)
    messages = [...messages, { id: uid(), role: 'bot', text: res.text, picks: res.picks, offline: res.offline }]
    busy = false
    persist()
    paint()
  }

  function clearChat() {
    try {
      sessionStorage.removeItem(CHAT_KEY)
    } catch (_) {
      /* ignore */
    }
    messages = [greeting(lang)]
    persist()
    paint()
  }

  async function boot() {
    let savedLang = 'auto'
    let saved = []
    try {
      const l = localStorage.getItem(LANG_KEY)
      if (l === 'auto' || l === 'en' || l === 'tl' || l === 'bis') savedLang = l
      const raw = JSON.parse(sessionStorage.getItem(CHAT_KEY) || '[]')
      if (Array.isArray(raw)) {
        saved = raw.filter((m) => m && typeof m.text === 'string' && (m.role === 'user' || m.role === 'bot')).slice(-60)
      }
    } catch (_) {
      /* ignore bad storage */
    }
    lang = savedLang
    messages = saved.length ? saved : [greeting(savedLang)]

    await KapeTa.load()
    Cx.mountNav('ask')
    ready = true

    document.getElementById('clearChat').onclick = clearChat
    document.getElementById('draft').oninput = (e) => {
      document.getElementById('sendBtn').disabled = !e.target.value.trim() || busy
    }
    document.getElementById('composer').onsubmit = (e) => {
      e.preventDefault()
      send(document.getElementById('draft').value)
    }
    paint()
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
})()
