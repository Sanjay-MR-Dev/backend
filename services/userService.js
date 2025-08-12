const pool = require('../config/db');
const jwt = require('jsonwebtoken');
const { logError } = require('../utils/logger');
const JWT_SECRET = 'your_jwt_secret_key';


class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

const verifyToken = (token) => {
  if (!token) {
    console.log("it is verify token module");
    throw new ApiError(401, 'Access token required');
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log(decoded, "jjjjjjjjjjjjjjjjjjjj");
    return decoded;
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      logError = (`Token Expired: ${error.stack || error.message}`);
      throw new ApiError(401, 'Token is Expired');
    }
    else {
      logError = (`Token Invalid: ${error.stack || error.message}`);
      throw new ApiError(401, "Invalid Token");
    }
  }
};

/*
const bulkCreateUsers = async (token, students) => {
  try {
    
    const decoded = verifyToken(token);
    console.log(`User ${decoded.username} is bulk inserting users`);

    const totalRecord = students.length;

    const sql = `
    INSERT INTO tbl_students(first_name, last_name, email)
    Select first_name,last_name,email from json_to_recordset($1::json)
    as t(first_name TEXT,last_name TEXT,email TEXT) where email NOT IN (select email from tbl_students)
    RETURNING *`;

    const { rows } = await pool.query(sql, [JSON.stringify(students)]);

    const insertedCount = rows.length;
    const duplicateCount = totalRecord - insertedCount;

    return { insertedCount, duplicateCount, rows };

  } catch (err) {
    logError = (`BulkCreateUsers Error: ${error.stack || error.message}`);
    throw err;
  }
};

const bulkUpdateUsers = async (token, dbstudents) => {
  try {
    const decoded = verifyToken(token);
    console.log(`User ${decoded.username} is Bulk updating`);

    if (dbstudents.length === 0) {
      return [];
    }

    const totalUpdateRecord = dbstudents.length;
    const sql = `
    UPDATE tbl_students s 
      SET
        first_name = t.first_name,
        last_name = t.last_name,
        email = t.email
      FROM json_to_recordset($1::json)
        AS t(id INT, first_name TEXT, last_name TEXT, email TEXT)
      WHERE s.id = t.id
        AND NOT EXISTS (
          SELECT 1 FROM tbl_students s2
          WHERE s2.email = t.email
            AND s2.id <> t.id
            AND s2.email IS NOT NULL
        )
      RETURNING *`;

    const { rows } = await pool.query(sql, [JSON.stringify(dbstudents)]);

    const insertedUpdateCount = rows.length;
    const duplicateUpdateCount = totalUpdateRecord - insertedUpdateCount;

    return { insertedUpdateCount, duplicateUpdateCount, rows };
  } catch (err) {
   logError = (`BulkUpdateUsers: ${error.stack || error.message}`);
    console.error("bulkUpdateUsers Error:", err.message || err);
    throw err;
  }
}*/

const checkEmail = async (token, email) => {
  const decoded = verifyToken(token);

  console.log(`User ${decoded.username} is checking email`);
  const sql = 'SELECT id FROM tbl_students WHERE email = $1';
  const { rows } = await pool.query(sql, [email]);
  return rows.length > 0;

};

const checkEmailUpdate = async (token, email, id) => {
  const decoded = verifyToken(token);
  console.log(`User ${decoded.username} is updating email id: ${id}`);
  const sql = 'SELECT id FROM tbl_students WHERE email = $1 AND id != $2';
  const values = [email, id];
  const { rows } = await pool.query(sql, values);
  return rows.length > 0;
};

const createUser = async (token, user) => {
  const decoded = verifyToken(token);
  console.log(decoded);
  console.log(`User ${decoded.username} is create user `);
  const { first_name, last_name, email, image } = user;

  const sql =
    ` INSERT INTO tbl_students (first_name, last_name, email, image)
    VALUES ($1, $2, $3,$4)
    RETURNING id, first_name, last_name, email, image`;

  const values = [first_name, last_name, email, image];
  const { rows } = await pool.query(sql, values);
  return rows[0];
};

const getUsersCount = async () => {
    const sql = `SELECT COUNT(*) FROM tbl_students`;
    const { rows } = await pool.query(sql);
    return parseInt(rows[0].count);
};

const getUsers = async (token,req) => {
  const accessor = verifyToken(token);
  console.log(`User ${accessor.username} is accessing the list `);

  const page = parseInt(req.query.page) || 1 ;
  const limit = parseInt(req.query.limit) || 2;
  const offset = parseInt(req.query.offset) || (page - 1 ) * limit ;
  console.log(page,"page");
  console.log(limit,"limit");
  console.log(offset,"offset");

  const sql = `
    SELECT *
    FROM tbl_students
    ORDER BY id DESC
    LIMIT $1 OFFSET $2`;

    const values = [limit,offset];
  const { rows } = await pool.query(sql,values);
  return rows;
};


const updateUsers = async (token, id, user) => {
  const accessor = verifyToken(token);
  console.log(`User ${accessor.username} is updating the list id: ${id}`);
  const { first_name, last_name, email, image } = user;

  const sql = `
    UPDATE tbl_students
    SET first_name = $1,
        last_name = $2,
        email = $3,
        image = COALESCE($4, image)
    WHERE id = $5
    RETURNING id, first_name, last_name, email,image`;

  const values = [first_name, last_name, email, image, id];
  const { rows } = await pool.query(sql, values);
  return rows[0];
};

const deleteUsers = async (token, id) => {
  const accessor = verifyToken(token);
  console.log(`User ${accessor.username} is deleting the list id: ${id} `);
  const sql = 'DELETE FROM tbl_students WHERE id = $1';
  await pool.query(sql, [id]);
};

module.exports = {
  checkEmail,
  checkEmailUpdate,
  createUser,
  getUsers,
  getUsersCount,
  updateUsers,
  deleteUsers,
  //bulkCreateUsers,
  //bulkUpdateUsers
};

