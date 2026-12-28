import { lookup } from '../../cloudflare/server/work24.mjs'
import { terms, regions } from '../../lib/training-terms.mjs'

export async function onRequest({request,env,waitUntil}) {
  if(request.method !== 'GET') return new Response(null,{status:405,headers:{Allow:'GET'}})
  const url = new URL(request.url)
  const cert = url.searchParams.get('cert')
  const region = url.searchParams.get('area') || ''
  if(!Object.hasOwn(terms,cert) || (region && !Object.values(regions).includes(region))) return Response.json({error:'invalid-cert'},{status:400})
  url.search = '?cert='+cert+'&area='+region
  const cache = caches.default
  const saved = await cache.match(url.href)
  if(saved) return saved
  try {
    const data = await lookup(terms[cert],env.WORK24_API_KEY,Date.now(),region)
    const response = Response.json(data,{headers:{'Cache-Control':'public, max-age=300, s-maxage=900','X-Robots-Tag':'noindex'}})
    waitUntil(cache.put(url.href,response.clone()))
    return response
  } catch (err) {
    const code = /^(origin-\d{3}|listing-format)$/.test(err.message) ? err.message :
      err.name === 'AbortError' ? 'timeout' : 'unavailable'
    return Response.json({error:code},{status:503,headers:{'Cache-Control':'no-store'}})
  }
}
