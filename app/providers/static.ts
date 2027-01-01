import { joinURL } from 'ufo'
import { defineProvider } from '@nuxt/image/runtime'

// Serves images from /public as-is, prefixed with app.baseURL.
// Works on static hosting under a sub-path (GitHub Pages), where ipx is not available
// and ipxStatic only covers images found while prerendering.
export default defineProvider({
  getImage: (src, _options, ctx) => ({
    url: joinURL(ctx.options.nuxt.baseURL, src)
  })
})
