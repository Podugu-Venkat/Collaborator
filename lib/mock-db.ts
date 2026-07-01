// Mock in-memory database for demonstration
interface User {
  _id: string;
  name: string;
  email: string;
  password: string;
  createdAt: Date;
}

interface Document {
  _id: string;
  title: string;
  content: string;
  ownerId: string;
  activeUsers: string[];
  createdAt: Date;
  updatedAt: Date;
}

let users: Map<string, User> = new Map();
let documents: Map<string, Document> = new Map();
let usersByEmail: Map<string, User> = new Map();

export const mockDB = {
  users,
  documents,
  usersByEmail,
  
  createUser: (name: string, email: string, password: string) => {
    const id = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const user: User = {
      _id: id,
      name,
      email: email.toLowerCase(),
      password,
      createdAt: new Date(),
    };
    users.set(id, user);
    usersByEmail.set(email.toLowerCase(), user);
    return user;
  },
  
  findUserByEmail: (email: string) => {
    return usersByEmail.get(email.toLowerCase());
  },
  
  findUserById: (id: string) => {
    return users.get(id);
  },
  
  getUserDocuments: (userId: string) => {
    return Array.from(documents.values()).filter(doc => doc.ownerId === userId);
  },
  
  createDocument: (title: string, ownerId: string) => {
    const id = `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const doc: Document = {
      _id: id,
      title,
      content: '',
      ownerId,
      activeUsers: [ownerId],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    documents.set(id, doc);
    return doc;
  },
  
  getDocument: (id: string) => {
    return documents.get(id);
  },
  
  updateDocument: (id: string, updates: Partial<Document>) => {
    const doc = documents.get(id);
    if (doc) {
      const updated = { ...doc, ...updates, updatedAt: new Date() };
      documents.set(id, updated);
      return updated;
    }
    return null;
  },
  
  deleteDocument: (id: string) => {
    documents.delete(id);
  },
};
