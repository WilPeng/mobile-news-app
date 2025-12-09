const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./user');
const Post = require('./post');

const Like = sequelize.define('Like', {}, { tableName: 'likes', timestamps: true });

Like.belongsTo(User, { foreignKey: 'userId' });
Like.belongsTo(Post, { foreignKey: 'postId' });

module.exports = Like;
