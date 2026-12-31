import { supabaseAdmin, isSupabaseConfigured } from '../config/supabase.js';
import { deletePrivateDocument } from './storageService.js';

/**
 * Deletes expired print documents from private Supabase Storage
 * and marks their print_files rows with deleted_at.
 */
export async function runExpiredFileCleanup() {
  if (!isSupabaseConfigured) {
    return { skipped: true, deleted: 0, failed: 0 };
  }

  const nowIso = new Date().toISOString();
  const { data: expiredFiles, error } = await supabaseAdmin
    .from('print_files')
    .select('id, job_id, storage_path')
    .is('deleted_at', null)
    .lte('expires_at', nowIso)
    .limit(100);

  if (error || !expiredFiles?.length) {
    return { deleted: 0, failed: 0 };
  }

  let deleted = 0;
  let failed = 0;

  for (const file of expiredFiles) {
    try {
      await deletePrivateDocument(file.storage_path);
      await supabaseAdmin
        .from('print_files')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', file.id);

      await supabaseAdmin.from('print_logs').insert({
        job_id: file.job_id,
        actor_type: 'SYSTEM',
        event: 'FILE_AUTO_DELETED',
        details_json: { reason: 'retention_expired' },
      });
      deleted += 1;
    } catch (err) {
      console.error(`[Cleanup] Failed for ${file.id}:`, err.message);
      failed += 1;
    }
  }

  return { deleted, failed };
}
