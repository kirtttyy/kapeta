/** Ask helpers — port of lib/kapeta/ask.ts */
;(function (global) {
  const LANG_OPTIONS = [
    { id: 'auto', label: 'Auto' },
    { id: 'en', label: 'English' },
    { id: 'tl', label: 'Tagalog' },
    { id: 'bis', label: 'Bisaya' },
  ]

  const LANG_LABEL = { en: 'English', tl: 'Tagalog', bis: 'Bisaya' }

  const MARKERS = {
    en: /\b(the|what|which|is|are|do|does|you|have|cold|hot|cheap|near|coffee|latte|want|can|i|me|open|closed|price|how|much|recommend|please|any|something|drink)\b/gi,
    tl: /\b(ano|saan|po|opo|mura|malapit|masarap|mainit|malamig|ngayon|gusto|kailangan|paano|bakit|hindi|walang|sana|salamat|meron|may|ang|ng|lang|ba|kape|bukas|sarado|tulong|akin)\b/gi,
    bis: /\b(unsa|naa|asa|nako|nimo|kaayo|palihug|palihog|dili|ug|diay|init|bugnaw|barato|duol|nindot|karon|ako|imo|tabang|abli|sira|ayaw|ngano|unsaon|kog|mao|gani)\b/gi,
  }

  function detectLang(text) {
    const scores = Object.keys(MARKERS).map((l) => [l, (text.match(MARKERS[l]) || []).length])
    scores.sort((a, b) => b[1] - a[1])
    if (!scores[0][1] || scores[0][1] === scores[1][1]) return ''
    return scores[0][0]
  }

  const INTENTS = [
    ['noncoffee', /\b(non-?coffee|matcha|tea|choco\w*|hindi kape|dili kape)\b/i],
    ['pastry', /\b(pastr\w*|bread|snack\w*|tinapay|merienda|meryenda|pan|croissant\w*|cookie\w*|muffin\w*)\b/i],
    ['iced', /\b(iced|cold|frapp\w*|malamig|bugnaw|tugnaw)\b/i],
    ['hot', /\b(hot|mainit|init)\b/i],
    ['budget', /\b(cheap|budget|mura|barato|tipid|under|ubos|pababa)\b/i],
    ['near', /\b(near|nearby|closest|malapit|duol|dool)\b/i],
  ]

  const CHIPS = [
    { id: 'iced', label: { en: 'Iced', tl: 'Malamig', bis: 'Bugnaw' } },
    { id: 'hot', label: { en: 'Hot', tl: 'Mainit', bis: 'Init' } },
    { id: 'budget', label: { en: 'Under ₱120', tl: 'Mura, ₱120 pababa', bis: 'Barato, ubos ₱120' } },
    { id: 'near', label: { en: 'Closest to me', tl: 'Malapit sa akin', bis: 'Duol nako' } },
    { id: 'pastry', label: { en: 'Pastry', tl: 'Tinapay', bis: 'Pan' } },
    { id: 'noncoffee', label: { en: 'Non-coffee', tl: 'Hindi kape', bis: 'Dili kape' } },
  ]

  const T = {
    en: {
      sub: 'Your coffee buddy in KapeTa',
      placeholder: 'Chika about your mood, craving, or ask for coffee picks…',
      send: 'Send',
      clear: 'Clear chat',
      offline: 'Offline mode',
      found: (n) => `Offline mode: ${n} ${n === 1 ? 'pick' : 'picks'} from cafés open now, closest first.`,
      none: 'Nothing matches at cafés open now. Try Iced, Hot, or a café name.',
      limited: 'Too many questions for now. Please wait a few minutes.',
      error: 'Something went wrong. Please try again.',
      detected: 'Detected',
      greeting:
        "Hey! I'm HUSSHUSS KT, your coffee buddy here on KapeTa. How's your day going? Tell me your mood, budget, or craving and I'll match you with the right drink and café.",
    },
    tl: {
      sub: 'Ang coffee buddy mo sa KapeTa',
      placeholder: 'Chika tayo! Sabihin ang mood, craving, o hanap mong kape…',
      send: 'Ipadala',
      clear: 'Burahin ang chat',
      offline: 'Offline mode',
      found: (n) => `Offline mode: ${n} na pagpipilian mula sa mga café na bukas ngayon, pinakamalapit muna.`,
      none: 'Walang tugma sa mga café na bukas ngayon. Subukan ang Malamig, Mainit, o pangalan ng café.',
      limited: 'Sobra na ang tanong ngayon. Maghintay ng ilang minuto.',
      error: 'May problema. Subukan ulit.',
      detected: 'Natukoy',
      greeting:
        'Uy, kumusta! Ako si HUSSHUSS KT, ang coffee buddy mo sa KapeTa. Chika muna — kumusta araw mo? Sabihin mo lang ang mood o craving mo, hanapan kita ng bagay na kape at café.',
    },
    bis: {
      sub: 'Imong coffee buddy sa KapeTa',
      placeholder: 'Chika ta! Ingna ko sa imong mood, craving, o gusto nga kape…',
      send: 'Ipadala',
      clear: 'Hawani ang chat',
      offline: 'Offline mode',
      found: (n) => `Offline mode: ${n} ka pilian gikan sa mga café nga abli karon, pinakaduol una.`,
      none: 'Way nakit-an sa mga café nga abli karon. Sulayi ang Bugnaw, Init, o ngalan sa café.',
      limited: 'Daghan kaayo ang pangutana karon. Hulat og pipila ka minuto.',
      error: 'Naay problema. Sulayi usab.',
      detected: 'Nakit-an',
      greeting:
        'Uy, kumusta man! Ako si HUSSHUSS KT, imong coffee buddy diri sa KapeTa. Chika ta — unsa imong vibe karon, init ba, kapoy, o nag-crave og tam-is? Ingna lang ko para pangitaan tika og lami nga kape ug café.',
    },
  }

  function offlineAnswer(text, lang) {
    const hit = INTENTS.find(([, re]) => re.test(text))
    const pick = hit ? hit[0] : ''
    const rows = Cx.ask({ pick, text: pick ? '' : text })
    const picks = rows.map((r) => ({ shopId: r.shop.id, productId: r.product.id }))
    return { text: picks.length ? T[lang].found(picks.length) : T[lang].none, picks }
  }

  async function askHUSSHUSS(history, lang) {
    const last = [...history].reverse().find((m) => m.role === 'user')?.text || ''
    const detected = detectLang(last)
    const effective = lang === 'auto' ? detected || 'en' : lang
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          lang,
          detected,
          messages: history.slice(-10).map((m) => ({
            role: m.role === 'bot' ? 'assistant' : 'user',
            content: m.text,
          })),
        }),
      })
      if (res.status === 429) return { text: T[effective].limited, picks: [], offline: false }
      if (res.ok) {
        const data = await res.json()
        if (!data.fallback && typeof data.text === 'string') {
          return { text: data.text, picks: Array.isArray(data.picks) ? data.picks : [], offline: false }
        }
      }
    } catch (_) {
      /* network down */
    }
    return { ...offlineAnswer(last, effective), offline: true }
  }

  function resolvePick(p) {
    const shop = KapeTa.sortedShops().find((s) => s.id === p.shopId)
    if (!shop) return null
    const product = KapeTa.productsOf(shop.id).find((x) => x.id === p.productId)
    if (!product) return null
    const sizes = KapeTa.orderableSizes(product)
    if (!sizes.length) return null
    return { shop, product, price: Math.min(...sizes.map((s) => Number(s.price) || 0)) }
  }

  global.LANG_OPTIONS = LANG_OPTIONS
  global.LANG_LABEL = LANG_LABEL
  global.detectLang = detectLang
  global.CHIPS = CHIPS
  global.T = T
  global.askHUSSHUSS = askHUSSHUSS
  global.resolvePick = resolvePick
  global.Ask = { LANG_OPTIONS, LANG_LABEL, detectLang, CHIPS, T, askHUSSHUSS, resolvePick }
})(typeof window !== 'undefined' ? window : globalThis)
