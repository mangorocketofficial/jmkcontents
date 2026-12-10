import { contact } from '../../cloudflare/server/contact.mjs'
export const onRequest = ({ request, env }) => contact(request, env)
