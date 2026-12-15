/** "See more / See less" — port of lib/kapeta/more.ts */
;(function (global) {
  const opened = new Set()

  const More = {
    take(key, items, limit) {
      if (limit == null) limit = 10
      const isOpen = opened.has(key)
      const over = Math.max(0, items.length - limit)
      return {
        items: isOpen ? items : items.slice(0, limit),
        hidden: isOpen ? 0 : over,
        canCollapse: isOpen && over > 0,
        key,
      }
    },

    html(page, noun) {
      noun = noun || ''
      if (page.hidden) {
        return `<div class="see-more-wrap"><button type="button" class="see-more" data-more="${page.key}" aria-expanded="false">See more (${page.hidden}${noun ? ` ${noun}` : ''})</button></div>`
      }
      if (page.canCollapse) {
        return `<div class="see-more-wrap"><button type="button" class="see-more" data-more="${page.key}" aria-expanded="true">See less</button></div>`
      }
      return ''
    },

    bind(root, redraw) {
      root.querySelectorAll('[data-more]').forEach((btn) => {
        btn.onclick = () => {
          const key = btn.dataset.more
          const y = window.scrollY
          if (opened.has(key)) opened.delete(key)
          else opened.add(key)
          redraw()
          window.scrollTo(0, y)
        }
      })
    },
  }

  global.More = More
})(typeof window !== 'undefined' ? window : globalThis)
