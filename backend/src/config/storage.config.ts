import { registerAs } from '@nestjs/config';
import * as path from 'path';

export default registerAs('storage', () => {
  const localDirRaw = process.env.STORAGE_LOCAL_DIR || './storage/uploads';
  const maxUploadSizeMb = parseInt(process.env.MAX_UPLOAD_SIZE_MB || '5', 10);
  const maxStorageQuotaGb = parseInt(
    process.env.MAX_STORAGE_QUOTA_GB || '5',
    10,
  );

  return {
    driver: process.env.STORAGE_DRIVER || 'local',
    localDir: path.resolve(process.cwd(), localDirRaw),
    publicMediaBaseUrl: (
      process.env.PUBLIC_MEDIA_BASE_URL || 'http://localhost:4000/uploads'
    ).replace(/\/+$/, ''),
    maxUploadSizeMb,
    maxUploadSizeBytes: maxUploadSizeMb * 1024 * 1024,
    maxStorageQuotaGb,
    maxStorageQuotaBytes: maxStorageQuotaGb * 1024 * 1024 * 1024,
  };
});
