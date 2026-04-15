# 배포 가이드 (Vercel + Render)

## 🎯 최종 아키텍처

```
팀원들 → Vercel (프론트엔드) → Render (백엔드) → Supabase (데이터베이스)
```

---

## 1️⃣ 백엔드 배포 (Render.com - 무료)

### 1.1 Render 회원가입
1. https://render.com 접속
2. GitHub로 회원가입 (권장)
3. 로그인 후 대시보드 접속

### 1.2 Web Service 생성
1. "New +" → "Web Service"
2. GitHub 연결
3. Repository 선택: `ig-dashboard-backend`
4. 설정:
   - **Name**: `ig-dashboard-api`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Region**: `Singapore` (아시아에서 가장 가까움)

### 1.3 환경 변수 설정
Render 대시보드 → Environment → 다음 추가:

```
META_ACCESS_TOKEN=your_meta_token
INSTAGRAM_BUSINESS_ACCOUNT_ID=your_account_id
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_anon_public_key
PORT=3000
NODE_ENV=production
```

### 1.4 배포 확인
- Render 대시보드에서 배포 상태 확인
- 배포 완료 후 제공되는 URL 복사
- 예: `https://ig-dashboard-api.onrender.com`

---

## 2️⃣ 프론트엔드 배포 (Vercel - 무료)

### 2.1 프로젝트 준비
```bash
# 프론트엔드 디렉토리 생성
mkdir frontend
cd frontend

# React 프로젝트 초기화 (선택사항)
# 또는 현재 dashboard-connected.html을 Vercel에 직접 배포
```

### 2.2 Vercel 회원가입
1. https://vercel.com 접속
2. GitHub로 가입
3. Import Project → GitHub Repository 선택

### 2.3 프론트엔드 배포 (간단한 방법)
1. Vercel 대시보드 → "Add New..." → "Project"
2. "Import Git Repository" 클릭
3. HTML 파일들을 포함한 repo 선택
4. 배포 완료\!

### 2.4 API 엔드포인트 설정
프론트엔드 `dashboard-connected.html` 수정:

```javascript
// 개발 (로컬):
const API_BASE_URL = 'http://localhost:3000/api/instagram';

// 배포 (실제 서버):
const API_BASE_URL = 'https://ig-dashboard-api.onrender.com/api/instagram';
```

또는 환경 변수 사용:
```bash
VITE_API_URL=https://ig-dashboard-api.onrender.com/api/instagram
```

---

## 3️⃣ 팀원 접근 설정

### 3.1 Vercel에서 접근 URL 공유
- 배포 완료 후: `https://your-project.vercel.app`
- 모든 팀원이 이 URL로 접근 가능

### 3.2 팀 협업 설정 (Vercel)
1. Vercel 대시보드 → Project Settings
2. "Team" 섹션에서 팀원 초대
3. 각 팀원에게 접근 권한 부여

### 3.3 모니터링 및 로그
- **Vercel**: Deployments → Logs 확인
- **Render**: Dashboard → Logs 확인
- **Supabase**: Analytics → Database 사용량 확인

---

## 4️⃣ 자동 업데이트 스케줄러 확인

백엔드가 배포되면 자동으로 1시간마다 실행됩니다:

```
초기 설정 시간 → +1시간 → +2시간 → ...
```

### 4.1 수동 업데이트 트리거
```bash
curl -X POST https://ig-dashboard-api.onrender.com/api/instagram/refresh
```

---

## 5️⃣ 문제 해결

### 5.1 CORS 에러
**문제**: 프론트엔드에서 API 호출 실패
**해결**:
1. 백엔드 `server.js`에서 CORS 확인
2. `cors()` 설정 수정:
```javascript
app.use(cors({
  origin: 'https://your-project.vercel.app',
  credentials: true
}));
```

### 5.2 Instagram 스크래핑 차단
**문제**: 경쟁사 데이터가 안 나옴
**해결**:
- User-Agent 변경
- 요청 간격 증가 (현재: 2-5초)
- Mock 데이터 사용 (백엔드 자동 적용)

### 5.3 데이터베이스 연결 안 됨
**문제**: Supabase 오류
**해결**:
1. 환경 변수 다시 확인
2. Supabase 프로젝트 상태 확인
3. API 키가 정확한지 확인

---

## 6️⃣ 최종 체크리스트

- [ ] Supabase 프로젝트 생성 및 테이블 생성
- [ ] Meta API 키 발급 (선택사항)
- [ ] Render Web Service 생성 및 배포
- [ ] Vercel 프로젝트 생성 및 배포
- [ ] API_BASE_URL 프론트엔드에 설정
- [ ] 팀원들에게 대시보드 URL 공유
- [ ] 1시간마다 자동 업데이트 확인
- [ ] 모니터링 설정 (로그 확인)

---

## 🎉 배포 완료\!

이제 당신의 IG 실시간 대시보드가 웹에서 실시간으로 작동합니다\! 🚀

- **프론트엔드**: https://your-project.vercel.app
- **백엔드 API**: https://ig-dashboard-api.onrender.com
- **데이터베이스**: Supabase

팀원들이 접속하면 실시간으로 FEURA와 경쟁사 데이터를 볼 수 있습니다\! 📊
