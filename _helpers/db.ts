import config from '../config.json';
import mysql from 'mysql2/promise';
import Sequelize from 'sequelize';
import accountModel from '../accounts/account.model';
import refreshModel from '../accounts/refresh-token.model';

const db: any = {};
export default db;

initialize();

async function initialize() {
    const { host, port, user, password, database } = config.database;
    
    // Connect to MySQL server instance and generate DB if absent
    const connection = await mysql.createConnection({ host, port, user, password });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\`;`);
    
    // Bind Sequelize client mapper
    const sequelize = new Sequelize.Sequelize(database, user, password, { dialect: 'mysql' });
    
    // Attach database entry tables
    db.Account = accountModel(sequelize);
    db.RefreshToken = refreshModel(sequelize);
    
    // Build object relational data associations
    db.Account.hasMany(db.RefreshToken, { onDelete: 'CASCADE' });
    db.RefreshToken.belongsTo(db.Account);
    
    // Sync models to generate live structured tables
    await sequelize.sync();
}