const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'db_students',
  password: '123456789',
  port: 5432,
});

pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
}); 

module.exports = pool;


