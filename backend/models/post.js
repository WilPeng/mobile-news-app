const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./user');

const Post = sequelize.define('Post', {
  title: { type: DataTypes.STRING },
  content: { type: DataTypes.JSONB },
}, { tableName: 'posts', timestamps: true });

Post.belongsTo(User, { foreignKey: 'userId', as: 'author' });

module.exports = Post;
