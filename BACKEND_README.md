# IG Dashboard Backend

FEURA 브랜드의 인스타그램 실시간 대시보드 백엔드 API 서버입니다.

## 📋 기능

- **FEURA 계정 메트릭**: Meta Business API를 통한 실시간 팔로워, 도달율, 임프레션 데이터
- **경쟁사 모니터링**: 웹 스크래핑을 통한 20+ 경쟁사 계정 데이터 수집
- **자동 업데이트**: node-cron을 이용한 1시간 마다 자동 데이터 업데이트
- **데이터 저장**: Supabase PostgreSQL을 통한 메트릭 저장 및 히스토리 관리
- **RESTful API**: 프론트엔드와의 통신을 위한 표준 API 엔드포인트

## 🏗️ 아키텍처

```
backend/
├── server.js                 # Express 메인 서버
├── package.json             # 의존성 정의
├── .env.example             # 환경변수 템플릿
├── services/
│   ├── metaAPI.js          # Meta Graph API 통합
│   ├── scraper.js          # Instagram 웹 스크래핑
│   └── database.js         # Supabase 데이터베이스 연동
├── routes/
│   └── instagram.js        # API 엔드포인트 정의
└── schedulers/
    └── updateScheduler.js  # 자동 업데이트 스케줄러
```

## 🚀 빠른 시작

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경변수 설정

`.env.example`을 참고하여 `.env` 파일 생성:

```bash
# Meta Business API
META_ACCESS_TOKEN=your_token
INSTAGRAM_BUSINESS_ACCOUNT_ID=your_account_id

# Supabase
SUPABASE_URL=your_url
SUPABASE_KEY=your_key

# 서버
PORT=3001
NODE_ENV=production
```

### 3. 로컬에서 실행

```bash
npm start
```

서버는 `http://localhost:3001`에서 시작됩니다.

## 📡 API 엔드포인트

### 대시보드 데이터
`GET /api/instagram/dashboard` - FEURA 메트릭, 경쟁사 데이터, 최근 포스트 등 전체 대시보드 데이터

### FEURA 메트릭
`GET /api/instagram/feura` - FEURA 계정의 현재 메트릭

### 경쟁사 데이터
`GET /api/instagram/competitors` - 모든 경쟁사의 메트릭 데이터

### 특정 경쟁사
`GET /api/instagram/competitor/:username` - 특정 경쟁사의 메트릭

### 메트릭 히스토리
`GET /api/instagram/metrics?days=7` - 지정한 기간의 FEURA 메트릭 히스토리

### 수동 업데이트
`POST /api/instagram/refresh` - 수동으로 모든 데이터 업데이트

### 상태 확인
`GET /api/instagram/status` - 백엔드 서버의 상태 확인

## 🔄 자동 업데이트 스케줄

- **시간**: 매 시간 정각 (0분)
- **처리 방식**: 경쟁사를 5개씩 배치로 나눠 처리
- **데이터 저장**: Supabase PostgreSQL에 저장
- **오프라인 모드**: DB 연결 실패 시 메모리 기반 mock 데이터 사용

## 🛠️ 주요 기술 스택

- Node.js, Express, Axios, Cheerio
- @supabase/supabase-js, node-cron, dotenv, cors

## 📝 배포

Render.com에서 배포하고 GitHub 저장소와 연동하세요.
