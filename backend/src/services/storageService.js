import crypto from 'crypto';
import { supabaseAdmin } from '../config/supabase.js';
import { env } from '../config/env.js';

export async function uploadPrivateDocument({ shopId, buffer, mimeType, ext }) {
  const randomName = `${crypto.randomUUID()}.${ext}`;
  const storagePath = `${shopId}/${new Date().toISOString().slice(0, 10)}/${randomName}`;
  const sha256Hash = crypto.createHash('sha256').update(buffer).digest('hex');

  const { error } = await supabaseAdmin.storage
    .from(env.storageBucket)
    .upload(storagePath, buffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  return { storagePath, sha256Hash };
}

export async function createSignedDownloadUrl(storagePath, expiresInSeconds = 60) {
  const { data, error } = await supabaseAdmin.storage
    .from(env.storageBucket)
    .createSignedUrl(storagePath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw new Error(`Failed to create signed URL: ${error?.message || 'unknown error'}`);
  }

  return data.signedUrl;
}

export async function deletePrivateDocument(storagePath) {
  const { error } = await supabaseAdmin.storage
    .from(env.storageBucket)
    .remove([storagePath]);

  if (error) {
    throw new Error(`Storage delete failed: ${error.message}`);
  }
}
