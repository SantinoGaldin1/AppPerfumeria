// Borra la cuenta del usuario que llama y, en cascada, todos sus datos. Corre en el
// servidor porque hace falta la clave secreta. Solo se puede borrar la propia cuenta: el
// id sale de la sesión, nunca del pedido.
import { withSupabase } from 'npm:@supabase/server@1'

export default {
  fetch: withSupabase({ auth: 'user' }, async (request, context) => {
    const body = await request.json().catch(() => null)
    if (body?.confirm !== 'ELIMINAR') {
      return Response.json({ code: 'not_confirmed' }, { status: 400 })
    }

    // Primero sus fotos: no se borran solas con la cuenta
    const folder = context.userClaims!.id
    const photos = context.supabaseAdmin.storage.from('fotos')
    const { data: files } = await photos.list(folder, { limit: 1000 })
    if (files?.length) await photos.remove(files.map((file) => `${folder}/${file.name}`))

    const { error } = await context.supabaseAdmin.auth.admin.deleteUser(
      context.userClaims!.id,
    )
    if (error) {
      console.error('delete-account', error.message)
      return Response.json({ code: 'failed' }, { status: 500 })
    }
    return Response.json({ deleted: true })
  }),
}
