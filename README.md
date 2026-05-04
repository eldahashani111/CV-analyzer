# CVGuard - CV Analysis & Scam Detection with Middleman Service

A comprehensive web application that provides AI-powered CV analysis, scam detection, and a secure middleman service for online transactions.

## Features

### 📄 CV Analysis
- Upload PDF, DOC, and DOCX files
- AI-powered analysis of grammar, skills, experience, and education
- Detailed feedback and improvement suggestions
- Real-time processing with progress tracking

### 🔍 Scam Detection
- Analyze text, URLs, and emails for potential scams
- Risk assessment with detailed explanations
- Suspicious keyword detection
- Safety recommendations

### 🤝 Middleman Service
- Secure transaction management for online purchases
- Transaction creation with verification codes
- Real-time tracking and status updates
- Buyer and seller protection

## Tech Stack

### Frontend
- HTML5, CSS3, JavaScript (ES6+)
- Responsive design with mobile support
- Modern UI with animations and transitions

### Backend
- Node.js with Express.js
- MongoDB with Mongoose
- JWT authentication
- File upload with Multer
- Rate limiting and security middleware

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "CV analyzer & Scam Checker"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   - Copy `.env` file and update the configuration:
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # Database
   MONGODB_URI=mongodb://localhost:27017/cvguard

   # JWT Secret
   JWT_SECRET=your_super_secret_jwt_key_here_change_in_production

   # Email Configuration (optional)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   ```

4. **Start MongoDB**
   ```bash
   # Make sure MongoDB is running
   mongod
   ```

5. **Start the application**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

6. **Open the application**
   - Frontend: `http://localhost:3000` (or open `index.html` directly)
   - Backend API: `http://localhost:5000`

## API Endpoints

### CV Analysis
- `POST /api/cv/analyze` - Upload and analyze CV
- `GET /api/cv/analysis/:id` - Get analysis results
- `GET /api/cv/analyses` - Get user's analysis history
- `DELETE /api/cv/analysis/:id` - Delete analysis

### Scam Detection
- `POST /api/scam/check` - Check for scams
- `GET /api/scam/check/:id` - Get scam check results
- `GET /api/scam/checks` - Get user's scam check history
- `DELETE /api/scam/check/:id` - Delete scam check

### Middleman Service
- `POST /api/middleman/create` - Create transaction
- `POST /api/middleman/verify` - Verify transaction
- `GET /api/middleman/track/:transactionId` - Track transaction
- `GET /api/middleman/transactions` - Get user's transactions
- `PUT /api/middleman/transaction/:transactionId/status` - Update transaction status

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

## File Structure

```
CV analyzer & Scam Checker/
├── index.html              # Main frontend file
├── style.css              # Stylesheets
├── script.js              # Frontend JavaScript
├── server.js              # Backend server
├── package.json           # Dependencies and scripts
├── .env                   # Environment variables
├── models/                # Database models
│   ├── User.js
│   ├── CVAnalysis.js
│   ├── ScamCheck.js
│   └── MiddlemanTransaction.js
├── routes/                # API routes
│   ├── auth.js
│   ├── cv.js
│   ├── scam.js
│   └── middleman.js
├── uploads/               # File upload directory
└── README.md              # This file
```

## Security Features

- Rate limiting to prevent abuse
- Input validation and sanitization
- File type and size restrictions
- JWT-based authentication
- CORS configuration
- Security headers with Helmet.js

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please open an issue on the repository or contact the development team.

---

**Note**: This application is for demonstration purposes. In production, ensure proper security measures, regular updates, and compliance with data protection regulations.
