import { admin } from '../../cloudflare/server/admin.mjs'
export const onRequest = ({ request, env }) => admin(request, env)
