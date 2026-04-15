# 🎯 FEURA IG 실시간 대시보드

**FEURA 브랜드의 인스타그램 성과를 실시간으로 모니터링하고, 경쟁사 데이터를 자동으로 수집하는 대시보드입니다.**

---

## 📊 주요 기능

✅ **FEURA 공식 계정 실시간 메트릭**
- 팔로워 수, 참여율, 평균 댓글 및 좋아요
- Meta Business API 연동

✅ **경쟁사 20개 자동 모니터링**
- 웹 스크래핑으로 팔로워, 참여도 수집
- 1시간마다 자동 업데이트

✅ **경쟁 분석**
- 경쟁사 비교 (팔로워, 참여율, 평균 메트릭)
- 시간대별 업로드 분석
- 알고리즘 성과 인사이트

✅ **팀원 협업**
- 웹 기반 대시보드 (모든 팀원이 접근 가능)
- 실시간 데이터 갱신

---

## 🏗️ 시스템 아키텍처

```
┌─────────────────────┐
│   팀원 (브라우저)    │
└──────────┬──────────┘
           │ (HTTPS)
           ▼
┌─────────────────────────────┐
│  Vercel (프론트엔드)         │
│ dashboard-connected.html    │
│ React + Tailwind + Charts   │
└──────────┬──────────────────┘
           │ API Call
           ▼
┌──────────────────────────────────┐
│  Render (백엔드 - Node.js)        │
│ Express + Puppeteer + Axios      │
│ - Meta API 연동                   │
│ - Instagram 웹 스크래핑           │
│ - 자동 업데이트 스케줄러           │
└──────────┬───────────────────────┘
           │ 데이터 저장/조회
           ▼
┌──────────────────────────┐
│  Supabase (데이터베이스)  │
│ PostgreSQL               │
│ - 메트릭 테이블          │
│ - 히스토리 관리          │
└──────────────────────────┘
```

---

## 📁 프로젝트 구조

```
ig-dashboard/
├── frontend/
│   ├── dashboard.html              # 기본 Mock 대시보드
│   └── dashboard-connected.html    # API 연동 버전 (배포용)
│
├── backend/
│   ├── server.js                   # Express 메인 서버
│   ├── package.json                # npm 의존성
│   ├── .env                        # 환경 변수
│   ├── routes/
│   │   └── instagram.js            # API 엔드포인트
│   ├── services/
│   │   ├── metaAPI.js              # Meta Graph API
│   │   ├── scraper.js              # Instagram 웹 스크래핑
│   │   └── database.js             # Supabase 연동
│   └── schedulers/
│       └── updateScheduler.js      # 1시간마다 자동 업데이트
│
├── SUPABASE_SETUP.md              # DB 설정 가이드
├── DEPLOYMENT_GUIDE.md            # 배포 가이드
└── README.md                      # 이 파일
```

---

## 🚀 빠른 시작

### 로컬 개발 환경

```bash
# 1. 백엔드 설정
cd backend
npm install

# 2. .env 파일 생성 (SUPABASE_SETUP.md 참고)
cp .env.example .env

# 3. 백엔드 실행
npm start
# → http://localhost:3000

# 4. 프론트엔드 열기
# 브라우저에서 dashboard-connected.html 열기
# http://localhost:3000 (또는 프론트엔드 경로)
```

### 배포 (Vercel + Render)

자세한 내용은 **DEPLOYMENT_GUIDE.md** 참고\!

```bash
# 1. Supabase 테이블 생성
# SUPABASE_SETUP.md의 SQL 쿼리 실행

# 2. Render에 백엔드 배포
# DEPLOYMENT_GUIDE.md - "1️⃣ 백엔드 배포" 참고

# 3. Vercel에 프론트엔드 배포
# DEPLOYMENT_GUIDE.md - "2️⃣ 프론트엔드 배포" 참고

# 4. 팀원들과 URL 공유
# https://your-project.vercel.app
```

---

## 🔑 필수 설정

