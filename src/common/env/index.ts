import * as dotenv from 'dotenv';
import * as process from 'process';

dotenv.config({ path: '.env' });

const PORT: number = +process.env.PORT || 5001;
const NODE_ENV = process.env.NODE_ENV || 'development';

const DATABASE_URL = process.env.DATABASE_URL;

const MINIO_ACCESS_KEY = process.env.MINIO_ACCESS_KEY;
const MINIO_SECRET_KEY = process.env.MINIO_SECRET_KEY;
const MINIO_BUCKET = process.env.MINIO_BUCKET || 'files';
const MINIO_ENDPOINT = process.env.MINIO_ENDPOINT;
const MINIO_PORT = process.env.MINIO_PORT;
const MINIO_USE_SSL = process.env.MINIO_USE_SSL || 'false';

export {
  NODE_ENV,
  PORT,
  DATABASE_URL,
  MINIO_ACCESS_KEY,
  MINIO_SECRET_KEY,
  MINIO_BUCKET,
  MINIO_ENDPOINT,
  MINIO_PORT,
  MINIO_USE_SSL,
};
