import { cleanEnv, str, port, url } from 'envalid';
import dotenv from 'dotenv';

dotenv.config();

export const env = cleanEnv(process.env, {
    NODE_ENV: str({ choices: ['development', 'test', 'production', 'staging'], default: 'development' }),
    PORT: port({ default: 3000 }),
    API_VERSION: str({ default: 'v1' }),
    DATABASE_URL: url(),
    // Firebase - either path or credentials
    FIREBASE_SERVICE_ACCOUNT_PATH: str({ default: '' }),
    FIREBASE_PROJECT_ID: str({ default: '' }),
    FIREBASE_PRIVATE_KEY: str({ default: '' }),
    FIREBASE_CLIENT_EMAIL: str({ default: '' }),
    // Optional
    FCM_SERVER_KEY: str({ default: '' }),
});
