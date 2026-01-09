import request from 'supertest';
import app from '../server'; // Assuming you export app from server.ts

describe('Health Check', () => {
    it('should return 200 OK', async () => {
        const res = await request(app).get('/health');
        expect(res.status).toBe(200);
        expect(res.body.success).toBe(true);
    });
});
