const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Personal Library API',
    version: '1.0.0',
    description: 'API documentation for the Express personal library project.'
  },
  servers: [
    {
      url: 'http://localhost:3006',
      description: 'Local development server'
    }
  ],
  tags: [
    { name: 'Auth', description: 'Authentication endpoints' },
    { name: 'Books', description: 'Protected book library endpoints' }
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: 'token',
        description: 'JWT session token stored in the token cookie after login.'
      },
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Use the token returned by /auth/login in Authorization: Bearer <token>.'
      }
    },
    schemas: {
      Credentials: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: {
            type: 'string',
            example: 'alice'
          },
          password: {
            type: 'string',
            example: 'secret123'
          }
        }
      },
      SuccessMessage: {
        type: 'object',
        properties: {
          message: {
            type: 'string',
            example: 'User created!'
          }
        }
      },
      LoginSuccess: {
        type: 'object',
        properties: {
          message: {
            type: 'string',
            example: 'Success'
          },
          token: {
            type: 'string',
            example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
          }
        }
      },
      ErrorMessage: {
        type: 'object',
        properties: {
          message: {
            type: 'string',
            example: 'Invalid credentials'
          }
        }
      },
      BookInput: {
        type: 'object',
        required: ['title', 'author'],
        properties: {
          title: {
            type: 'string',
            example: 'Dune'
          },
          author: {
            type: 'string',
            example: 'Frank Herbert'
          }
        }
      },
      Book: {
        type: 'object',
        properties: {
          id: {
            type: 'integer',
            example: 1
          },
          title: {
            type: 'string',
            example: 'Dune'
          },
          author: {
            type: 'string',
            example: 'Frank Herbert'
          },
          ownerId: {
            type: 'integer',
            example: 1
          }
        }
      }
    }
  },
  paths: {
    '/auth/signup': {
      post: {
        tags: ['Auth'],
        summary: 'Create a new user account',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Credentials' }
            }
          }
        },
        responses: {
          201: {
            description: 'User created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SuccessMessage' }
              }
            }
          },
          400: {
            description: 'Missing username or password',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorMessage' }
              }
            }
          },
          409: {
            description: 'Username already exists',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorMessage' }
              }
            }
          }
        }
      }
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in and receive a JWT cookie',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Credentials' }
            }
          }
        },
        responses: {
          200: {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/LoginSuccess' }
              }
            }
          },
          401: {
            description: 'Invalid credentials',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorMessage' }
              }
            }
          }
        }
      }
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Clear the current login cookie',
        responses: {
          200: {
            description: 'Logout successful',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SuccessMessage' }
              }
            }
          }
        }
      }
    },
    '/api/books': {
      get: {
        tags: ['Books'],
        summary: 'List books for the logged-in user',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        responses: {
          200: {
            description: 'User library returned',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: { $ref: '#/components/schemas/Book' }
                }
              }
            }
          },
          401: {
            description: 'Missing or invalid login cookie or bearer token',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorMessage' }
              }
            }
          }
        }
      },
      post: {
        tags: ['Books'],
        summary: 'Add a book to the logged-in user library',
        security: [{ cookieAuth: [] }, { bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BookInput' }
            }
          }
        },
        responses: {
          201: {
            description: 'Book created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Book' }
              }
            }
          },
          400: {
            description: 'Missing title or author',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorMessage' }
              }
            }
          },
          401: {
            description: 'Missing or invalid login cookie or bearer token',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorMessage' }
              }
            }
          }
        }
      }
    }
  }
};

module.exports = swaggerSpec;