### 1. Meta Business API (선택사항)
- Meta 비즈니스 계정이 있으면 더 정확한 FEURA 데이터 수집 가능
- 없으면 Mock 데이터 자동 사용

### 2. Supabase (필수)
- https://supabase.com 회원가입
- 지역: Asia-Seoul 선택
- SQL 쿼리로 테이블 생성 (SUPABASE_SETUP.md)

### 3. Render & Vercel (배포용)
- https://render.com - 백엔드 호스팅
- https://vercel.com - 프론트엔드 호스팅
- 모두 무료\!

---

## 📊 API 엔드포인트

### 대시보드 전체 데이터
```
GET /api/instagram/dashboard
```
응답: FEURA 데이터 + 경쟁사 데이터 + 최신 메트릭

### FEURA 데이터만
```
GET /api/instagram/feura
```

### 경쟁사 데이터
```
GET /api/instagram/competitors
```

### 메트릭 히스토리
```
GET /api/instagram/metrics?limit=100
```

### 수동 업데이트
```
POST /api/instagram/refresh
```

---

## ⚙️ 자동 업데이트 스케줄

- **FEURA**: 매 정각 (1시간마다)
- **경쟁사**: 매 정각 (배치 처리: 5개씩)
- **간격**: 요청당 2-5초 (Instagram 차단 방지)

---

## ⚠️ 주의사항

### Instagram 웹 스크래핑
- Instagram은 스크래핑을 명시적으로 금지합니다
- **User-Agent 변경**, **요청 간격 조절** 등으로 최소화했습니다
- IP 차단 가능성이 있으므로 모니터링 필요

### 해결 방법
1. **Mock 데이터 사용**: 스크래핑 실패 시 Mock 데이터 자동 반환
2. **User-Agent 로테이션**: 다양한 브라우저 User-Agent 사용
3. **프록시 서버**: 차단 심할 경우 프록시 추가 가능

---

## 🔧 문제 해결

### 1. 경쟁사 데이터가 안 나온다?
- Mock 데이터로 자동 대체되므로 대시보드는 정상 작동
- Render 로그 확인: "Failed to scrape" 메시지 확인
- 잠시 후 다시 시도 (Instagram이 요청 차단했을 수 있음)

### 2. CORS 에러?
- DEPLOYMENT_GUIDE.md의 "5.1 CORS 에러" 참고
- 백엔드의 `server.js`에서 CORS 설정 확인

### 3. 데이터베이스 연결 실패?
- Supabase URL과 API 키 확인
- Render 환경 변수 재설정
- Supabase 프로젝트 상태 확인

---

## 📈 성능 최적화

### 현재 구현
- 데이터베이스 인덱싱 (timestamp, account_name)
- 배치 프로세싱 (경쟁사 5개씩)
- API 응답 캐싱 (필요시)

### 향후 개선
- Redis 캐싱 추가
- GraphQL API 도입
- 실시간 WebSocket 연결
- 모바일 앱 추가

---

## 🤝 팀원 협업

### 접근 방법
1. **프론트엔드 URL**: https://your-project.vercel.app
2. 모든 팀원이 이 URL에 접속 가능
3. 실시간 데이터 확인 (1시간마다 자동 업데이트)

### 권한 관리
- Vercel: Team Settings에서 팀원 초대
- Supabase: RLS 정책으로 데이터 접근 제어

---

## 📞 지원

문제가 발생하면:
1. README.md의 "🔧 문제 해결" 확인
2. DEPLOYMENT_GUIDE.md의 "5️⃣ 문제 해결" 확인
3. 각 서비스 로그 확인 (Render, Vercel, Supabase)

---

## 📝 라이선스

MIT License - 자유롭게 수정 및 배포 가능

---

## 🎉 완성\!

축하합니다\! FEURA의 IG 실시간 대시보드가 완성되었습니다\! 🚀

더 궁금한 점은:
- **배포**: DEPLOYMENT_GUIDE.md
- **데이터베이스**: SUPABASE_SETUP.md
- **API**: backend/routes/instagram.js

Happy Analyzing\! 📊✨
