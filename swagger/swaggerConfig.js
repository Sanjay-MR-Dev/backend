const swaggerJSDoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Student API',
            version: '1.0.0',
            description: 'API documentation for Student Management System',
        },
        servers: [
            {
                url: 'http://localhost:5000/api',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
                csrfToken: {
                    type: 'apiKey',
                    in: 'header',
                    name: 'x-csrf-token',
                    description: 'CSRF Token',
                },
            },
            schemas: {
                Student: {
                    type: 'object',
                    properties: {
                        first_name: { type: 'string' },
                        last_name: { type: 'string' },
                        email: { type: 'string' },
                        image: { type: 'string' },
                    },
                    required: ['first_name', 'last_name', 'email'],
                },
                StudentWithID: {
                    allOf: [
                        { $ref: '#/components/schemas/Student' },
                        {
                            type: 'object',
                            properties: {
                                id: { type: 'integer' },
                            },
                        },
                    ],
                },
            },
        },
        security: [
            {
                bearerAuth: [],
                csrfToken: [],
            },
        ],
        paths: {
            '/login': {
                post: {
                    summary: 'Login and get JWT token',
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        username: { type: 'string' },
                                        password: { type: 'string' },
                                    },
                                    required: ['username', 'password'],
                                },
                            },
                        },
                    },
                    responses: {
                        200: {
                            description: 'Login successful',
                            content: {
                                'application/json': {
                                    schema: {
                                        type: 'object',
                                        properties: {
                                            token: { type: 'string' },
                                        },
                                    },
                                },
                            },
                        },
                        401: { description: 'Invalid credentials' },
                    },
                },
            },
            '/csrf-token': {
                get: {
                    summary: 'Get csrf token',
                    responses: {
                        200: {
                            description: 'CSRF token received',
                            content: {
                                'application/json': {
                                    schema: {
                                        type: 'object',
                                        properties: {
                                            csrfToken: {
                                                type: 'string',
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
            '/users': {
                post: {
                    summary: 'Create a new student',
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/Student' },
                            },
                        },
                    },
                    responses: {
                        201: {
                            description: 'Student created',
                            content: {
                                'application/json': {
                                    schema: { $ref: '#/components/schemas/StudentWithID' },
                                },
                            },
                        },
                    },
                },
            },
            '/usersvalue': {
                post: {
                    summary: 'Get students (paginated)',
                    parameters: [
                        {
                            in: 'query',
                            name: 'page',
                            schema: { type: 'integer' },
                        },
                        {
                            in: 'query',
                            name: 'limit',
                            schema: { type: 'integer' },
                        },
                        {
                            in: 'query',
                            name: 'offset',
                            schema: { type: 'integer' },
                        },
                    ],
                    responses: {
                        200: {
                            description: 'List of students',
                            content: {
                                'application/json': {
                                    schema: {
                                        type: 'array',
                                        items: { $ref: '#/components/schemas/StudentWithID' },
                                    },
                                },
                            },
                        },
                    },
                },
            },
            '/users/{id}': {
                put: {
                    summary: 'Update student by ID',
                    parameters: [
                        {
                            name: 'id',
                            in: 'path',
                            required: true,
                            schema: { type: 'integer' },
                        },
                    ],
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/Student' },
                            },
                        },
                    },
                    responses: {
                        200: {
                            description: 'Student updated',
                            content: {
                                'application/json': {
                                    schema: { $ref: '#/components/schemas/StudentWithID' },
                                },
                            },
                        },
                    },
                },
                delete: {
                    summary: 'Delete student by ID',
                    parameters: [
                        {
                            name: 'id',
                            in: 'path',
                            required: true,
                            schema: { type: 'integer' },
                        },
                    ],
                    responses: {
                        200: { description: 'Student deleted' },
                    },
                },
            },
        },
    },
    apis: [],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
