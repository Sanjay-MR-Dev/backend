const userService = require('../services/userService');
const fs = require('fs');
const path = require('path');
const { logError } = require('../utils/logger');


class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

const extractToken = (req) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log("Token is missing or malformed");
    throw new ApiError(401, 'Authorization header is missing or malformed');
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    console.log("Token Part missing after Bearer")
    throw new ApiError(401, 'Token not found in Authorization header');
  }
  console.log(token, "Token Token");
  return token;

};


const saveBase64Image = (base64String) => {
  if (!base64String) return null;

  const matches = base64String.match(/^data:(.+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new ApiError(400, 'Invalid base64 image format');
  }

  const mimeType = matches[1];
  const extension = mimeType.split('/')[1];
  const base64Data = matches[2];

  const fileName = `${Date.now()}-${Math.round(Math.random() * 1E9)}.${extension}`;
  const filePath = path.join(__dirname, '..', 'uploads', fileName);

  fs.writeFileSync(filePath, base64Data, 'base64');
  return `uploads/${fileName}`;
};
/*
const bulkCreateUsers = async (req, res) => {
  try {
    const token = extractToken(req);
    const { students } = req.body;

    const createdUsers = await userService.bulkCreateUsers(token, students);
    res.status(201).json({
      message: "Users inserted successfully",
      inserted: createdUsers.insertedCount,
      duplicates: createdUsers.duplicateCount,
      data: createdUsers.rows
    });

  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message || "Internal Server Error" });
  }
};

const bulkUpdateUsers = async (req, res) => {
  try {
    const token = extractToken(req);
    const { dbStudents } = req.body;

    const updateAllUsers = await userService.bulkUpdateUsers(token, dbStudents);
    res.status(201).json({
      message: "Updated All Users Sucessfully",
      updateInserted: updateAllUsers.insertedUpdateCount,
      updateDuplicates: updateAllUsers.duplicateUpdateCount,
      data: updateAllUsers.rows
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message || "Internal Server Error" });
  }
}*/

const createUser = async (req, res) => {
  try {
    const token = extractToken(req);
    const { email, image, first_name, last_name } = req.body;

    const emailExists = await userService.checkEmail(token, email);
    if (emailExists) {
      throw new ApiError(400, 'Email already exists');
    }

    const imagepath = image ? saveBase64Image(image) : null;

    const newUser = await userService.createUser(token, {
      first_name,
      last_name, email,
      image: imagepath
    });
    res.status(201).json(newUser);
  } catch (error) {
    if (error.statusCode === 401) {
      throw new ApiError(401, error.message);
    }
    logError(`Error Create user: ${error.stack || error.message}`);
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};


const getUsers = async (req, res) => {
  try {
    const token = extractToken(req);
    const users = await userService.getUsers(token,req);
    const total = await userService.getUsersCount();
    res.json({
      data:users,
      total:total
    });
  } catch (error) {
    if (error.statusCode === 401) {
      throw new ApiError(401, error.message);
    }
    logError(`Error Fetching user: ${error.stack || error.message}`);
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

const updateUsers = async (req, res) => {
  try {
    const token = extractToken(req);
    const { id } = req.params;
    const { email, image, ...rest } = req.body;

    const emailExists = await userService.checkEmailUpdate(token, email, id);
    if (emailExists) {
      throw new ApiError(400, "Email Already Existed");
    }
    const imagePath = image ? saveBase64Image(image) : null;

    const updatedUser = await userService.updateUsers(token, id, { ...rest, email, image: imagePath });
    res.json(updatedUser);
  } catch (error) {
    if (error.statusCode === 401) {
      throw new ApiError(401, error.message);
    }
    logError(`Error Updating user: ${error.stack || error.message}`);
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

const deleteUsers = async (req, res) => {
  try {
    const token = extractToken(req);
    await userService.deleteUsers(token, req.params.id);
    res.sendStatus(204);
  } catch (error) {
    if (error.statusCode === 401) {
      throw new ApiError(401, error.message);
    }
    logError(`Error Deleting user: ${error.stack || error.message}`);
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

module.exports = {
  createUser,
  getUsers,
  updateUsers,
  deleteUsers,
  //bulkCreateUsers,
  //bulkUpdateUsers
};
