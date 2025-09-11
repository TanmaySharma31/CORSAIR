# 🌊 CORSAIR - Coastal Ocean Risk & Safety AI Response

A comprehensive Next.js application for coastal hazard monitoring, social media analysis, and emergency management. CORSAIR combines real-time social media monitoring with AI-powered hazard detection to provide early warnings and situational awareness for coastal communities.

## 🚀 Features

### 🔐 Authentication System
- **Multi-role authentication**: Citizen, Official, and Analyst roles
- **Firebase Authentication**: Email/password and social login
- **Role-based dashboards**: Customized interfaces for each user type
- **Real-time user management**: Live user data synchronization

### 📱 Social Media Integration
- **Reddit Hazard Feed**: Real-time monitoring of ocean hazard discussions
- **AI-powered sentiment analysis**: Automatic classification of post urgency and sentiment
- **Smart filtering**: Filter by hazard type, urgency, sentiment, and keywords
- **Live data updates**: Auto-refresh every 2 minutes with visual indicators
- **Engagement metrics**: Track upvotes, comments, and discussion scores

### 🎯 Hazard Detection & Monitoring
- **NLP-powered analysis**: Advanced natural language processing for hazard identification
- **Multi-hazard support**: Tsunami, flooding, storms, erosion, pollution, currents, and climate
- **Geographic clustering**: Location-based hazard mapping and analysis
- **Critical scoring system**: Real-time risk assessment and priority scoring

### 📊 Analytics Dashboard
- **Real-time metrics**: Live statistics on hazard mentions and trends
- **Sentiment visualization**: Interactive charts and graphs
- **Location hotspots**: Geographic distribution of hazard reports
- **Performance monitoring**: System health and data quality metrics

### 🚨 Emergency Management
- **Incident reporting**: Citizen-driven hazard reporting system
- **Official response tools**: Management interface for emergency personnel
- **Notification system**: Real-time alerts and emergency notifications
- **Community engagement**: Public feedback and communication tools

## 🛠 Tech Stack

### Frontend
- **Next.js 15**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Radix UI**: Accessible component library
- **Framer Motion**: Animation library
- **Recharts**: Data visualization
- **React Leaflet**: Interactive maps

### Backend & Services
- **Firebase**: Authentication, Firestore database, hosting
- **Python Services**: AI/ML processing and web scraping
- **Genkit AI**: AI integration and processing
- **Google Cloud Translation**: Multi-language support

### AI & Analytics
- **Natural Language Processing**: Sentiment analysis and classification
- **Machine Learning**: Hazard detection and risk assessment
- **Real-time Processing**: Live social media monitoring
- **Data Visualization**: Interactive charts and dashboards

## 📁 Project Structure

```
corsair/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── dashboard/          # Main dashboard page
│   │   ├── actions/            # Server actions
│   │   └── globals.css         # Global styles
│   ├── components/             # React components
│   │   ├── ui/                 # Reusable UI components
│   │   ├── auth/               # Authentication components
│   │   ├── reddit-hazard-feed.tsx
│   │   ├── social-media-management.tsx
│   │   └── official-dashboard.tsx
│   ├── hooks/                  # Custom React hooks
│   ├── lib/                    # Utilities and configurations
│   └── ai/                     # AI/Genkit integration
├── python-services/            # Python backend services
│   ├── social_media_monitor.py # Social media monitoring
│   ├── nlp_hazard_detector.py  # AI hazard detection
│   └── free_social_monitor.py  # Alternative monitoring
├── docs/                       # Documentation
│   ├── social-media-integration.md
│   └── blueprint.md
└── public/                     # Static assets
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- Python 3.8+ with pip
- Firebase project setup
- Google Cloud API credentials (optional)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/rranjanyyadav/corsair.git
   cd corsair
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Python services**
   ```bash
   cd python-services
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   cd ..
   ```

4. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` with your Firebase configuration:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   # ... other Firebase config
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Start AI services (optional)**
   ```bash
   npm run genkit:dev
   ```

The application will be available at `http://localhost:9002`.

### Firebase Setup

1. Create a new Firebase project
2. Enable Authentication with Email/Password
3. Set up Firestore database
4. Configure security rules for multi-role access
5. Add your Firebase config to environment variables

## 📊 Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript checks
- `npm run genkit:dev` - Start AI development server
- `npm run genkit:watch` - Start AI server with hot reload

## 🔧 Configuration

### User Roles
The system supports three user roles:

1. **Citizen**: Report incidents, view hazard feeds, receive alerts
2. **Official**: Manage reports, approve/reject incidents, send notifications
3. **Analyst**: Access advanced analytics, monitor trends, generate reports

### Social Media Monitoring
The system monitors these hazard keywords:
- Tsunami, flooding, storm surge
- Coastal erosion, hurricane, high tide
- Beach erosion, sea level rise
- Coastal flooding, pollution

### Data Processing
- **Sentiment Analysis**: Classifies posts as positive, negative, or neutral
- **Urgency Classification**: Rates posts as high, medium, or low urgency
- **Geographic Processing**: Extracts and validates location data
- **Engagement Scoring**: Calculates relevance based on social metrics

## 🌐 API Endpoints

- `/api/reddit-hazards` - Fetch Reddit hazard data
- `/api/social-media/analytics` - Get analytics data
- `/api/auth/roles` - User role management
- `/api/reports` - Incident reporting system
- `/api/notifications` - Notification management

## 🔐 Security

- **Firebase Security Rules**: Role-based data access
- **Input Validation**: Zod schema validation
- **Authentication**: Secure user sessions
- **Environment Variables**: Sensitive data protection
- **HTTPS Enforcement**: Secure data transmission

## 🚀 Deployment

### Production Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Deploy to Firebase Hosting**
   ```bash
   firebase deploy
   ```

3. **Set up production environment variables**
   ```bash
   firebase functions:config:set environment.production=true
   ```

4. **Configure monitoring and alerts**

### Environment Setup
- Production Firebase project
- Cloud service deployment
- Monitoring and logging
- Backup and disaster recovery

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For technical support or questions:
- Check the [documentation](docs/)
- Review [troubleshooting guide](docs/troubleshooting.md)
- Open a GitHub issue
- Contact the development team

## 🙏 Acknowledgments

- Built with ❤️ for coastal safety and emergency management
- Special thanks to the open-source community
- Powered by Firebase, Next.js, and modern web technologies

---

**CORSAIR** - Protecting coastal communities through intelligent monitoring and rapid response systems.
