# Advertising Campaign Management Platform

A comprehensive full-stack application for managing advertising campaigns with AI-powered creative brief generation, real-time analytics, and client management capabilities.

## 🚀 Features

### Core Functionality
- **Campaign Management**: Create, monitor, and optimize advertising campaigns
- **Client Management**: Manage multiple clients and their campaigns
- **AI-Powered Creative Briefs**: Generate creative briefs using AI technology
- **Real-time Analytics**: Track campaign performance with detailed metrics
- **User Authentication**: Secure login and registration system
- **Dark/Light Mode**: Toggle between themes for better user experience

### Technical Stack
- **Frontend**: React 19, Vite, TailwindCSS, Lucide Icons
- **Backend**: Node.js, Express, Socket.io
- **Database**: SQL with comprehensive schema
- **AI Integration**: Custom AI microservice for content generation
- **Authentication**: JWT-based authentication system

## 📸 Application Screenshots

### Login Screen
![Login Screen](assets/login_screenshot.png)
Secure login interface with demo credentials for easy access to the platform.

### Campaign Dashboard
![Campaign Dashboard](assets/campaign_dashboard.png)
Comprehensive dashboard showing campaign performance metrics including impressions, clicks, CTR, conversions, spend, and ROAS.

### AI Creative Brief Builder
![AI Creative Brief Builder](assets/creative_brief_builder.png)
Step-by-step AI-powered creative brief builder with client information collection and progress tracking.

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Git

### Clone and Setup
```bash
git clone https://github.com/Qalandar-Bux1/Fullstack-project.git
cd Fullstack-project
npm install
```

### Environment Configuration
1. Copy the environment example files:
```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp ai-content-microservice/.env.example ai-content-microservice/.env
```

2. Configure the environment variables with your database credentials and API keys.

### Running the Application

#### Development Mode
```bash
# Start the frontend
npm run dev

# Start the backend (in a separate terminal)
cd backend && npm run dev

# Start the AI microservice (in a separate terminal)
cd ai-content-microservice && npm run dev
```

#### Mock Backend for Development
```bash
npm run dev:mock-backend
```

### Production Build
```bash
npm run build
npm run preview
```

## 📊 Project Structure

```
Fullstack-project/
├── src/                          # React frontend source
│   ├── components/               # React components
│   ├── context/                  # React context providers
│   ├── hooks/                    # Custom React hooks
│   ├── utils/                    # Utility functions
│   └── data/                     # Mock data
├── backend/                      # Node.js backend
│   ├── src/
│   │   ├── routes/               # API routes
│   │   ├── middleware/           # Express middleware
│   │   └── config/               # Backend configuration
│   └── schema.sql                # Database schema
├── ai-content-microservice/      # AI microservice
│   ├── src/
│   │   ├── llmClient.js          # LLM integration
│   │   ├── prompts.js            # AI prompts
│   │   └── server.js             # Microservice server
│   └── docker-compose.yml        # Docker configuration
└── assets/                       # Static assets and images
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Campaigns
- `GET /api/campaigns` - Get all campaigns
- `POST /api/campaigns` - Create new campaign
- `PUT /api/campaigns/:id` - Update campaign
- `DELETE /api/campaigns/:id` - Delete campaign

### AI Creative Brief
- `POST /api/ai/creative-brief` - Generate AI creative brief

## 🎯 Key Features Explained

### Campaign Performance Metrics
- **Impressions**: Total number of times ads were displayed
- **Clicks**: Total number of clicks on ads
- **CTR (Click-Through Rate)**: Percentage of clicks per impression
- **Conversions**: Number of desired actions completed
- **Spend**: Total amount spent on campaigns
- **ROAS (Return on Ad Spend)**: Revenue generated per dollar spent

### AI Creative Brief Generation
The platform includes an AI-powered creative brief builder that:
- Collects client information and requirements
- Generates comprehensive creative briefs using AI
- Provides step-by-step guidance through the process
- Allows customization and refinement of generated content

## 🔐 Authentication

The application uses JWT-based authentication with the following features:
- Secure password hashing
- Token-based authentication
- Protected routes
- User session management

**Demo Credentials:**
- Email: admin@agency.com
- Password: password

## 🌐 Live Demo

The application is deployed and available at: [Your Deployment URL]

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License.

## 📞 Contact

For any inquiries or support, please contact:
- Email: qalandar@example.com
- GitHub: Qalandar-Bux1

## 🙏 Acknowledgments

- React team for the amazing framework
- TailwindCSS for the utility-first CSS framework
- All open-source contributors who made this project possible
