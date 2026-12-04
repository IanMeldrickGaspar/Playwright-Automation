require('dotenv').config();

module.exports = {
  accounts: {
    user:  { id: process.env.USER_EMAIL, pw: process.env.USER_PASSWORD },
    admin: { id: process.env.ADMIN_USER, pw: process.env.ADMIN_PASSWORD },
    lgu:   { id: process.env.LGU_USER,   pw: process.env.LGU_PASSWORD },
  },
};