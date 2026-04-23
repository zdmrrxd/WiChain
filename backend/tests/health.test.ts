import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

describe('GET /api/v1/health', () => {
  it('returns the API health response contract', async () => {
    const response = await request(createApp()).get('/api/v1/health').expect(200);

    expect(response.body).toMatchObject({
      success: true,
      data: {
        status: 'ok'
      }
    });
    expect(response.body.data.timestamp).toEqual(expect.any(String));
    expect(response.body.data.uptimeSeconds).toEqual(expect.any(Number));
  });
});

describe('GET /docs/openapi.json', () => {
  it('serves the OpenAPI document', async () => {
    const response = await request(createApp()).get('/docs/openapi.json').expect(200);

    expect(response.body).toMatchObject({
      openapi: '3.0.3',
      info: {
        title: 'DePIN Wi-Fi Marketplace API'
      }
    });
    expect(response.body.paths['/wallet/connect']).toBeDefined();
  });
});
