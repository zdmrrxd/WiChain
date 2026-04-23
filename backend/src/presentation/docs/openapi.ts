export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'DePIN Wi-Fi Marketplace API',
    version: '0.1.0',
    description: 'Hackathon-scoped backend API for hotspot discovery, blockchain payments, sessions, ratings, analytics, and admin views.'
  },
  servers: [
    {
      url: '/api/v1'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT'
      }
    },
    schemas: {
      ApiError: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          code: { type: 'string' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' }
              }
            }
          }
        }
      }
    }
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Check API health',
        responses: {
          '200': { description: 'API is healthy' }
        }
      }
    },
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a user or node owner',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password', 'role'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                  role: { type: 'string', enum: ['USER', 'NODE_OWNER'] }
                }
              }
            }
          }
        },
        responses: { '201': { description: 'Registered' }, '409': { description: 'Duplicate email' } }
      }
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' }
                }
              }
            }
          }
        },
        responses: { '200': { description: 'JWT tokens and user' }, '401': { description: 'Invalid credentials' } }
      }
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Refresh access token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refreshToken'],
                properties: { refreshToken: { type: 'string' } }
              }
            }
          }
        },
        responses: { '200': { description: 'Access token' } }
      }
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        security: [{ bearerAuth: [] }],
        summary: 'Get current user',
        responses: { '200': { description: 'Current user' }, '401': { description: 'Unauthorized' } }
      }
    },
    '/wallet/connect': {
      post: {
        tags: ['Wallet'],
        security: [{ bearerAuth: [] }],
        summary: 'Connect EVM wallet to current user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['walletAddress'],
                properties: { walletAddress: { type: 'string', example: '0x0000000000000000000000000000000000000000' } }
              }
            }
          }
        },
        responses: { '200': { description: 'Wallet connected' }, '409': { description: 'Wallet already connected' } }
      }
    },
    '/hotspots': {
      get: {
        tags: ['Hotspots'],
        summary: 'List hotspots',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100 } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'city', in: 'query', schema: { type: 'string' } },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['price', 'distance', 'rating', 'speed', 'newest'] } }
        ],
        responses: { '200': { description: 'Paginated hotspots' } }
      },
      post: {
        tags: ['Hotspots'],
        security: [{ bearerAuth: [] }],
        summary: 'Create hotspot',
        responses: { '201': { description: 'Created hotspot' }, '403': { description: 'Forbidden' } }
      }
    },
    '/hotspots/{id}': {
      get: {
        tags: ['Hotspots'],
        summary: 'Get hotspot detail',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Hotspot detail' }, '404': { description: 'Not found' } }
      },
      patch: {
        tags: ['Hotspots'],
        security: [{ bearerAuth: [] }],
        summary: 'Update hotspot',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Updated hotspot' }, '403': { description: 'Forbidden' } }
      },
      delete: {
        tags: ['Hotspots'],
        security: [{ bearerAuth: [] }],
        summary: 'Archive hotspot',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Archived hotspot' }, '403': { description: 'Forbidden' } }
      }
    },
    '/hotspots/{id}/packages': {
      get: {
        tags: ['Packages'],
        summary: 'List active packages for hotspot',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Packages' } }
      }
    },
    '/packages': {
      post: {
        tags: ['Packages'],
        security: [{ bearerAuth: [] }],
        summary: 'Create package',
        responses: { '201': { description: 'Created package' } }
      }
    },
    '/packages/{id}': {
      patch: {
        tags: ['Packages'],
        security: [{ bearerAuth: [] }],
        summary: 'Update package',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Updated package' } }
      }
    },
    '/payments/prepare': {
      post: {
        tags: ['Payments'],
        security: [{ bearerAuth: [] }],
        summary: 'Prepare blockchain payment',
        responses: { '200': { description: 'Pending payment metadata' } }
      }
    },
    '/payments/verify': {
      post: {
        tags: ['Payments'],
        security: [{ bearerAuth: [] }],
        summary: 'Verify blockchain payment',
        responses: { '200': { description: 'Confirmed purchase' }, '409': { description: 'Duplicate transaction' } }
      }
    },
    '/sessions/start': {
      post: {
        tags: ['Sessions'],
        security: [{ bearerAuth: [] }],
        summary: 'Start access session',
        responses: { '200': { description: 'Active session' } }
      }
    },
    '/sessions/end': {
      post: {
        tags: ['Sessions'],
        security: [{ bearerAuth: [] }],
        summary: 'End active session',
        responses: { '200': { description: 'Ended session' } }
      }
    },
    '/sessions/active': {
      get: {
        tags: ['Sessions'],
        security: [{ bearerAuth: [] }],
        summary: 'Get active session',
        responses: { '200': { description: 'Active session or null' } }
      }
    },
    '/ratings': {
      get: {
        tags: ['Ratings'],
        summary: 'List hotspot ratings',
        parameters: [{ name: 'hotspotId', in: 'query', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'Paginated ratings' } }
      },
      post: {
        tags: ['Ratings'],
        security: [{ bearerAuth: [] }],
        summary: 'Create rating',
        responses: { '201': { description: 'Created rating' } }
      }
    },
    '/analytics/owner': {
      get: {
        tags: ['Analytics'],
        security: [{ bearerAuth: [] }],
        summary: 'Owner or admin analytics',
        responses: { '200': { description: 'Analytics summary and revenue series' } }
      }
    },
    '/admin/users': {
      get: {
        tags: ['Admin'],
        security: [{ bearerAuth: [] }],
        summary: 'Admin user listing',
        responses: { '200': { description: 'Users' }, '403': { description: 'Forbidden' } }
      }
    },
    '/admin/hotspots': {
      get: {
        tags: ['Admin'],
        security: [{ bearerAuth: [] }],
        summary: 'Admin hotspot listing',
        responses: { '200': { description: 'Hotspots' }, '403': { description: 'Forbidden' } }
      }
    }
  }
} as const;
