# CircuitSmith AI - Deployment Guide

This guide covers deploying CircuitSmith AI to production using Raindrop and Vultr services.

---

## 📋 Pre-Deployment Checklist

- [ ] Raindrop account created and credits claimed
- [ ] Vultr account set up with GPU/container access
- [ ] Environment variables configured
- [ ] GitHub repository set up with proper access
- [ ] Domain name configured (optional but recommended)
- [ ] SSL certificates ready (for HTTPS)

---

## 🚀 Deployment Options

### Option 1: Raindrop MCP Server (Recommended)

**Benefits:**
- Integrated SmartComponents
- Built-in scaling
- Easy configuration
- Best for hackathon submission

**Steps:**

1. **Install Raindrop CLI**
   ```bash
   npm install -g @raindrop/cli
   raindrop login
   ```

2. **Configure Raindrop Project**
   ```bash
   raindrop init circuit-smith-ai
   cd circuit-smith-ai
   ```

3. **Update raindrop.config.js**
   ```javascript
   export default {
     name: 'circuit-smith-ai',
     runtime: 'nodejs18',
     smartComponents: {
       buckets: true,
       sql: true,
       inference: true,
       memory: true
     },
     env: {
       NODE_ENV: 'production',
       PORT: 8080
     }
   }
   ```

4. **Deploy Backend**
   ```bash
   cd backend
   raindrop deploy
   ```

5. **Deploy Frontend**
   ```bash
   cd ../frontend
   npm run build
   raindrop deploy:static dist/
   ```

6. **Get Deployment URLs**
   ```bash
   raindrop info
   ```

### Option 2: Separate Hosting (Backend + Frontend)

**Backend on Vultr Container:**

1. **Create Dockerfile** (in /backend)
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci --production
   COPY . .
   EXPOSE 8080
   CMD ["node", "server.js"]
   ```

2. **Build and Push**
   ```bash
   docker build -t circuit-smith-backend .
   docker tag circuit-smith-backend:latest registry.vultr.com/circuit-smith/backend:latest
   docker push registry.vultr.com/circuit-smith/backend:latest
   ```

3. **Deploy to Vultr**
   ```bash
   vultr-cli container deploy \
     --image registry.vultr.com/circuit-smith/backend:latest \
     --port 8080 \
     --env NODE_ENV=production
   ```

**Frontend on Netlify/Vercel:**

1. **Build Frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy to Netlify**
   ```bash
   netlify deploy --prod --dir=dist
   ```

   Or **Deploy to Vercel:**
   ```bash
   vercel --prod
   ```

3. **Configure Environment**
   - Set `VITE_API_URL` to your Vultr backend URL

---

## 🔧 Environment Variables

### Backend (.env)

```bash
# Server
NODE_ENV=production
PORT=8080

# Raindrop SmartComponents
RAINDROP_API_KEY=your_raindrop_api_key
RAINDROP_BUCKET_NAME=circuit-smith-uploads
RAINDROP_SQL_CONNECTION=your_connection_string

# Vultr
VULTR_API_KEY=your_vultr_api_key
VULTR_GPU_ENDPOINT=https://your-gpu-instance.vultr.com

# Optional
WORKOS_API_KEY=your_workos_key  # For authentication
WORKOS_CLIENT_ID=your_client_id
```

### Frontend (.env)

```bash
VITE_API_URL=https://api.circuitsmith.ai
VITE_APP_NAME=CircuitSmith AI
```

---

## 🗄️ Database Setup (SmartSQL)

**Run migrations:**

```sql
-- Create tables
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  title VARCHAR(255),
  bucket_key VARCHAR(500),
  schematic_json TEXT,
  netlist TEXT,
  bom_csv TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS components (
  component_id VARCHAR(50) PRIMARY KEY,
  footprint VARCHAR(100),
  value VARCHAR(50),
  default_part_id VARCHAR(100),
  vendor_link TEXT
);

CREATE TABLE IF NOT EXISTS simulations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES projects(id),
  sim_type VARCHAR(50),
  params_json TEXT,
  results_json TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_simulations_project_id ON simulations(project_id);
```

**Using Raindrop CLI:**
```bash
raindrop sql:migrate ./migrations/schema.sql
```

---

## 🔐 Security Configuration

### 1. CORS Setup

Update backend `server.js`:
```javascript
app.use(cors({
  origin: [
    'https://circuitsmith.ai',
    'https://www.circuitsmith.ai'
  ],
  credentials: true
}));
```

### 2. Rate Limiting

```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### 3. File Upload Limits

