# Supabase 데이터베이스 설정 가이드

## 1. Supabase 회원가입 및 프로젝트 생성

1. https://supabase.com 접속
2. "Start your project" 클릭
3. GitHub 또는 이메일로 회원가입
4. 새 프로젝트 생성 (Database: PostgreSQL 선택)
5. 지역: Asia-Seoul 선택 (한국 서버)
6. 프로젝트가 생성될 때까지 대기

## 2. SQL 테이블 생성

Supabase 대시보드 → SQL Editor → 다음 쿼리 실행:

```sql
-- 경쟁사 테이블
CREATE TABLE competitors (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  username VARCHAR(255) NOT NULL UNIQUE,
  followers BIGINT DEFAULT 0,
  engagement DECIMAL(5,2) DEFAULT 0,
  bio TEXT,
  profile_pic_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Instagram 메트릭 테이블
CREATE TABLE instagram_metrics (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  account_name VARCHAR(255),
  competitor_id BIGINT REFERENCES competitors(id) ON DELETE CASCADE,
  followers BIGINT,
  engagement_rate DECIMAL(5,2),
  avg_comments INTEGER,
  avg_likes INTEGER,
  impressions BIGINT,
  reach BIGINT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 포스트 메트릭 테이블
CREATE TABLE post_metrics (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  account_name VARCHAR(255),
  post_id VARCHAR(255),
  caption TEXT,
  likes BIGINT,
  comments BIGINT,
  engagement_rate DECIMAL(5,2),
  posted_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 인덱스 생성 (조회 성능 향상)
CREATE INDEX idx_metrics_timestamp ON instagram_metrics(timestamp DESC);
CREATE INDEX idx_metrics_account ON instagram_metrics(account_name);
CREATE INDEX idx_competitors_username ON competitors(username);
CREATE INDEX idx_post_metrics_account ON post_metrics(account_name);
```

## 3. API 키 설정

1. Supabase 대시보드 → Settings → API
2. 다음 정보 복사:
   - **Project URL**: SUPABASE_URL
   - **anon public key**: SUPABASE_KEY (공개 키)

## 4. 환경 변수 설정

백엔드 `.env` 파일에 추가:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_anon_public_key
```

## 5. Row Level Security (RLS) 설정 (선택사항)

더 안전하게 하려면 RLS를 활성화하세요:

```sql
-- 모든 테이블에 RLS 활성화
ALTER TABLE competitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE instagram_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_metrics ENABLE ROW LEVEL SECURITY;

-- 공개 읽기 정책
CREATE POLICY "Allow read all" ON competitors
  FOR SELECT USING (true);

CREATE POLICY "Allow read all" ON instagram_metrics
  FOR SELECT USING (true);

CREATE POLICY "Allow read all" ON post_metrics
  FOR SELECT USING (true);
```

완료\! 이제 백엔드가 데이터를 저장할 수 있습니다.
