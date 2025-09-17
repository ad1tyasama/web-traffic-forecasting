# TrafficForecaster Pro - Web Traffic Forecasting Dashboard

A comprehensive web application for forecasting web traffic using hybrid machine learning models (ARIMA + LSTM) with time-series analysis.

## Features

- **Role-based Authentication**: Support for Analyst, Manager, and Admin roles
- **Interactive Dashboard**: Real-time traffic monitoring and forecasting
- **Model Management**: Create, train, and manage ARIMA, LSTM, and Hybrid models
- **Data Visualization**: Advanced charts with confidence intervals and comparisons
- **Reports & Analytics**: Automated report generation with export capabilities
- **Alert System**: Configurable alerts for traffic anomalies and model performance
- **Admin Panel**: System configuration and user management

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui, Recharts for data visualization
- **Backend**: FastAPI (Python) - separate repository
- **Authentication**: JWT-based with role-based access control

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- FastAPI backend running on port 8000

### Installation

1. Clone the repository
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Copy environment variables:
   \`\`\`bash
   cp .env.local.example .env.local
   \`\`\`

4. Configure your environment variables in `.env.local`:
   - Set `NEXT_PUBLIC_API_URL` to your FastAPI backend URL
   - Configure other settings as needed

5. Start the development server:
   \`\`\`bash
   npm run dev
   \`\`\`

6. Open [http://localhost:3000](http://localhost:3000) in your browser

### Demo Credentials

- **Admin**: admin@example.com / admin123
- **Manager**: manager@example.com / manager123  
- **Analyst**: analyst@example.com / analyst123

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | FastAPI backend URL | `http://localhost:8000` |
| `NEXT_PUBLIC_APP_NAME` | Application name | `TrafficForecaster Pro` |
| `NEXT_PUBLIC_ENABLE_DARK_MODE` | Enable dark mode toggle | `true` |
| `NEXT_PUBLIC_MAX_FILE_SIZE` | Max upload file size (bytes) | `10485760` |

## Project Structure

\`\`\`
├── app/                    # Next.js app router pages
├── components/            # Reusable React components
│   ├── auth/             # Authentication components
│   ├── charts/           # Data visualization components
│   ├── layout/           # Layout components
│   ├── models/           # Model management components
│   └── reports/          # Reports and analytics components
├── hooks/                # Custom React hooks
├── lib/                  # Utility functions and API client
└── public/               # Static assets
\`\`\`

## API Integration

This frontend integrates with a FastAPI backend that provides:

- User authentication and authorization
- Traffic data management
- ML model training and prediction
- Report generation
- Alert management

Ensure your FastAPI backend is running and accessible at the configured `NEXT_PUBLIC_API_URL`.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.
