# 📚 Akıllı Staj Yönetim Sistemi - Detaylı Proje Dokümantasyonu

## 📋 İçindekiler

1. [Genel Bakış](#genel-bakış)
2. [Mimari Yapı](#mimari-yapı)
3. [Frontend Detayları](#frontend-detayları)
4. [Backend Detayları](#backend-detayları)
5. [Veritabanı Yapısı](#veritabanı-yapısı)
6. [Bağlantılar ve İletişim](#bağlantılar-ve-iletişim)
7. [Güvenlik](#güvenlik)
8. [Veri Akışı](#veri-akışı)

---

## 🎯 Genel Bakış

**Akıllı Staj Yönetim Sistemi**, öğrenciler, danışmanlar, firmalar ve yöneticiler için staj süreçlerini yönetmek üzere geliştirilmiş modern bir web uygulamasıdır.

### Teknoloji Stack

- **Frontend**: React 18 + Vite
- **Backend**: Node.js + Express.js
- **Veritabanı**: MySQL 8.0
- **ORM**: Sequelize 6
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt

---

## 🏗️ Mimari Yapı

### Genel Mimari

```
┌─────────────────┐
│   Frontend      │  React + Vite (Port: 5174)
│   (Client)      │
└────────┬────────┘
         │ HTTP/REST API
         │ (CORS enabled)
         ▼
┌─────────────────┐
│   Backend       │  Express.js (Port: 5000)
│   (Server)      │
└────────┬────────┘
         │ Sequelize ORM
         │ MySQL Connection
         ▼
┌─────────────────┐
│   Database      │  MySQL (Port: 3306)
│   MySQL 8.0     │
└─────────────────┘
```

### Proje Klasör Yapısı

```
staj_frontend/
├── frontend/ (root)
│   ├── src/
│   │   ├── pages/          # Sayfa bileşenleri
│   │   ├── components/     # Yeniden kullanılabilir bileşenler
│   │   ├── utils/          # Yardımcı fonksiyonlar
│   │   ├── App.jsx         # Ana routing yapısı
│   │   └── main.jsx        # React entry point
│   ├── index.html
│   ├── vite.config.js      # Vite konfigürasyonu
│   └── package.json
│
└── backend/
    ├── src/
    │   ├── controllers/    # Request handlers
    │   ├── services/       # Business logic
    │   ├── models/         # Sequelize models
    │   ├── routes/         # API route tanımları
    │   ├── middleware/     # Custom middleware
    │   ├── utils/          # Utility functions
    │   └── database/       # DB config & seeds
    ├── uploads/            # Yüklenen dosyalar
    ├── server.js           # Express server entry point
    └── package.json
```

---

## 🎨 Frontend Detayları

### 1. Teknoloji ve Bağımlılıklar

**package.json** içeriği:
```json
{
  "dependencies": {
    "react": "^18.2.0",           // UI kütüphanesi
    "react-dom": "^18.2.0",      // React DOM renderer
    "react-router-dom": "^6.20.0", // Routing
    "react-icons": "^4.12.0",     // İkonlar
    "recharts": "^3.5.1"          // Grafik kütüphanesi
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.1",
    "vite": "^5.0.8"              // Build tool
  }
}
```

### 2. Vite Konfigürasyonu

**vite.config.js**:
```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,                    // Frontend port
    host: true,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',  // Backend proxy
        changeOrigin: true
      }
    }
  }
})
```

**Önemli Noktalar:**
- Frontend `http://localhost:5174` portunda çalışır
- `/api` ile başlayan tüm istekler otomatik olarak `http://localhost:5000`'e yönlendirilir
- Bu sayede CORS sorunları önlenir (development modunda)

### 3. Ana Giriş Noktası

**src/main.jsx**:
```javascript
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
)
```

**Akış:**
1. `index.html` → `main.jsx` yüklenir
2. `main.jsx` → `App.jsx` render edilir
3. `App.jsx` → Routing yapısını kurar

### 4. Routing Yapısı (App.jsx)

**Ana Routing Mantığı:**

```javascript
// Authentication State Management
const [isAuthenticated, setIsAuthenticated] = useState(false)
const [userRole, setUserRole] = useState(null)

// Sayfa yüklendiğinde localStorage'dan kontrol
useEffect(() => {
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')
  if (token && role) {
    setIsAuthenticated(true)
    setUserRole(role)
  }
}, [])
```

**Route Yapısı:**

1. **Public Routes** (Kimlik doğrulama gerektirmez):
   - `/login` - Giriş sayfası
   - `/register` - Kayıt sayfası

2. **Student Routes** (`/dashboard`, `/profile`, vb.):
   - Sadece `role === 'student'` olanlar erişebilir
   - Layout: `Layout.jsx` (Sidebar + Header)

3. **Admin Routes** (`/admin/*`):
   - Sadece `role === 'admin'` olanlar erişebilir
   - Layout: `AdminLayout.jsx`

4. **Advisor Routes** (`/advisor/*`):
   - Sadece `role === 'advisor'` olanlar erişebilir
   - Layout: `AdvisorLayout.jsx`

5. **Company Routes** (`/company/*`):
   - Sadece `role === 'company'` olanlar erişebilir
   - Layout: `CompanyLayout.jsx`

### 5. API İletişimi

**src/utils/api.js** - API Client Sınıfı:

```javascript
class ApiClient {
  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  }

  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    };
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...options.headers
      }
    };
    // Fetch isteği yapılır
  }
}
```

**Önemli Özellikler:**
- Her istekte otomatik olarak `Authorization: Bearer <token>` header'ı eklenir
- Token localStorage'dan alınır
- 401 (Unauthorized) hatası durumunda otomatik logout ve login'e yönlendirme

### 6. Authentication Akışı

**Login İşlemi (src/pages/Login.jsx):**

```javascript
const handleSubmit = async (e) => {
  e.preventDefault()
  setLoading(true)
  
  try {
    // 1. API'ye login isteği gönder
    const response = await api.login(email, password)
    
    // 2. Response'dan token ve user bilgilerini al
    // response = { user: {...}, accessToken: "...", refreshToken: "..." }
    
    // 3. localStorage'a kaydet
    localStorage.setItem('token', response.accessToken)
    localStorage.setItem('user', JSON.stringify(response.user))
    localStorage.setItem('role', response.user.role)
    
    // 4. App state'ini güncelle
    onLogin(response.user.role)
    
    // 5. Role'e göre yönlendir
    navigate(targetRoute)
  } catch (err) {
    setError(err.message)
  }
}
```

**Logout İşlemi:**
```javascript
const handleLogout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  localStorage.removeItem('role')
  setIsAuthenticated(false)
  setUserRole(null)
  // API'ye logout isteği gönderilir (opsiyonel)
}
```

### 7. Component Yapısı

**Layout Bileşenleri:**
- `Layout.jsx` - Student layout (Sidebar + Header + Content)
- `AdminLayout.jsx` - Admin layout
- `AdvisorLayout.jsx` - Advisor layout
- `CompanyLayout.jsx` - Company layout

**Ortak Bileşenler:**
- `Header.jsx` - Üst menü (notifications, profile, logout)
- `Sidebar.jsx` - Yan menü (navigation links)
- `Modal.jsx` - Modal dialog
- `Spinner.jsx` - Loading indicator
- `FileCard.jsx` - Dosya kartı
- `FileViewer.jsx` - PDF görüntüleyici

---

## ⚙️ Backend Detayları

### 1. Teknoloji ve Bağımlılıklar

**backend/package.json**:
```json
{
  "dependencies": {
    "express": "^4.18.2",        // Web framework
    "mysql2": "^3.6.5",          // MySQL driver
    "sequelize": "^6.35.2",      // ORM
    "jsonwebtoken": "^9.0.2",    // JWT
    "bcrypt": "^5.1.1",          // Password hashing
    "cors": "^2.8.5",            // CORS middleware
    "dotenv": "^16.3.1",         // Environment variables
    "multer": "^1.4.5-lts.1",    // File upload
    "helmet": "^7.1.0",          // Security headers
    "express-rate-limit": "^7.1.5" // Rate limiting
  }
}
```

### 2. Server Yapısı (server.js)

**Başlatma Sırası:**

```javascript
// 1. Express app oluştur
const app = express()

// 2. Middleware'leri sırayla ekle
app.use(cors(corsOptions))        // CORS (EN ÖNCE!)
app.use(helmet())                 // Security headers
app.use(rateLimit())              // Rate limiting
app.use(express.json())           // JSON parser
app.use(express.urlencoded())     // URL encoded parser
app.use('/uploads', express.static('uploads')) // Static files

// 3. Routes'ları ekle
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/applications', applicationRoutes)
// ... diğer routes

// 4. Error handler (EN SON!)
app.use(errorHandler)

// 5. Database bağlantısı ve server başlatma
startServer()
```

**CORS Konfigürasyonu:**
```javascript
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000'
]

const corsOptions = {
  origin: function (origin, callback) {
    if (allowedOrigins.indexOf(origin) !== -1 || !origin) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,  // Cookies gönderebilir
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}
```

### 3. Veritabanı Bağlantısı

**backend/src/database/config.js**:
```javascript
const sequelize = new Sequelize(
  process.env.DB_NAME || 'staj_yonetim',    // Database adı
  process.env.DB_USER || 'root',             // Kullanıcı adı
  process.env.DB_PASSWORD || '',             // Şifre
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    pool: {
      max: 5,        // Maksimum bağlantı sayısı
      min: 0,        // Minimum bağlantı sayısı
      acquire: 30000, // Bağlantı alma timeout (ms)
      idle: 10000     // Boşta kalma timeout (ms)
    }
  }
)
```

**Bağlantı Akışı (server.js):**
```javascript
const startServer = async () => {
  // 1. Database bağlantısını test et
  await sequelize.authenticate()
  
  // 2. Eğer database yoksa oluştur
  if (error.code === 'ER_BAD_DB_ERROR') {
    // Database oluştur
  }
  
  // 3. Tabloları senkronize et (development)
  if (process.env.NODE_ENV !== 'production') {
    await repairDatabase()  // Tablespace sorunlarını düzelt
    await sequelize.sync({ alter: false })  // Tabloları oluştur
  }
  
  // 4. Server'ı başlat
  app.listen(PORT)
}
```

### 4. Model Yapısı (Sequelize)

**Örnek Model: backend/src/models/User.js**

```javascript
const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    validate: { isEmail: true }
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('admin', 'student', 'advisor', 'company'),
    allowNull: false,
    defaultValue: 'student'
  }
  // ... diğer alanlar
}, {
  tableName: 'users',  // Tablo adı
  timestamps: true     // createdAt, updatedAt otomatik
})
```

**Model İlişkileri (backend/src/models/index.js):**
```javascript
// User - Application ilişkileri
User.hasMany(Application, { foreignKey: 'studentId', as: 'studentApplications' })
User.hasMany(Application, { foreignKey: 'companyId', as: 'companyApplications' })
Application.belongsTo(User, { foreignKey: 'studentId', as: 'student' })
Application.belongsTo(User, { foreignKey: 'companyId', as: 'company' })

// User - Document ilişkileri
User.hasMany(Document, { foreignKey: 'userId', as: 'documents' })
Document.belongsTo(User, { foreignKey: 'userId', as: 'user' })
```

### 5. Route Yapısı

**Örnek Route: backend/src/routes/auth.routes.js**

```javascript
import express from 'express'
import * as authController from '../controllers/auth.controller.js'
import { authenticate } from '../middleware/auth.js'
import { validate, loginSchema } from '../utils/validation.js'

const router = express.Router()

// Public routes
router.post('/register', validate(registerSchema), authController.register)
router.post('/login', validate(loginSchema), authController.login)

// Protected routes (authentication required)
router.post('/logout', authenticate, authController.logout)
router.get('/me', authenticate, authController.getMe)

export default router
```

**Route İşleme Akışı:**
```
Request → Route → Middleware → Controller → Service → Model → Database
                                    ↓
                              Response ← ← ← ← ← ← ← ← ← ← ←
```

### 6. Controller Yapısı

**Örnek Controller: backend/src/controllers/auth.controller.js**

```javascript
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body
    
    // Service katmanına gönder
    const result = await authService.loginUser(email, password)
    
    // Başarılı response
    res.json({
      success: true,
      message: 'Login successful',
      data: result  // { user, accessToken, refreshToken }
    })
  } catch (error) {
    // Hata durumu
    if (error.message.includes('Invalid')) {
      return res.status(401).json({
        success: false,
        message: error.message
      })
    }
    next(error)  // Error handler'a gönder
  }
}
```

### 7. Service Katmanı (Business Logic)

**Örnek Service: backend/src/services/auth.service.js**

```javascript
export const loginUser = async (email, password) => {
  // 1. Kullanıcıyı bul
  const user = await User.findOne({ where: { email } })
  if (!user) {
    throw new Error('Invalid email or password')
  }
  
  // 2. Şifreyi kontrol et
  const isPasswordValid = await comparePassword(password, user.password)
  if (!isPasswordValid) {
    throw new Error('Invalid email or password')
  }
  
  // 3. Kullanıcı aktif mi?
  if (!user.isActive) {
    throw new Error('Account is deactivated')
  }
  
  // 4. Token'ları oluştur
  const tokens = generateTokens(user)
  
  // 5. Refresh token'ı veritabanına kaydet
  await user.update({ refreshToken: tokens.refreshToken })
  
  // 6. Son giriş zamanını güncelle
  await user.update({ lastLogin: new Date() })
  
  // 7. Hassas bilgileri temizle ve döndür
  const userResponse = user.toJSON()
  delete userResponse.password
  delete userResponse.refreshToken
  
  return {
    user: userResponse,
    ...tokens
  }
}
```

### 8. Middleware Yapısı

**Authentication Middleware: backend/src/middleware/auth.js**

```javascript
export const authenticate = async (req, res, next) => {
  try {
    // 1. Authorization header'ını kontrol et
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token required'
      })
    }
    
    // 2. Token'ı al
    const token = authHeader.substring(7)  // "Bearer " kısmını çıkar
    
    // 3. Token'ı doğrula
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    
    // 4. Kullanıcıyı veritabanından al
    const user = await User.findByPk(decoded.userId)
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive'
      })
    }
    
    // 5. Request'e kullanıcı bilgilerini ekle
    req.user = user
    req.userId = user.id
    req.userRole = user.role
    
    next()  // Bir sonraki middleware'e geç
  } catch (error) {
    // Token geçersiz veya süresi dolmuş
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    })
  }
}
```

**Role-based Authorization:**
```javascript
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      })
    }
    next()
  }
}

// Kullanım:
router.get('/admin-only', authenticate, authorize('admin'), controller.adminOnly)
```

### 9. JWT Token Yönetimi

**Token Oluşturma: backend/src/utils/jwt.js**

```javascript
export const generateTokens = (user) => {
  const payload = {
    userId: user.id,
    email: user.email,
    role: user.role
  }
  
  // Access Token (7 gün geçerli)
  const accessToken = jwt.sign(
    payload,
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  )
  
  // Refresh Token (30 gün geçerli)
  const refreshToken = jwt.sign(
    payload,
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
  )
  
  return { accessToken, refreshToken }
}
```

**Token Doğrulama:**
```javascript
export const verifyToken = (token, isRefresh = false) => {
  const secret = isRefresh 
    ? process.env.JWT_REFRESH_SECRET 
    : process.env.JWT_SECRET
  return jwt.verify(token, secret)
}
```

### 10. Password Hashing

**backend/src/utils/password.js**

```javascript
import bcrypt from 'bcrypt'

// Şifre hashleme
export const hashPassword = async (password) => {
  const saltRounds = 10
  return await bcrypt.hash(password, saltRounds)
}

// Şifre karşılaştırma
export const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword)
}
```

---

## 🗄️ Veritabanı Yapısı

### 1. Database Konfigürasyonu

**Database Adı:** `staj_yonetim`
**Character Set:** `utf8mb4`
**Collation:** `utf8mb4_unicode_ci`

### 2. Tablolar

#### **users** Tablosu
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'student', 'advisor', 'company') NOT NULL DEFAULT 'student',
  
  -- Student specific
  studentId VARCHAR(50) UNIQUE,
  department VARCHAR(100),
  phone VARCHAR(20),
  
  -- Company specific
  companyName VARCHAR(200),
  companyAddress TEXT,
  
  -- Advisor specific
  title VARCHAR(100),
  
  -- Common fields
  isActive TINYINT(1) DEFAULT true,
  isApproved TINYINT(1) DEFAULT false,
  approvedAt DATETIME,
  approvedBy INT,  -- Foreign key to users.id
  lastLogin DATETIME,
  refreshToken TEXT,
  
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  
  FOREIGN KEY (approvedBy) REFERENCES users(id) ON DELETE SET NULL
)
```

#### **applications** Tablosu
```sql
CREATE TABLE applications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  studentId INT NOT NULL,
  companyId INT NOT NULL,
  position VARCHAR(200),
  companyName VARCHAR(200),
  description TEXT,
  startDate DATE,
  endDate DATE,
  status ENUM('pending', 'company_approved', 'advisor_approved', 
              'admin_approved', 'rejected', 'completed') DEFAULT 'pending',
  
  -- Approval fields
  companyApproved TINYINT(1) DEFAULT false,
  companyApprovedAt DATETIME,
  advisorId INT,
  advisorApproved TINYINT(1) DEFAULT false,
  advisorApprovedAt DATETIME,
  adminApproved TINYINT(1) DEFAULT false,
  adminApprovedBy INT,
  adminApprovedAt DATETIME,
  
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  
  FOREIGN KEY (studentId) REFERENCES users(id),
  FOREIGN KEY (companyId) REFERENCES users(id),
  FOREIGN KEY (advisorId) REFERENCES users(id),
  FOREIGN KEY (adminApprovedBy) REFERENCES users(id)
)
```

#### **documents** Tablosu
```sql
CREATE TABLE documents (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  applicationId INT,
  type ENUM('cv', 'report', 'other') NOT NULL,
  fileName VARCHAR(255) NOT NULL,
  filePath VARCHAR(500) NOT NULL,
  fileSize INT,
  mimeType VARCHAR(100),
  uploadedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  
  FOREIGN KEY (userId) REFERENCES users(id),
  FOREIGN KEY (applicationId) REFERENCES applications(id) ON DELETE CASCADE
)
```

#### **notifications** Tablosu
```sql
CREATE TABLE notifications (
  id INT PRIMARY KEY AUTO_INCREMENT,
  userId INT NOT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT,
  relatedId INT,
  relatedType VARCHAR(50),
  isRead TINYINT(1) DEFAULT false,
  isActive TINYINT(1) DEFAULT true,
  readAt DATETIME,
  
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  
  FOREIGN KEY (userId) REFERENCES users(id)
)
```

#### **student_advisors** Tablosu (Junction Table)
```sql
CREATE TABLE student_advisors (
  id INT PRIMARY KEY AUTO_INCREMENT,
  studentId INT NOT NULL,
  advisorId INT NOT NULL,
  isActive TINYINT(1) DEFAULT true,
  assignedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  
  FOREIGN KEY (studentId) REFERENCES users(id),
  FOREIGN KEY (advisorId) REFERENCES users(id),
  UNIQUE KEY unique_assignment (studentId, advisorId)
)
```

### 3. İlişkiler (Relationships)

**One-to-Many:**
- User → Applications (bir kullanıcı birden fazla başvuru yapabilir)
- User → Documents (bir kullanıcı birden fazla dosya yükleyebilir)
- User → Notifications (bir kullanıcı birden fazla bildirim alabilir)
- Application → Documents (bir başvuru birden fazla dosya içerebilir)

**Many-to-Many:**
- User ↔ User (Student ↔ Advisor) (student_advisors tablosu üzerinden)

**Self-Referencing:**
- User → User (approvedBy) (bir kullanıcı başka bir kullanıcıyı onaylayabilir)

### 4. Sequelize Sync

**Development Modunda:**
```javascript
// server.js içinde
if (process.env.NODE_ENV !== 'production') {
  await sequelize.sync({ alter: false })
  // alter: false → Mevcut tabloları değiştirmez, sadece yoksa oluşturur
}
```

**Production Modunda:**
- Migration kullanılmalı (şu an migration yok, manuel SQL kullanılabilir)

---

## 🔗 Bağlantılar ve İletişim

### 1. Frontend → Backend İletişimi

**HTTP Request Akışı:**

```
Frontend Component
    ↓
api.login(email, password)
    ↓
ApiClient.request('/auth/login', { method: 'POST', body: {...} })
    ↓
fetch('http://localhost:5000/api/auth/login', {
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer <token>'  // (login hariç)
  },
  body: JSON.stringify({ email, password })
})
    ↓
Backend Express Server
    ↓
CORS Middleware (kontrol)
    ↓
Route Handler (/api/auth/login)
    ↓
Controller (authController.login)
    ↓
Service (authService.loginUser)
    ↓
Model (User.findOne)
    ↓
MySQL Database
    ↓
Response geri döner
```

### 2. CORS Yapılandırması

**Backend (server.js):**
```javascript
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000'
]

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']
}))
```

**Frontend (vite.config.js):**
```javascript
proxy: {
  '/api': {
    target: 'http://localhost:5000',
    changeOrigin: true
  }
}
```

**Önemli:** Development modunda Vite proxy kullanıldığı için CORS sorunu olmaz. Production'da CORS doğru yapılandırılmalı.

### 3. Authentication Token Akışı

**Login Sonrası:**
```
1. Frontend: api.login(email, password)
2. Backend: JWT token oluşturur
3. Backend: { user, accessToken, refreshToken } döner
4. Frontend: localStorage'a kaydeder
   - localStorage.setItem('token', accessToken)
   - localStorage.setItem('user', JSON.stringify(user))
   - localStorage.setItem('role', user.role)
