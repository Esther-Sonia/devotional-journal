# 📖 Sacred Devotional Space

A beautiful, intuitive web application designed to nurture your spiritual journey through daily devotionals, scripture reading, and personal reflections.

## 📸 Screenshots

### Homepage
![Homepage Screenshot](./client/public/Homepage.png)
*Beautiful landing page with warm design and clear call-to-action*

### View Entry
![View Entry Screenshot](./client//public/viewentry.png)
*View and manage your devotional entries*

### New Entry
![New Entry Screenshot](./client//public/Newentry.png)
*Create new devotional entries and reflections*

---

**Note:** To add screenshots, create a `screenshots` folder in your project root and add your images there.

## ✨ Features

- Beautiful landing page with elegant design
- User registration and login
- Secure token-based authentication
- User profile management
- Create devotional entries
- View and manage entries
- Personal reflection space
- Scripture connections
- Prayer journal integration
- Responsive design for all devices
- Demo mode for testing

## 🛠️ Tech Stack

### Frontend
- **React** - UI library
- **React Router** - Navigation and routing
- **Tailwind CSS** - Styling and design
- **Lucide React** - Beautiful icon library

### Backend
- **FastAPI** - Python web framework
- **JWT** - Token-based authentication
- **SQLAlchemy** - Database ORM
- **Supabase** - PostgreSQL database hosting and backend services

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- Python (v3.8 or higher)
- npm or yarn
- Supabase account (free tier available at [supabase.com](https://supabase.com))

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd devotional-app
   ```

2. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd server
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   Create a `.env` file in the `server` directory:
   ```
   DATABASE_URL=your-supabase-postgres-connection-string
   SECRET_KEY=your-secret-key-here
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   ```
   
   To get your Supabase connection string:
   - Go to your Supabase project dashboard
   - Navigate to Settings > Database
   - Copy the connection string under "Connection string"
   - Replace `[YOUR-PASSWORD]` with your database password

5. **Start the backend server**
   ```bash
   cd server
   uvicorn app.main:app --reload
   ```

6. **Start the frontend development server**
   ```bash
   cd client
   npm start
   ```

7. **Open your browser**
   Navigate to `http://localhost:3000`

## 📁 Project Structure

```
devotional-app/
├── client/                      # Frontend React application
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.jsx
│   │   ├── pages/
│   │   │   ├── Homepage.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── NewEntry.jsx
│   │   │   ├── AddEntry.jsx
│   │   │   └── ViewEntry.jsx
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
├── server/                      # Backend FastAPI application
│   ├── __init__.py
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py             # Application entry point
│   │   ├── config.py           # Configuration settings
│   │   ├── database.py         # Database connection & setup
│   │   ├── models.py           # SQLAlchemy models
│   │   ├── schema.py           # Pydantic schemas
│   │   ├── auth.py             # Authentication logic
│   │   └── routes.py           # API route definitions
│   └── requirements.txt
│
└── README.md
```

## 🎨 Design Philosophy

This application follows a warm, inviting design language inspired by spiritual contemplation:

- **Color Palette**: Warm amber, orange, and rose tones
- **Typography**: Light, readable fonts with proper hierarchy
- **Animations**: Smooth, gentle transitions
- **Spacing**: Generous whitespace for clarity
- **Accessibility**: High contrast and semantic HTML

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Protected routes requiring authentication
- Secure logout with token cleanup
- HTTP-only cookie support (optional)

## 📱 Responsive Design

The application is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile phones



## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Inspired by the need for beautiful, peaceful digital spaces for spiritual growth
- Design influenced by modern minimalist aesthetics
- Built with love and dedication to serving the faith community

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

