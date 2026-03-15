const request = require('supertest');
const { createApp } = require('../src/app');
const { query } = require('../src/db');

describe('Server API Tests', () => {
  let server;
  let userToken;
  let resourceId;

  beforeAll(async () => {
    const app = createApp();
    server = app.listen(0);
    // Clean up previous runs
    const oldResources = await query('SELECT id FROM resources WHERE name = "Test Resource"');
    for (const r of oldResources) {
      await query('DELETE FROM orders WHERE resource_id = ?', [r.id]);
    }
    await query('DELETE FROM admin_users WHERE username = "testadmin"');
    await query('DELETE FROM resources WHERE name = "Test Resource"');
    const res = await query(`
      INSERT INTO resources (category_id, name, type, description, stock, need_audit, status)
      VALUES (1, 'Test Resource', '场地', 'desc', 10, 0, 1)
    `);
    resourceId = res.insertId;
  });

  afterAll(async () => {
    server.close();
    // Clean up
    if (resourceId) {
      await query('DELETE FROM orders WHERE resource_id = ?', [resourceId]);
    }
    await query('DELETE FROM resources WHERE name = "Test Resource"');
    await query('DELETE FROM users WHERE name = "Test User"');
  });

  it('should login as mock user', async () => {
    const res = await request(server)
      .post('/api/user/mock-login')
      .send({ name: 'Test User', userNo: '123456' });
    
    expect(res.status).toBe(200);
    expect(res.body.code).toBe(0);
    expect(res.body.data.token).toBeDefined();
    userToken = res.body.data.token;
  });

  it('should list categories', async () => {
    const res = await request(server).get('/api/categories');
    console.log('Categories response:', res.body);
    expect(res.status).toBe(200);
    expect(res.body.code).toBe(0);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('should create an order', async () => {
    const res = await request(server)
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        resource_id: resourceId,
        start_time: new Date().toISOString(),
        end_time: new Date(Date.now() + 3600000).toISOString(),
        quantity: 1,
        purpose: 'Test purpose'
      });
    
    if (res.body.code !== 0) {
      console.log('Create order failed:', res.body);
    }
    expect(res.status).toBe(200);
    expect(res.body.code).toBe(0);
  });

  it('should list resources', async () => {
    const res = await request(server).get('/api/resources?category_id=1');
    expect(res.status).toBe(200);
    expect(res.body.code).toBe(0);
    expect(Array.isArray(res.body.data.items)).toBe(true);
  });

  it('should list user orders', async () => {
    const res = await request(server)
      .get('/api/orders')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(200);
    expect(res.body.code).toBe(0);
    expect(Array.isArray(res.body.data.items)).toBe(true);
  });
});
