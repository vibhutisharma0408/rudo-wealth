import { Model, DataTypes, Sequelize, Optional } from 'sequelize';

interface UserAttributes {
    id: string;
    firebaseUID: string;
    email: string;
    name?: string;
    fcmToken?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id'> { }

export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
    public id!: string;
    public firebaseUID!: string;
    public email!: string;
    public name?: string;
    public fcmToken?: string;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

export const initUser = (sequelize: Sequelize) => {
    User.init({
        id: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4,
            primaryKey: true
        },
        firebaseUID: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true
            }
        },
        name: {
            type: DataTypes.STRING
        },
        fcmToken: {
            type: DataTypes.STRING
        }
    }, {
        sequelize,
        tableName: 'users',
        timestamps: true
    });

    return User;
};