```javascript
const upload = multer({
  dest: '/tmp/uploads',
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB max
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images allowed'));
    }
  }
});
```

---

## 📊 Monitoring & Logging

### Set up logging with Winston

```javascript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}
```

### Health Checks

Already implemented in backend:
```
GET /health
```

Monitor this endpoint every 30 seconds.

---

## 🧪 Acceptance Testing

Run these tests before declaring deployment successful:

### Backend Tests

```bash
# Test health endpoint
curl https://api.circuitsmith.ai/health

# Test conversion endpoint
curl -X POST https://api.circuitsmith.ai/api/convert \
  -F "user_id=test-user" \
  -F "project_title=Test Circuit" \
  -F "prompt=Make a 555 timer"

# Test project retrieval
curl https://api.circuitsmith.ai/api/projects
```

### Frontend Tests

1. **Load Application**
   - Open https://circuitsmith.ai
   - Verify page loads without errors
   - Check console for errors

2. **Upload Flow**
   - Upload test image
   - Verify schematic generation
   - Check BOM display

3. **Simulation**
   - Click "Simulate Circuit"
   - Verify waveform renders
   - Check summary display

4. **Export**
   - Export netlist
   - Export BOM
   - Verify downloads work

5. **Project Management**
   - Create new project
   - Save project
   - Reload project from list

---

## 🔄 CI/CD Pipeline (Optional)

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy CircuitSmith AI

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: cd backend && npm ci
      - name: Deploy to Raindrop
        env:
          RAINDROP_TOKEN: ${{ secrets.RAINDROP_TOKEN }}
        run: |
          npm install -g @raindrop/cli
          raindrop deploy

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Build
        run: cd frontend && npm ci && npm run build
      - name: Deploy to Netlify
        env:
          NETLIFY_TOKEN: ${{ secrets.NETLIFY_TOKEN }}
        run: netlify deploy --prod --dir=frontend/dist
```

---

## 📈 Scaling Considerations

### Current MVP
- Handles ~100 concurrent users
- Single instance backend
- In-memory storage

### Production Scaling

1. **Backend:**
   - Use Raindrop auto-scaling (handles automatically)
   - Or: Deploy multiple Vultr containers with load balancer

2. **Database:**
   - Migrate from in-memory to SmartSQL
   - Add connection pooling
   - Enable read replicas if needed

3. **File Storage:**
   - Use SmartBuckets with CDN
   - Implement cache headers

4. **Inference:**
   - Queue system for heavy ML tasks
   - Separate GPU workers

---

## 🎯 Deployment Timeline

### Day of Hackathon Submission

**4 hours before deadline:**
- [ ] Final code review
- [ ] Run all tests locally
- [ ] Update environment variables
- [ ] Build production bundles

**3 hours before:**
- [ ] Deploy backend to Raindrop/Vultr
- [ ] Deploy frontend to hosting
- [ ] Verify all endpoints working

**2 hours before:**
- [ ] Run acceptance tests
- [ ] Fix any critical bugs
- [ ] Test on mobile devices

**1 hour before:**
- [ ] Record demo video
- [ ] Update README with live URLs
- [ ] Prepare submission materials
- [ ] Screenshot for presentation

**30 minutes before:**
- [ ] Submit to hackathon platform
- [ ] Share demo link with judges
- [ ] Post on social media

---

## 🐛 Troubleshooting

### Common Issues

**1. CORS Errors**
- Check allowed origins in backend
- Verify API URL in frontend .env

**2. File Upload Fails**
- Check multer configuration
- Verify file size limits
- Ensure /tmp/uploads exists

**3. Simulation Not Working**
- Check waveform data format
- Verify canvas rendering
- Check browser console

**4. SmartComponents Connection**
- Verify API keys
- Check Raindrop account status
- Review rate limits

---

## 📞 Support Resources

- **Raindrop Docs:** https://docs.raindrop.ai
- **Vultr Docs:** https://docs.vultr.com
- **Project README:** See main README.md
- **Demo Script:** See docs/demo-script.md

---

**Good luck with your deployment!** 🚀

*Last Updated: November 27, 2025*
