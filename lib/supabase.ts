import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Client untuk frontend (row level security aktif)
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Client untuk server-side (bypass RLS)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

/**
 * Upload file ke Supabase Storage
 */
export async function uploadFile(
  bucket: string,
  path: string,
  file: File | Blob,
  contentType?: string
): Promise<string | null> {
  const { data, error } = await supabaseAdmin.storage
    .from(bucket)
    .upload(path, file, {
      contentType: contentType || 'image/jpeg',
      upsert: true,
    })

  if (error) {
    console.error('Upload error:', error)
    return null
  }

  const { data: urlData } = supabaseAdmin.storage
    .from(bucket)
    .getPublicUrl(data.path)

  return urlData.publicUrl
}

/**
 * Buat channel realtime untuk tracking pesanan
 */
export function createTrackingChannel(
  pesananId: string,
  onUpdate: (payload: any) => void
) {
  return supabase
    .channel(`tracking-${pesananId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'status_pesanan',
        filter: `pesanan_id=eq.${pesananId}`,
      },
      onUpdate
    )
    .subscribe()
}
