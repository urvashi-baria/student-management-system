// server.js
require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const http = require('http');
const { Server } = require('socket.io');

const { verifySocketToken } = require('./middleware/authMiddleware');
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const riskRoutes = require('./routes/riskRoutes');
const studentDataRoutes = require('./routes/studentDataRoutes');
const pageRoutes = require('./routes/pageRoutes');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const cookieMiddleware = cookieParser();

// Make io accessible inside controllers via req.app.get('io')
app.set('io', io);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieMiddleware);
app.use(express.static(path.join(__dirname, 'public')));

// Page routes (server-rendered EJS)
app.use('/', pageRoutes);

// API routes (RESTful JSON)
app.use('/api/auth', authRoutes);
app.use('/api/students', riskRoutes);
app.use('/api/students', studentDataRoutes);
app.use('/api/students', studentRoutes); 

io.use((socket, next) => {
    cookieMiddleware(socket.request, {}, error => {
        if (error) return next(error);
        return verifySocketToken(socket, next);
    });
});

io.on('connection', socket => {
    console.log('Authenticated client connected for real-time updates:', socket.id);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
