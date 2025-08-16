# TiviAI Payment API

A clean, production-ready Node.js payment processing API built with Fastify, following strict MVC architecture and integrated with Pagar.me payment gateway.

## 🏗️ Architecture

This API follows the **Model-View-Controller (MVC)** architecture pattern:

- **Controllers**: Handle HTTP requests and responses only
- **Services**: Contain all business logic and external API integrations
- **Routes**: Define API endpoints and connect them to controllers
- **No Database**: All payment data is processed through Pagar.me API without local storage

## 🚀 Features

- **Payment Processing**: Credit card, PIX, and Boleto payments via Pagar.me
- **Clean Architecture**: Strict separation of concerns following MVC pattern
- **API Documentation**: Swagger/OpenAPI documentation
- **Environment Configuration**: Secure configuration management
- **Error Handling**: Standardized error responses
- **Logging**: Structured logging with Pino
- **Health Checks**: API health monitoring endpoints
- **Production Ready**: Clean, maintainable, and scalable code

## 📋 Prerequisites

- Node.js 18+ 
- Pagar.me account and API credentials

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd TiviAI_Payment_API
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   # Pagar.me API Configuration
   PAGARME_API_KEY="your_pagarme_api_key_here"
   PAGARME_API_SECRET="your_pagarme_api_secret_here"
   PAGARME_ENVIRONMENT="test"
   
   # Server Configuration
   PORT=3333
   NODE_ENV="development"
   
   # CORS Configuration
   CORS_ORIGIN="*"
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

## 📚 API Endpoints

### Payments
- `POST /payments` - Process a new payment

### Health & Documentation
- `GET /health` - API health check
- `GET /documentation` - Swagger UI documentation

## 💳 Payment Processing

### Supported Payment Methods

1. **Credit Card**
   - Visa, Mastercard, American Express, etc.
   - Installment support
   - 3D Secure support

2. **PIX**
   - Instant Brazilian payment method
   - QR Code generation
   - Expiration time configuration

### Payment Flow

1. **Request Validation**: Validate incoming payment request data
2. **Data Formatting**: Format data for Pagar.me API
3. **Payment Processing**: Send payment request to Pagar.me using `criarPedido2()`
4. **Response Handling**: Process Pagar.me response and return standardized output

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev          # Start development server with hot reload
npm run build        # Build TypeScript to JavaScript
npm run start        # Start production server

# TypeScript
npm run tsc          # Type check TypeScript code
```

### Project Structure

```
src/
├── config/          # Environment configuration
├── controllers/     # HTTP request handlers
├── services/        # Business logic and external API integration
├── types/           # TypeScript type definitions
├── utils/           # Utility functions and helpers
├── routes.ts        # API route definitions
└── server.ts        # Server configuration and startup
```

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run tests with coverage
npm run test:coverage
```

## 🚀 Production Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Set production environment variables**
   ```env
   NODE_ENV=production
   PAGARME_ENVIRONMENT=production
   ```

3. **Start the production server**
   ```bash
   npm start
   ```

## 📊 Monitoring & Logging

- **Health Checks**: `/health` endpoint for monitoring
- **Structured Logging**: JSON logging with Pino
- **Error Tracking**: Centralized error handling and logging
- **Performance Monitoring**: Request duration tracking

## 🔒 Security Features

- **Input Validation**: Request data validation and sanitization
- **Environment Variables**: Secure configuration management
- **CORS Configuration**: Configurable cross-origin resource sharing
- **Error Handling**: No sensitive information in error responses

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🔄 Changelog

### v2.0.0
- Refactored to strict MVC architecture
- Removed database dependencies and Prisma ORM
- Simplified to focus only on payment processing
- Integrated with Pagar.me using `criarPedido2()` method
- Clean, maintainable, and production-ready code

### v1.0.0
- Initial release with database integration
- Full CRUD operations for customers and orders
- Complex payment processing flow 