```

**Sonraki İsteklerde:**
```
1. Frontend: Her istekte token'ı header'a ekler
   Authorization: Bearer <token>
2. Backend: authenticate middleware token'ı doğrular
3. Backend: req.user, req.userId, req.userRole set edilir
4. Controller/Service: Kullanıcı bilgilerine erişebilir
```

### 4. File Upload Akışı

**Frontend:**
```javascript
const formData = new FormData()
formData.append('file', file)
formData.append('type', 'cv')

const response = await fetch(`${API_BASE_URL}/documents/upload`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`  // JSON değil, FormData
  },
  body: formData
})
```

**Backend:**
```javascript
// Multer middleware ile dosya alınır
router.post('/upload', 
  authenticate,  // Token kontrolü
  upload.single('file'),  // Multer middleware
  documentController.upload
)
```

**Dosya Kaydetme:**
- Dosyalar `backend/uploads/` klasörüne kaydedilir
- Dosya adı: `timestamp-originalFileName.pdf`
- Veritabanına: `filePath`, `fileName`, `fileSize`, `mimeType` kaydedilir

### 5. WebSocket veya Real-time İletişim

**Şu an yok.** Bildirimler polling ile kontrol edilir (sayfa yenilendiğinde veya belirli aralıklarla).

---

## 🔒 Güvenlik

### 1. Authentication (Kimlik Doğrulama)

- **JWT Token Based**: Stateless authentication
- **Access Token**: 7 gün geçerli
- **Refresh Token**: 30 gün geçerli (veritabanında saklanır)

### 2. Authorization (Yetkilendirme)

- **Role-Based Access Control (RBAC)**: 4 rol (admin, student, advisor, company)
- **Route Protection**: Middleware ile korumalı route'lar
- **Approval System**: Company ve Advisor hesapları admin onayı bekler

### 3. Password Security

- **bcrypt Hashing**: Salt rounds = 10
- **Plain text saklanmaz**: Tüm şifreler hash'lenir

### 4. Security Headers (Helmet)

```javascript
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}))
```

Helmet şunları ekler:
- X-Content-Type-Options
- X-Frame-Options
- X-XSS-Protection
- Strict-Transport-Security (HTTPS için)

### 5. Rate Limiting

```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 dakika
  max: 5000,  // Development: 5000, Production: 100
  message: 'Too many requests'
})
```

### 6. Input Validation

- **Joi Schema Validation**: Request body validation
- **SQL Injection Protection**: Sequelize ORM kullanımı (parametrized queries)

### 7. CORS Protection

- Sadece izin verilen origin'lerden istek kabul edilir
- Credentials (cookies) gönderilebilir

---

## 📊 Veri Akışı

### 1. Login Akışı

```
User → Login Form
  ↓
Frontend: api.login(email, password)
  ↓
HTTP POST /api/auth/login
  ↓
Backend: authController.login
  ↓
Backend: authService.loginUser
  ↓
  ├─→ User.findOne({ email })
  ├─→ bcrypt.compare(password, user.password)
  ├─→ generateTokens(user)
  ├─→ user.update({ refreshToken, lastLogin })
  └─→ return { user, accessToken, refreshToken }
  ↓
Backend Response: { success: true, data: {...} }
  ↓
Frontend: localStorage'a kaydet
  ↓
Frontend: onLogin(role) → setIsAuthenticated(true)
  ↓
Frontend: navigate('/dashboard') veya role'e göre yönlendir
```

### 2. Protected Route Akışı

```
User → Protected Page (örn: /dashboard)
  ↓
Frontend: Component mount
  ↓
Frontend: api.getApplications() veya api.getMe()
  ↓
HTTP GET /api/applications
  Headers: { Authorization: 'Bearer <token>' }
  ↓
Backend: authenticate middleware
  ├─→ jwt.verify(token, JWT_SECRET)
  ├─→ User.findByPk(decoded.userId)
  └─→ req.user, req.userId, req.userRole set edilir
  ↓
Backend: applicationController.getApplications
  ↓
Backend: applicationService.getApplications(req.userId, req.userRole)
  ↓
Backend: Application.findAll({ where: {...} })
  ↓
Backend Response: { success: true, data: [...] }
  ↓
Frontend: Component state güncellenir
  ↓
Frontend: UI render edilir
```

### 3. File Upload Akışı

```
User → Upload Form
  ↓
Frontend: File seçilir
  ↓
Frontend: FormData oluşturulur
  ↓
Frontend: fetch('/api/documents/upload', { method: 'POST', body: formData })
  ↓
Backend: authenticate middleware (token kontrolü)
  ↓
Backend: multer.single('file') middleware (dosya alınır)
  ↓
Backend: documentController.upload
  ↓
Backend: documentService.uploadDocument
  ├─→ Dosya backend/uploads/ klasörüne kaydedilir
  ├─→ Document.create({ fileName, filePath, ... })
  └─→ Notification.create (bildirim oluştur)
  ↓
Backend Response: { success: true, data: { document } }
  ↓
Frontend: Dosya listesi güncellenir
```

### 4. Notification Akışı

```
Backend Event (örn: Başvuru onaylandı)
  ↓
Backend: notificationService.createNotification
  ├─→ Notification.create({ userId, type, title, message })
  └─→ Veritabanına kaydedilir
  ↓
Frontend: Sayfa yüklendiğinde veya polling ile
  ↓
Frontend: api.getNotifications()
  ↓
Backend: notificationController.getNotifications
  ↓
Backend: Notification.findAll({ where: { userId } })
  ↓
Backend Response: { success: true, data: [notifications] }
  ↓
Frontend: Notification listesi gösterilir
```

---

## 🎯 Özet

### Frontend
- **Port**: 5174
- **Framework**: React 18 + Vite
- **Routing**: React Router DOM
- **State Management**: React useState/useEffect + localStorage
- **API Communication**: Fetch API (ApiClient wrapper)

### Backend
- **Port**: 5000
- **Framework**: Express.js
- **Database**: MySQL 8.0 (Sequelize ORM)
- **Authentication**: JWT
- **File Upload**: Multer

### Veritabanı
- **Type**: MySQL
- **Port**: 3306
- **Database**: staj_yonetim
- **ORM**: Sequelize 6

### Bağlantılar
- Frontend → Backend: HTTP REST API (CORS enabled)
- Backend → Database: Sequelize ORM (MySQL connection pool)
- Authentication: JWT tokens (stateless)
- File Storage: Local filesystem (backend/uploads/)

---

## 📝 Notlar

1. **Environment Variables**: `.env` dosyası kullanılır (backend ve frontend için ayrı)
2. **Development vs Production**: Development modunda otomatik database sync, production'da migration kullanılmalı
3. **Error Handling**: Global error handler (backend) ve ErrorBoundary (frontend)
4. **Logging**: Development modunda Sequelize query logları açık
5. **Hot Reload**: Vite HMR (Hot Module Replacement) aktif

---

Bu dokümantasyon projenin tüm yapısını ve bağlantılarını detaylı bir şekilde açıklamaktadır. Sorularınız için lütfen iletişime geçin.

