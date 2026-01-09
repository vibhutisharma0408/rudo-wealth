import { Sequelize } from 'sequelize';
import logger from '../utils/logger';

const sequelize = new Sequelize(process.env.DATABASE_URL || 'postgres://localhost:5432/rudowealth', {
    dialect: 'postgres',
    logging: (msg) => logger.debug(msg),
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
    }
});

export const connectDB = async (): Promise<Sequelize> => {
    try {
        await sequelize.authenticate();
        logger.info('PostgreSQL Connected');

        // Sync models (in development, you might use { force: true } or { alter: true })
        // For now, we'll just sync.
        await sequelize.sync({ alter: true });
        logger.info('Database Synced');

        return sequelize;
    } catch (error) {
        logger.error('Error connecting to PostgreSQL:', error);
        process.exit(1);
    }
};

export { sequelize };
