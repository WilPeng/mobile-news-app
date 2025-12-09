const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./user');

const Draft = sequelize.define('Draft', {
  title: { type: DataTypes.STRING },
  content: { type: DataTypes.JSONB },
  postId: { type: DataTypes.INTEGER, allowNull: true },
}, { tableName: 'drafts', timestamps: true });

Draft.belongsTo(User, { foreignKey: 'userId' });

module.exports = Draft;
