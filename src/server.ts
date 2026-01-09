/**
 * Express Server
 * Main entry point for the application
 */

import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { connectDB } from './config/database';
import { initializeFirebase } from './config/firebase';
import { errorHandler, notFound } from './middleware/errorHandler';
import logger from './utils/logger';

// Import routes
import userRoutes from './routes/userRoutes';
import groupRoutes from './routes/groupRoutes';
import expenseRoutes from './routes/expenseRoutes';
import balanceRoutes from './routes/balanceRoutes';
import settlementRoutes from './routes/settlementRoutes';

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;
const API_VERSION = process.env.API_VERSION || 'v1';

import { apiLimiter } from './middleware/rateLimiter';

// Security middleware
app.use(helmet());
app.use(cors());
app.use(apiLimiter);

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
if (process.env.NODE_ENV !== 'production') {
    app.use(morgan('dev'));
} else {
    app.use(morgan('combined'));
}

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

import swaggerUi from 'swagger-ui-express';
import { specs } from './config/swagger';

// API routes
app.use(`/api/${API_VERSION}/users`, userRoutes);
app.use(`/api/${API_VERSION}/groups`, groupRoutes);
app.use(`/api/${API_VERSION}/expenses`, expenseRoutes);
app.use(`/api/${API_VERSION}/balances`, balanceRoutes);
app.use(`/api/${API_VERSION}/settlements`, settlementRoutes);

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Root endpoint
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'RuDo Wealth Expense Splitter API',
        version: '1.0.0',
        docs: '/api-docs',
        endpoints: {
            health: '/health',
            users: `/api/${API_VERSION}/users`,
            groups: `/api/${API_VERSION}/groups`,
            expenses: `/api/${API_VERSION}/expenses`,
            balances: `/api/${API_VERSION}/balances`,
            settlements: `/api/${API_VERSION}/settlements`
        }
    });
});

// 404 handler
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

// Start server
export const startServer = async () => {
    try {
        // Connect to PostgreSQL
        const sequelize = await connectDB();

        // Initialize Firebase
        initializeFirebase();

        // Start listening
        const server = app.listen(PORT, () => {
            logger.info(`Server running on port ${PORT}`);
            logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
            logger.info(`API Version: ${API_VERSION}`);
            logger.info(`Swagger Docs: http://localhost:${PORT}/api-docs`);
        });

        // Graceful Shutdown
        const shutdown = async () => {
            logger.info('SIGTERM/SIGINT received. Shutting down gracefully...');
            server.close(async () => {
                logger.info('HTTP server closed.');
                try {
                    await sequelize.close();
                    logger.info('Database connection closed.');
                    process.exit(0);
                } catch (err) {
                    logger.error('Error closing database connection:', err);
                    process.exit(1);
                }
            });
        };

        process.on('SIGTERM', shutdown);
        process.on('SIGINT', shutdown);

        return server;
    } catch (error) {
        logger.error('Failed to start server:', error);
        process.exit(1);
    }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    logger.error('Unhandled Promise Rejection:', err);
    process.exit(1);
});

// Start the server if run directly
if (require.main === module) {
    startServer();
}

export default app;
