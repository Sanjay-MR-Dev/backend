const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const jwt = require('jsonwebtoken');
const userRoute = require('./routes/userRoutes');
const cookieParser = require('cookie-parser');
const csrf = require('csurf');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger/swaggerConfig');


const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'your_jwt_secret_key';
const REFRESH_SECRET = 'your_refresh_secret_key';

const csrfProtection = csrf({ cookie: true });

app.use(helmet());  
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));


app.use(express.json());
app.use(cookieParser());

app.get('/', (req, res) => {
  res.send('Server is running');
});


const generateAccessToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
};

const generateRefreshToken = (payload) => {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '3h' });
}

let refreshTokens = {};


const users = [
  { username: 'sanjayravi', password: 'sanjay123' },
  { username: 'a', password: 'a' },
  { username: 'user2', password: 'pass2' },
];

app.post('/api/login', (req, res) => {
  console.log('Login attempt:', req.body);
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);


  if (user) {
    const payload = { username: user.username };
    const accessToken = generateAccessToken(payload);
    console.log(accessToken, "at");
    const refreshToken = generateRefreshToken(payload);
    console.log(refreshToken, "rt");
    refreshTokens[user.username] = refreshToken;

    console.log({ accessToken, refreshToken }, "zzzzzz");
    return res.json({ message: 'Logged in successfully', accessToken, refreshToken });
  }

  return res.status(401).json({ message: 'Invalid Credentials' });
});


app.post('/api/protected', csrfProtection, (req, res) => {
  res.json({ message: 'Secure route accessed' });
});


app.post('/api/refresh-tokens', (req, res) => {
  const { refreshToken } = req.body;
  console.log(refreshToken, "inside refresh api call");


  if (!refreshToken) {
    return res.status(403).json({ message: 'No refresh token provided' });
  }

  try {
    const decoded = jwt.verify(refreshToken, REFRESH_SECRET);
    console.log(decoded, "Refresh Token");
    const storedToken = refreshTokens[decoded.username];
    console.log(storedToken, 'Stored Token');

    if (refreshToken !== storedToken) {
      return res.status(403).json({ message: 'Refresh token mismatch. Login again.' });
    }

    const payload = { username: decoded.username };
    console.log(payload);
    const newAccessToken = generateAccessToken(payload);
    const newRefreshToken = generateRefreshToken(payload);

    refreshTokens[decoded.username] = newRefreshToken;
    return res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });


  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired refresh token' });
  }
});


app.use('/api', userRoute);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));


app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
      console.log(`Swagger UI working at http://localhost:${PORT}/api-docs`);
});




