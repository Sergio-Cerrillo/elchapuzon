import { NextResponse, type NextRequest } from 'next/server'
import { ADMIN_COOKIE } from '@/lib/auth'
import { listPodcasts, mutatePodcast, PodcastRequestError, savePodcast } from '@/lib/supabase-podcasts'

async function withAdmin(request: NextRequest, action: () => Promise<unknown>) {
  const token = process.env.ADMIN_SESSION_TOKEN
  if (!token || request.cookies.get(ADMIN_COOKIE)?.value !== token) {
    return NextResponse.json({ error: 'Inicia sesión para gestionar los episodios.' }, { status: 401 })
  }

  try {
    return NextResponse.json(await action())
  } catch (error) {
    if (error instanceof PodcastRequestError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'La solicitud no tiene un formato válido.' }, { status: 400 })
    }
    console.error('Error en la gestión de podcasts:', error instanceof Error ? error.message : 'Error desconocido')
    return NextResponse.json({ error: 'No se pudo completar la operación en Supabase.' }, { status: 502 })
  }
}

export function GET(request: NextRequest) {
  return withAdmin(request, () => listPodcasts(true))
}

export function POST(request: NextRequest) {
  return withAdmin(request, async () => {
    await savePodcast((await request.json()) ?? {})
    return { ok: true }
  })
}

export function PATCH(request: NextRequest) {
  return withAdmin(request, async () => {
    const id = request.nextUrl.searchParams.get('id')
    if (!id) throw new PodcastRequestError(400, 'Falta el identificador del episodio.')
    const body = (await request.json()) ?? {}
    if (Object.keys(body).length === 1 && typeof body.published === 'boolean') {
      await mutatePodcast('PATCH', id, { is_published: body.published })
    } else {
      await savePodcast(body, id)
    }
    return { ok: true }
  })
}

export function DELETE(request: NextRequest) {
  return withAdmin(request, async () => {
    await mutatePodcast('DELETE', request.nextUrl.searchParams.get('id') ?? undefined)
    return { ok: true }
  })
}
