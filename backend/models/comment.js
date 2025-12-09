const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./user');
const Post = require('./post');

const Comment = sequelize.define('Comment', {
  content: { type: DataTypes.TEXT, allowNull: false },
  parentCommentId: { type: DataTypes.INTEGER, allowNull: true },
}, { tableName: 'comments', timestamps: true });

Comment.belongsTo(User, { foreignKey: 'userId', as: 'author' });
Comment.belongsTo(Post, { foreignKey: 'postId' });

module.exports = Comment;
