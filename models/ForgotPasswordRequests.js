const { DataTypes } = require('sequelize');
const sequelize = require('../utils/database');

const ForgotPasswordRequests = sequelize.define('ForgotPasswordRequests', {
  id: {
    type: DataTypes.UUID,
    allowNull: false,
    primaryKey: true,
  },
  active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  expiresby: DataTypes.DATE,
});

module.exports = ForgotPasswordRequests;
