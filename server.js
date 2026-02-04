import express from 'express';
import dotenv from 'dotenv';
import connectDB from './database/db.js';
import userRoute from './routes/userRoute.js';
import watchlaterRoute from './routes/watchlaterRoute.js';
import { verifyUser } from './controllers/userControllers.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// middleware
app.use(express.json());

app.get('/', (req, res) => {
   res.json({ message: 'Hello World!' });
});

// Direct email verification route (for email links)
app.get('/verify/:token', verifyUser);

app.use('/api/user', userRoute);

app.use('/api/watchlater', watchlaterRoute);

app.listen(PORT, () => {
   connectDB();
   console.log(`Server running on port ${PORT}`);
});
