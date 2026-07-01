const { Server } = require('socket.io');
const http = require('http');

const server = http.createServer();
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const activeDocs = {}; // Map of documentId -> Set of userIds

io.on('connection', (socket) => {
  console.log('User connected to Socket.IO:', socket.id);

  socket.on('join-document', ({ documentId, userId, userName }) => {
    socket.join(documentId);
    
    if (!activeDocs[documentId]) {
      activeDocs[documentId] = new Set();
    }
    activeDocs[documentId].add(userId);

    // Broadcast updated active users list to the room
    io.to(documentId).emit('active-users', Array.from(activeDocs[documentId]));
    
    // Notify others that a user joined
    socket.to(documentId).emit('user-joined', { userId, userName });
    
    console.log(`User ${userName} (${userId}) joined document ${documentId}`);
  });

  socket.on('update-content', ({ documentId, content, userId }) => {
    // Broadcast the updated content to all other users in the room
    socket.to(documentId).emit('receive-update', { content, userId });
  });

  socket.on('send-chat-message', ({ documentId, text, senderId, senderName }) => {
    const message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      text,
      senderId,
      senderName,
      timestamp: new Date().toISOString(),
    };
    io.to(documentId).emit('receive-chat-message', message);
    console.log(`Chat message in ${documentId} from ${senderName}: ${text}`);
  });

  socket.on('leave-document', ({ documentId, userId }) => {
    socket.leave(documentId);
    
    if (activeDocs[documentId]) {
      activeDocs[documentId].delete(userId);
      if (activeDocs[documentId].size === 0) {
        delete activeDocs[documentId];
      } else {
        io.to(documentId).emit('active-users', Array.from(activeDocs[documentId]));
      }
    }
    
    console.log(`User (${userId}) left document ${documentId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Socket.IO collaborative server running on port ${PORT}`);
});
