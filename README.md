# 견적서 관리 프로그램 기획서

## 1. 프로젝트 개요

견적서 관리 프로그램은 견적서 작성, 등록, 복사, 조회, 수정, 상태 관리, 사용자 권한 관리를 한 곳에서 처리할 수 있는 React 기반 웹 애플리케이션이다.

PC 환경에서는 여러 견적서 또는 관련 화면을 동시에 확인할 수 있는 다중창 인터페이스를 제공하고, 태블릿과 모바일 환경에서는 화면 크기에 맞춰 단일 화면 중심의 반응형 UI를 제공한다.

## 2. 개발 목표

- 견적서 등록과 관리 업무를 빠르고 직관적으로 처리한다.
- 기존 견적서를 복사해 유사 견적서를 쉽게 생성한다.
- 견적 리스트에서 검색, 필터, 정렬을 통해 필요한 견적서를 빠르게 찾는다.
- 로그인 기반으로 사용자별 접근 권한을 제어한다.
- 화면별, 기능별 권한을 적용해 업무 범위를 분리한다.
- PC에서는 여러 작업 화면을 동시에 열어 비교와 편집이 가능하게 한다.
- 모바일과 태블릿에서도 주요 기능을 사용할 수 있도록 반응형 화면을 구성한다.

## 3. 기술 스택

| 구분 | 기술 |
| --- | --- |
| Frontend | React |
| Language | TypeScript 권장 |
| UI Component | DevExtreme React |
| Styling | DevExtreme Theme + CSS Variables 기반 공통 CSS |
| State Management | Zustand, Redux Toolkit, Context API 중 선택 |
| Routing | React Router |
| Form | DevExtreme Form, Validator |
| Data Fetching | TanStack Query 권장 |
| Auth | JWT 또는 Session 기반 인증 |
| Common Style | CSS Variables 기반 공통 CSS |
| Backend | Spring Boot |
| Database | Microsoft SQL Server |

## 4. 백엔드 개발 기준

백엔드는 Spring Boot 기반 REST API 서버로 개발한다.

| 구분 | 기술 |
| --- | --- |
| Framework | Spring Boot |
| Language | Java |
| Build Tool | Maven (`pom.xml`) |
| ORM | Spring Data JPA 또는 MyBatis 중 선택 |
| Security | Spring Security |
| Auth | JWT 기반 인증 권장 |
| Database Driver | Microsoft JDBC Driver for SQL Server |
| API Format | REST API, JSON |

### 4.1 백엔드 기본 원칙

- React 프론트엔드는 MSSQL에 직접 접속하지 않고 Spring Boot API를 통해 데이터를 처리한다.
- 인증이 필요한 API는 JWT 토큰을 검증한다.
- 화면 권한과 기능 권한은 프론트엔드와 백엔드에서 모두 검증한다.
- DB 테이블명과 컬럼명은 대문자 스네이크 케이스를 사용한다.
- Java Entity, DTO, Request, Response 클래스는 PascalCase를 사용한다.
- Java 필드명은 camelCase를 사용하고 DB 컬럼과 매핑한다.

### 4.2 SQL 작성 공통 규칙

- MSSQL SQL은 [SQL_CODING_STANDARD.md](SQL_CODING_STANDARD.md)의 줄바꿈과 정렬 규칙을 항상 준수한다.

## 5. 환경 변수 관리 기준

DB 접속 정보, JWT 비밀키, 서버 포트 등 환경별로 달라지는 값은 코드에 직접 작성하지 않고 환경 변수 또는 설정 파일로 분리한다.

### 5.1 백엔드 환경 변수

| 환경 변수 | 설명 | 예시 |
| --- | --- | --- |
| `SERVER_PORT` | 백엔드 서버 포트 | `8080` |
| `DB_HOST` | MSSQL 서버 주소 | `DB_SERVER_HOST` |
| `DB_PORT` | MSSQL 포트 | `DB_SERVER_PORT` |
| `DB_NAME` | 개발 DB명 | `DB_DATABASE_NAME` |
| `DB_USER` | DB 사용자 ID | `DB_LOGIN_ID` |
| `DB_PASSWORD` | DB 비밀번호 | `CHANGE_ME` |
| `JWT_SECRET` | JWT 서명 비밀키 | `CHANGE_ME_TO_RANDOM_SECRET` |
| `JWT_EXPIRES_IN` | JWT 만료 시간 | `3600` |

### 5.2 프론트엔드 환경 변수

| 환경 변수 | 설명 | 예시 |
| --- | --- | --- |
| `VITE_API_BASE_URL` | 백엔드 API 기본 주소 | `http://localhost:8080/api` |

### 5.3 보안 기준

- 실제 운영 환경의 DB 계정과 JWT 비밀키는 README에 작성하지 않는다.
- `.env` 파일은 Git에 커밋하지 않는다.
- Git에 올릴 수 있는 파일은 `.env.example`처럼 예시 값만 포함한다.
- 개발용 DB 계정도 저장소 문서에 기록하지 않고 로컬 `.env` 또는 IDE 실행 환경에서만 관리한다.

## 6. API 설계 초안

API 응답은 기본적으로 JSON 형식을 사용한다.

### 6.1 인증 API

| Method | Endpoint | 설명 |
| --- | --- | --- |
| `POST` | `/api/auth/login` | 로그인 |
| `POST` | `/api/auth/logout` | 로그아웃 |
| `GET` | `/api/auth/me` | 현재 로그인 사용자 정보 조회 |
| `PATCH` | `/api/auth/password` | 비밀번호 변경 |
| `POST` | `/api/auth/password/change-required` | 초기화 비밀번호 로그인 후 강제 비밀번호 변경 |

### 6.2 견적서 API

| Method | Endpoint | 설명 |
| --- | --- | --- |
| `GET` | `/api/estimates` | 견적서 목록 조회 |
| `GET` | `/api/estimates/{estimateId}` | 견적서 상세 조회 |
| `POST` | `/api/estimates` | 견적서 등록 |
| `PUT` | `/api/estimates/{estimateId}` | 견적서 수정 |
| `POST` | `/api/estimates/{estimateId}/copy` | 견적서 복사 |
| `PATCH` | `/api/estimates/{estimateId}/status` | 견적 상태 변경 |
| `DELETE` | `/api/estimates/{estimateId}` | 견적서 삭제 |

### 6.3 고객 API

| Method | Endpoint | 설명 |
| --- | --- | --- |
| `GET` | `/api/customers` | 고객 목록 조회 |
| `GET` | `/api/customers/{customerId}` | 고객 상세 조회 |
| `POST` | `/api/customers` | 고객 등록 |
| `PUT` | `/api/customers/{customerId}` | 고객 수정 |
| `DELETE` | `/api/customers/{customerId}` | 고객 삭제 |

### 6.4 품목 API

| Method | Endpoint | 설명 |
| --- | --- | --- |
| `GET` | `/api/items` | 품목 목록 조회 |
| `POST` | `/api/items` | 품목 등록 |
| `PUT` | `/api/items/{itemId}` | 품목 수정 |
| `DELETE` | `/api/items/{itemId}` | 품목 삭제 |

### 6.5 사용자 및 권한 API

| Method | Endpoint | 설명 |
| --- | --- | --- |
| `GET` | `/api/users` | 사용자 목록 조회 |
| `POST` | `/api/users` | 사용자 등록 |
| `PUT` | `/api/users/{userId}` | 사용자 수정 |
| `PATCH` | `/api/users/{userId}/active` | 사용자 활성/비활성 변경 |
| `PUT` | `/api/users/{userId}/password` | 관리자 비밀번호 초기화 |
| `GET` | `/api/screens` | 화면 목록 조회 |
| `POST` | `/api/screens` | 화면 등록 |
| `PUT` | `/api/screens/{screenId}` | 화면 수정 |
| `PATCH` | `/api/screens/{screenId}/active` | 화면 사용 여부 변경 |
| `GET` | `/api/users/{userId}/screen-permissions` | 사용자별 화면 권한 조회 |
  `PUT` | `/api/users/{userId}/screen-permissions` | 사용자별 화면 권한 저장 |

## 7. 주요 기능

### 7.1 로그인

- 아이디와 비밀번호 기반 로그인
- 로그인 상태 유지
- 로그아웃
- 비밀번호 변경
- 비밀번호 초기화
- 로그인 실패 횟수 제한
- 장시간 미사용 시 자동 로그아웃
- 로그인 사용자 정보 표시

### 7.2 사용자 관리

- 사용자 등록
- 사용자 수정
- 사용자 비활성화
- 사용자 비밀번호 초기화
- 사용자별 화면 권한 부여
- 사용자별 소속 부서 또는 담당 업무 설정
- 회원가입으로 등록된 사용자는 기본 `USE_YN = 'N'` 상태로 저장한다.
- 관리자가 사용자 관리 화면에서 `USE_YN = 'Y'`로 변경한 뒤에만 로그인과 시스템 사용을 허용한다.
- 사용자 관리 화면에서 `USE_YN`은 업무 용어에 맞춰 `승인여부`로 표시하며, `Y`는 `승인`, `N`은 `미승인`으로 표시한다.
- 관리자가 사용자 비밀번호를 초기화하면 임시 비밀번호를 해당 사용자의 `LOGIN_ID`로 변경하고 `PASSWORD_RESET_YN = 'Y'`로 저장한다.
- 비밀번호가 초기화된 사용자는 임시 비밀번호로 로그인하더라도 새 비밀번호 변경을 완료해야만 시스템에 로그인할 수 있다.
- 최근 로그인 일시 확인

### 7.3 권한 관리

- 역할 기반 권한은 사용하지 않고 사용자 ID별 화면 권한을 사용한다.
- 권한 부여 대상 화면은 DB에 등록된 화면 목록을 기준으로 한다.
- 화면별로 조회, 저장, 삭제, 출력 권한을 각각 부여한다.
- 권한이 없는 메뉴는 숨기거나 비활성화한다.
- 직접 URL 접근 시에도 권한을 검증한다.
- 중요 작업은 버튼 권한과 API 권한을 함께 검증한다.

### 7.4 화면 관리

- 화면 코드, 화면명, URL 경로, 메뉴 표시 여부를 DB에서 관리한다.
- 화면의 정렬 순서와 사용 여부를 관리한다.
- 사용하지 않는 화면은 메뉴와 권한 부여 목록에서 제외할 수 있다.
- 신규 화면을 추가할 때 DB에 화면 정보를 등록하고 사용자별 권한을 부여한다.
- 프론트엔드는 로그인 후 DB 화면 목록과 사용자 권한을 기준으로 메뉴를 구성한다.

### 7.5 견적서 등록

- 신규 견적서 작성
- 고객 정보 입력
- 견적 품목 추가, 수정, 삭제
- 수량, 단가, 공급가, 부가세, 합계 자동 계산
- 할인은 견적 상세 품목별 할인율로 입력하고, 품목별 할인액 합계를 견적 할인 금액으로 집계
- 비고 및 특이사항 입력
- 임시 저장
- 최종 등록

### 7.6 견적서 복사

- 기존 견적서를 복사해 신규 견적서 생성
- 복사 시 고객 정보, 품목 정보, 금액 정보 유지
- 견적일, 견적번호, 상태는 신규 값으로 재생성
- 복사 후 즉시 수정 가능

### 7.7 견적 리스트

- 전체 견적서 목록 조회
- 견적번호, 고객명, 담당자, 상태, 작성일 기준 검색
- 상태별 필터링
- 기간별 필터링
- 견적금액 정렬
- 최근 수정일 정렬
- 리스트에서 상세 화면 열기
- 리스트에서 복사, 삭제, 상태 변경

### 7.8 견적서 상세

- 견적서 상세 정보 확인
- 견적서 수정
- 견적서 복사
- PDF 또는 인쇄용 화면 출력
- 견적 상태 변경
- 수정 이력 확인

### 7.9 견적 상태 관리

예상 상태값:

- 작성중
- 발송대기
- 발송완료
- 승인
- 반려
- 취소

### 7.10 고객 관리

- 고객사 등록
- 고객 담당자 등록
- 고객별 견적 이력 확인
- 견적 작성 시 고객 정보 자동 불러오기

### 7.11 품목 관리

- 자주 사용하는 품목 등록
- 품목명, 규격, 단위, 구축비, 유지보수비 관리
- 견적 작성 시 품목 검색 후 추가

## 8. 사용자별 화면 권한 정의

권한은 역할이 아닌 사용자 ID 기준으로 관리한다. 각 사용자에게 화면별로 아래 4개 권한을 각각 부여할 수 있어야 한다.

| 권한 | 설명 |
| --- | --- |
| 조회 | 화면 접근, 목록 조회, 상세 조회 가능 |
| 저장 | 신규 등록, 수정, 상태 변경, 복사 가능 |
| 삭제 | 데이터 삭제 가능 |
| 출력 | 인쇄, PDF 다운로드, 문서 출력 가능 |

## 9. DB 화면 관리 기준

화면 정보는 코드에 고정하지 않고 `TB_SCREEN` 테이블에서 관리한다. 메뉴, 라우팅, 권한 부여 대상은 DB 화면 목록을 기준으로 구성한다.

### 9.1 화면 관리 항목

| 항목 | 설명 |
| --- | --- |
| 화면 코드 | 시스템에서 사용하는 화면 고유 코드 |
| 화면명 | 사용자에게 표시되는 화면 이름 |
| URL 경로 | React Router에서 사용하는 화면 경로 |
| 메뉴 표시 여부 | 좌측 메뉴 또는 모바일 메뉴에 표시할지 여부 |
| 정렬 순서 | 메뉴와 권한 관리 화면 표시 순서 |
| 사용 여부 | 화면 사용 여부 |

### 9.2 화면별 권한 초기 데이터 예시

| 화면 코드 | 화면명 | 조회 | 저장 | 삭제 | 출력 |
| --- | --- | --- | --- | --- | --- |
| DASHBOARD | 대시보드 | 사용 | 미사용 | 미사용 | 미사용 |
| ESTIMATE | 견적 관리 | 사용 | 사용 | 사용 | 사용 |
| CUSTOMER | 고객 관리 | 사용 | 사용 | 사용 | 미사용 |
| ITEM | 품목 관리 | 사용 | 사용 | 사용 | 미사용 |
| USER | 사용자 관리 | 사용 | 사용 | 사용 | 미사용 |
| SCREEN | 화면 관리 | 사용 | 사용 | 삭제 권한 선택 | 미사용 |
| PERMISSION | 권한 관리 | 사용 | 사용 | 삭제 권한 선택 | 미사용 |
| SETTING | 설정 | 사용 | 사용 | 미사용 | 미사용 |

## 10. 기능별 권한 규칙

### 10.1 공통 권한 규칙

- 화면의 조회 권한이 없으면 메뉴를 숨기고 직접 URL 접근도 차단한다.
- 저장 권한이 없으면 등록, 수정, 복사, 상태 변경 버튼을 비활성화한다.
- 삭제 권한이 없으면 삭제 버튼을 비활성화한다.
- 출력 권한이 없으면 인쇄, PDF 다운로드, 출력 버튼을 비활성화한다.
- 백엔드 API에서도 사용자 ID와 화면 코드 기준으로 권한을 반드시 검증한다.

### 10.2 견적서 권한

- `ESTIMATE` 조회 권한이 있으면 견적 리스트와 상세 화면을 볼 수 있다.
- `ESTIMATE` 저장 권한이 있으면 견적서 등록, 수정, 복사, 상태 변경을 할 수 있다.
- `ESTIMATE` 삭제 권한이 있으면 견적서를 삭제할 수 있다.
- `ESTIMATE` 출력 권한이 있으면 견적서 인쇄와 PDF 출력을 할 수 있다.

### 10.3 기준 정보 권한

- `CUSTOMER` 권한은 고객 관리 화면에 적용한다.
- `ITEM` 권한은 품목 관리 화면에 적용한다.
- 각 화면의 저장 권한이 있어야 등록과 수정이 가능하다.
- 각 화면의 삭제 권한이 있어야 삭제가 가능하다.

### 10.4 사용자 및 권한 권한

- `USER` 조회 권한이 있으면 사용자 목록과 상세 정보를 볼 수 있다.
- `USER` 저장 권한이 있으면 사용자 등록, 수정, 비활성화 처리를 할 수 있다.
- `PERMISSION` 조회 권한이 있으면 사용자별 화면 권한을 조회할 수 있다.
- `PERMISSION` 저장 권한이 있으면 사용자별 화면 권한을 저장할 수 있다.

## 11. 화면 구성

### 11.1 공통 레이아웃

- 로그인 전용 화면
- 상단 헤더
- 좌측 메뉴
- 작업 영역
- 알림 또는 상태 표시 영역
- 사용자 프로필 메뉴

### 11.2 주요 화면

| 화면 | 설명 |
| --- | --- |
| 로그인 | 사용자 인증 |
| 대시보드 | 최근 견적, 상태별 요약, 월별 견적 금액 확인 |
| 견적 리스트 | 견적서 검색, 필터, 정렬, 상세 진입 |
| 견적서 등록/수정 | 견적서 작성 및 편집 |
| 견적서 상세 | 견적서 정보 확인, 복사, 출력 |
| 고객 관리 | 고객사와 담당자 관리 |
| 품목 관리 | 견적 품목 마스터 관리 |
| 사용자 관리 | 사용자 계정과 사용 여부 관리 |
| 권한 관리 | 사용자별 화면 권한 관리 |
| 설정 | 회사 정보, 견적번호 규칙, 세금 설정 관리 |

## 12. 공통 스타일 관리

화면의 색상, 폰트, 여백, 테두리, 그림자 등 주요 디자인 값은 개별 컴포넌트에 직접 작성하지 않고 공통 CSS에서 관리한다.

### 12.1 기본 원칙

- 전역 스타일은 `src/styles` 폴더에서 관리한다.
- 색상과 폰트는 CSS Variables를 사용해 일괄 변경 가능하게 한다.
- DevExtreme 컴포넌트는 공통 DevExtreme Theme을 기준으로 사용한다.
- 컴포넌트 CSS에서는 직접 색상값을 쓰지 않고 공통 변수만 사용한다.
- 버튼, 입력창, 테이블, 창 UI 등 반복되는 UI는 공통 스타일 규칙을 우선 적용한다.
- 추후 테마 변경 또는 브랜드 색상 변경 시 `tokens.css` 수정만으로 전체 화면에 반영되도록 한다.

### 12.2 공통 CSS 파일 구성

| 파일 | 설명 |
| --- | --- |
| `tokens.css` | 색상, 폰트, 크기, 간격, 그림자 등 디자인 토큰 정의 |
| `global.css` | body, root, 기본 태그, 스크롤바 등 전역 스타일 정의 |
| `reset.css` | 브라우저 기본 스타일 초기화 |
| `layout.css` | 공통 레이아웃, 헤더, 사이드바, 작업 영역 스타일 |
| `components.css` | 버튼, 입력창, 테이블, 모달, 창 UI 등 공통 컴포넌트 스타일 |
| `responsive.css` | PC, 태블릿, 모바일 반응형 기준 정의 |

### 12.3 디자인 토큰 예시

```css
:root {
  --font-family-base: "Pretendard", "Noto Sans KR", Arial, sans-serif;
  --font-size-xs: 12px;
  --font-size-sm: 14px;
  --font-size-md: 16px;
  --font-size-lg: 20px;

  --color-primary: #2563eb;
  --color-primary-hover: #1d4ed8;
  --color-background: #f6f8fb;
  --color-surface: #ffffff;
  --color-border: #d9dee8;
  --color-text: #1f2937;
  --color-text-muted: #6b7280;
  --color-danger: #dc2626;
  --color-success: #16a34a;
  --color-warning: #d97706;

  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;

  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;

  --shadow-window: 0 16px 40px rgba(15, 23, 42, 0.18);
}
```

### 12.4 테마 변경 방향

- 기본 테마는 업무용 화면에 적합한 밝은 테마로 구성한다.
- 추후 다크 모드가 필요할 경우 `[data-theme="dark"]` 선택자를 사용해 토큰 값만 교체한다.
- 회사별 브랜드 색상을 적용해야 할 경우 `--color-primary` 계열 변수만 변경해 전체 UI에 반영한다.

## 12.5 DevExtreme UI 기준

화면 UI는 DevExtreme React 컴포넌트를 기준으로 구현한다.

| UI 영역 | DevExtreme 컴포넌트 |
| --- | --- |
| 목록/테이블 | DataGrid |
| 입력 폼 | Form, TextBox, SelectBox, DateBox, NumberBox |
| 버튼 | Button |
| 팝업/모달 | Popup |
| 탭 | Tabs, TabPanel |
| 메뉴 | TreeView, Drawer, Toolbar |
| 알림 | Toast, LoadPanel |
| 파일 업로드 | FileUploader |

### 12.5.1 DataGrid 기준

- 견적 리스트, 고객 관리, 품목 관리, 사용자 관리, 화면 관리, 권한 관리는 DevExtreme DataGrid를 사용한다.
- 페이징, 정렬, 필터, 검색은 DataGrid 기능을 우선 사용한다.
- 서버 페이징이 필요한 화면은 API의 공통 페이징 기준과 연동한다.
- 권한에 따라 추가, 수정, 삭제, 출력 버튼 표시 여부를 제어한다.
- 수정 불가 컬럼 또는 입력 불가 항목은 공통 클래스 `grid-cell-readonly`를 적용해 회색 배경과 흐린 글자색으로 표시한다.
- 읽기 전용 컬럼 스타일은 개별 화면에서 직접 색상을 지정하지 않고 공통 CSS에서 관리한다.
- DataGrid 컬럼 TITLE 영역은 본문 데이터와 구분되도록 별도 배경색을 적용한다.
- DataGrid 컬럼 TITLE 글자는 가운데 정렬을 기본으로 하며, 헤더 색상과 정렬은 공통 CSS에서 관리한다.
- DataGrid 본문 ROW는 데이터별 구분이 명확하도록 공통 CSS에서 행 하단 구분선을 적용한다.
- ROW 배경색을 번갈아 표시하는 방식은 사용하지 않는다. 일반 ROW는 동일한 배경을 유지하고, 현재 포커스 또는 선택된 ROW만 연한 노란색으로 표시한다.
- 현재 포커스 ROW, 선택 ROW, 편집 중 ROW는 공통 CSS에서 동일한 강조색을 적용한다.
- 단독 테이블 조회 화면에서는 체크박스 선택 컬럼을 사용하지 않고, 현재 포커스 ROW를 선택 ROW로 간주한다.
- 단독 테이블 조회 화면은 셀을 바로 수정할 수 있는 `batch` 편집 방식을 기본으로 검토한다.
- 단독 테이블 조회 화면의 저장은 행별 저장 버튼이 아니라 상단 공통 `저장` 버튼으로 변경분을 일괄 저장한다.
- 단독 테이블 조회 화면의 삭제는 행별 삭제 아이콘을 표시하지 않고, 상단 공통 `삭제` 버튼으로 현재 포커스 ROW를 처리한다.
- 비밀번호 초기화처럼 행 단위 특수 기능이 필요한 경우에만 관리 컬럼에 별도 아이콘 버튼을 둔다.
- DataGrid 필터 행은 기본 표시하지 않는다. 일반 검색은 상단 검색창 또는 DataGrid SearchPanel을 사용한다.
- 단일 DataGrid 중심 화면은 그리드를 화면에 바로 노출하지 않고 공통 `grid-panel` 박스 안에 배치한다.
- `grid-panel`에는 섹션 제목을 표시하고, 테두리, 배경, 여백, 내부 그리드 높이는 공통 CSS에서 일괄 관리한다.
- 사용자 관리, 화면 관리처럼 검색창이 필요한 단일 그리드 화면은 `grid-panel--with-search`를 함께 사용해 DataGrid SearchPanel을 패널 내부에 표시한다.
- SearchPanel이 있는 그리드는 검색 영역이 본문 위에 붕 떠 보이지 않도록 공통 CSS에서 얇은 헤더바 형태로 표시하고, 검색창은 우측 정렬을 기본으로 한다.
- 권한 관리처럼 두 개 이상의 그리드를 나란히 배치하는 화면도 동일한 패널 구조를 사용해 각 그리드 영역을 명확히 분리한다.
- DataGrid는 업무 화면의 남은 영역을 채우도록 높이를 조정한다. 화면 전체를 채우는 목록 화면은 공통 클래스 `page--fill`을 사용한다.
- DataGrid는 부모 패널 영역을 넘치지 않도록 `width`, `max-width`, `height` 기준을 공통 CSS에서 관리한다.
- 컬럼 수가 많아 화면 폭을 넘는 목록은 그리드를 화면 밖으로 밀지 않고 DataGrid 내부 가로 스크롤로 이동할 수 있게 한다.
- 데이터 행 수가 많아 화면 높이를 넘는 목록은 페이지 전체 스크롤보다 DataGrid 내부 세로 스크롤을 우선 사용한다.
- 견적 목록처럼 컬럼이 많은 화면은 `Scrolling` 설정을 적용해 가로/세로 스크롤바가 명확히 보이도록 한다.
- DataGrid 페이저는 페이지 번호 앞에 `PAGE` 라벨을 표시한다.

### 12.5.2 Form 기준

- 등록/수정 화면은 DevExtreme Form을 기준으로 구성한다.
- 필수값, 길이, 숫자 범위 등 기본 검증은 DevExtreme Validator를 사용한다.
- 저장 전 백엔드에서도 동일한 검증을 수행한다.

### 12.5.3 Theme 기준

- 기본 테마는 DevExtreme Material 또는 Generic Light 계열을 사용한다.
- 색상과 폰트 변경은 DevExtreme Theme과 공통 CSS 변수를 함께 사용해 일괄 적용한다.
- 개별 화면에서 DevExtreme 기본 스타일을 과도하게 덮어쓰지 않는다.

### 12.5.4 화면 TITLE 기준

- 각 화면의 대표 TITLE은 `.page-header h2`를 기준으로 작성한다.
- TITLE 색상과 굵기는 공통 CSS에서 일괄 관리한다.
- 개별 화면에서 TITLE 색상을 직접 지정하지 않고, 공통 스타일을 통해 전체 화면에 동일하게 적용한다.
- 화면 내 섹션 제목이 추가될 경우에도 별도 제목 클래스를 정의해 공통 CSS에서 관리한다.

### 12.5.5 공통 작업창 및 버튼 기준

- PC 화면은 상단 탭 기반 다중창 작업 영역을 사용한다.
- 메뉴를 클릭하면 해당 화면이 작업창 탭으로 열리고, 이미 열린 화면은 새로 만들지 않고 기존 탭을 활성화한다.
- 작업창은 `상단 탭`, `화면 내용`, `하단 공통 버튼` 순서로 구성한다.
- 공통 버튼 영역은 화면 하단에 고정된 작업바 형태로 배치해 화면 오픈 시 항상 모든 버튼이 보이도록 한다.
- 공통 버튼 영역은 개별 화면의 배경색과 분리되도록 별도 배경색, 상단 구분선, 그림자, 버튼 테두리를 공통 CSS에서 적용한다.
- 화면 내용이 많을 때는 브라우저 전체가 스크롤되지 않도록 하고, 작업창 내용 영역 또는 DataGrid 내부에서 스크롤되도록 한다.
- 공통 버튼은 `초기화`, `조회`, `신규`, `저장`, `삭제`, `출력`, `닫기` 순서로 배치한다.
- 공통 버튼은 현재 활성 작업창에 등록된 기능만 실행한다.
- 현재 화면에서 지원하지 않는 공통 기능을 누르면 화면 내 고정 메시지가 아니라 팝업 또는 Toast 알림으로 안내한다.
- `닫기` 버튼은 현재 활성 작업창을 닫는다. 마지막 작업창은 닫히지 않도록 처리한다.
- 각 화면은 공통 버튼 기능을 직접 버튼으로 중복 배치하지 않고, 공통 액션 등록 방식으로 연결한다.
- DevExtreme 평가판 배너처럼 개발 환경에서 상단 고정 영역이 추가되는 경우에도 하단 공통 버튼이 잘리지 않도록 앱 전체 높이를 보정한다.

### 12.5.6 메시지 및 알림 기준

- 저장, 삭제, 비밀번호 초기화 등 처리 결과 메시지는 화면 상단 고정 영역에 남기지 않는다.
- 사용자에게 일시적으로 보여야 하는 안내는 DevExtreme `notify`, Toast, Popup 등 팝업형 알림으로 처리한다.
- 삭제 확인은 브라우저 기본 confirm 또는 DevExtreme 기본 영문 확인창을 사용하지 않고, 공통 Popup 형식의 한글 확인창으로 처리한다.
- 이미 동일한 등록/수정 팝업이 존재하는 업무 상세 화면은 별도 상세 팝업을 새로 만들지 않고 기존 팝업 컴포넌트를 재사용한다.
- 견적서 출력은 목록에서 선택한 견적서를 기준으로 출력 전용 미리보기 팝업을 열고, 출력 시에는 견적서 양식 영역만 인쇄되도록 처리한다.
- 로그인 실패, 비밀번호 변경 필요처럼 사용자가 즉시 조치해야 하는 메시지는 해당 팝업 또는 로그인 패널 내부에 표시할 수 있다.
- 백엔드 통신 실패 메시지는 사용자가 이해할 수 있는 문장으로 변환해 표시한다.
- 처리 중 상태가 필요한 버튼은 버튼 텍스트 또는 비활성화 상태로 표시한다.

## 13. 반응형 UI 요구사항

### 13.1 PC

- 좌측 메뉴와 넓은 작업 영역을 기본으로 사용한다.
- 견적 리스트, 상세, 등록 화면을 동시에 열 수 있는 다중창 UI를 제공한다.
- 창은 이동, 크기 조절, 최소화, 닫기 기능을 지원한다.
- 여러 견적서를 나란히 열어 비교할 수 있다.
- 리스트 화면은 테이블 중심으로 구성한다.
- 권한이 없는 메뉴와 버튼은 숨기거나 비활성화한다.

### 13.2 태블릿

- 좌측 메뉴는 접이식 메뉴로 제공한다.
- 한 번에 하나의 주요 작업 화면을 보여준다.
- 테이블은 카드형 또는 가로 스크롤 형태로 전환한다.

### 13.3 모바일

- 하단 또는 햄버거 메뉴를 사용한다.
- 견적 리스트는 카드형 목록으로 제공한다.
- 등록 화면은 단계별 입력 흐름을 고려한다.
- 다중창 기능은 사용하지 않고 단일 화면 전환 방식으로 제공한다.

## 14. PC 다중창 기능 요구사항

PC 환경에서는 다음과 같은 다중창 기능을 제공한다.

- 견적 리스트에서 견적서를 클릭하면 상세 창이 열린다.
- 신규 견적 등록 버튼 클릭 시 등록 창이 열린다.
- 복사 버튼 클릭 시 복사된 견적서 편집 창이 열린다.
- 여러 창을 동시에 열 수 있다.
- 각 창은 닫기, 최소화, 최대화 기능을 가진다.
- 현재 열린 창 목록을 작업 영역 또는 하단 바에서 확인할 수 있다.
- 동일 견적서를 중복으로 열 경우 기존 창을 활성화한다.
- 권한이 없는 화면은 창으로 열 수 없다.

## 15. DB 개발 환경

개발 시 MSSQL 데이터베이스에 접속해 프로그램을 개발한다. 실제 접속값은 로컬 `.env` 또는 서버 비밀 저장소에서만 관리한다.

| 구분 | 값 |
| --- | --- |
| DBMS | Microsoft SQL Server |
| Host | `DB_HOST` 환경 변수 |
| Port | `DB_PORT` 환경 변수 |
| User ID | `DB_USER` 환경 변수 |
| Password | `DB_PASSWORD` 환경 변수 |

### 15.1 접속 문자열 예시

```text
Server=${DB_HOST},${DB_PORT};Database=${DB_NAME};User Id=${DB_USER};Password=${DB_PASSWORD};TrustServerCertificate=True;
```

### 15.2 DB 관리 기준

- DB 테이블명은 `TB_` 접두어를 붙여 관리한다.
- 테이블명과 컬럼명은 모두 대문자 스네이크 케이스를 사용한다.
- DB 접속 정보는 개발용 기준이며, 운영 배포 시에는 환경 변수 또는 서버 보안 설정으로 분리한다.
- 프론트엔드에서 DB에 직접 접속하지 않고 백엔드 API를 통해 데이터를 조회하고 저장한다.

## 16. 기본 데이터 구조 초안

### 16.1 테이블 명명 규칙

- 모든 DB 테이블명은 앞에 `TB_` 접두어를 붙인다.
- 테이블명과 컬럼명은 모두 대문자 스네이크 케이스를 사용한다.
- 예시: `TB_USER`, `TB_ESTIMATE`, `TB_PERMISSION`
- 컬럼명 예시: `USER_ID`, `ESTIMATE_NO`, `CREATED_AT`
- 프론트엔드 타입명은 `User`, `Estimate`처럼 PascalCase를 사용한다.
- 프론트엔드 필드명은 `userId`, `estimateNo`처럼 camelCase를 사용할 수 있으나, 실제 DB 테이블명과 컬럼명은 대문자 규칙을 따른다.

### 16.2 TB_USER

| 필드 | 설명 |
| --- | --- |
| USER_ID | 사용자 고유 ID |
| LOGIN_ID | 로그인 ID |
| PASSWORD_HASH | 암호화된 비밀번호 |
| USER_NAME | 사용자명 |
| EMAIL | 이메일 |
| ROLE_CODE | 사용자 ROLE 코드 |
| USE_YN | 사용 여부 |
| PASSWORD_RESET_YN | 비밀번호 초기화 여부 |
| LAST_LOGIN_AT | 최근 로그인 일시 |
| CREATED_AT | 생성일 |
| UPDATED_AT | 수정일 |

### 16.3 TB_SCREEN

| 필드 | 설명 |
| --- | --- |
| SCREEN_ID | 화면 고유 ID |
| SCREEN_CODE | 화면 코드 |
| SCREEN_NAME | 화면명 |
| SCREEN_PATH | 화면 URL 경로 |
| SORT_ORDER | 정렬 순서 |
| USE_YN | 사용 여부 |
| DESCRIPTION | 화면 설명 |
| CREATED_AT | 생성일 |
| UPDATED_AT | 수정일 |

### 16.4 TB_PERMISSION

| 필드 | 설명 |
| --- | --- |
| PERMISSION_ID | 권한 고유 ID |
| USER_ID | 사용자 ID |
| SCREEN_ID | 화면 ID |
| READ_YN | 조회 권한 여부 |
| SAVE_YN | 저장 권한 여부 |
| DELETE_YN | 삭제 권한 여부 |
| PRINT_YN | 출력 권한 여부 |
| CREATED_AT | 생성일 |
| UPDATED_AT | 수정일 |

### 16.5 TB_ESTIMATE

| 필드 | 설명 |
| --- | --- |
| ESTIMATE_ID | 견적서 고유 ID |
| ESTIMATE_NO | 견적번호 |
| ESTIMATE_NAME | 견적서명 |
| CUSTOMER_ID | 고객 ID |
| CUSTOMER_NAME | 고객명 |
| MANAGER_ID | 담당자 ID |
| MANAGER_NAME | 담당자명 |
| ESTIMATE_DATE | 견적일 |
| STATUS | 견적 상태 |
| CONSTRUCTION_INCLUDED_YN | 구축비 포함 여부(Y/N) |
| SUBTOTAL | 공급가 합계 |
| TAX | 부가세. `공급가 합계 - 품목별 할인액 합계` 기준으로 계산 |
| DISCOUNT | 품목별 할인액 합계 |
| TOTAL | 최종 합계 |
| MEMO | 비고 |
| CREATED_BY | 생성자 ID |
| UPDATED_BY | 수정자 ID |
| CREATED_AT | 생성일 |
| UPDATED_AT | 수정일 |

### 16.6 TB_ESTIMATE_ITEM

| 필드 | 설명 |
| --- | --- |
| ESTIMATE_ITEM_ID | 품목 고유 ID |
| ESTIMATE_ID | 견적서 ID |
| ITEM_NAME | 품목명 |
| SPEC | 규격 |
| UNIT | 단위 |
| QUANTITY | 수량 |
| CONSTRUCTION_PRICE | 구축비 |
| UNIT_PRICE | 단가 |
| DISCOUNT_RATE | 품목별 할인율(%) |
| DISCOUNT_AMOUNT | 품목별 할인 금액 |
| SUPPLY_AMOUNT | 공급가 |
| TAX_AMOUNT | 품목별 할인 후 부가세 |
| TOTAL_AMOUNT | 품목별 할인 후 합계 |
| SORT_ORDER | 품목 정렬 순서 |
| CREATED_BY | 생성자 ID |
| UPDATED_BY | 수정자 ID |
| CREATED_AT | 생성일 |
| UPDATED_AT | 수정일 |

### 16.7 TB_CUSTOMER

| 필드 | 설명 |
| --- | --- |
| CUSTOMER_ID | 고객 고유 ID |
| CUSTOMER_NAME | 고객사명 |
| BUSINESS_NO | 사업자등록번호 |
| REPRESENTATIVE | 대표자 |
| PHONE | 연락처 |
| EMAIL | 이메일 |
| ADDRESS | 주소 |
| MEMO | 메모 |
| CREATED_AT | 생성일 |
| UPDATED_AT | 수정일 |

### 16.8 TB_ITEM

| 필드 | 설명 |
| --- | --- |
| ITEM_ID | 품목 고유 ID |
| ITEM_CODE | 품목 코드 |
| ITEM_NAME | 품목명 |
| SPEC | 규격 |
| UNIT | 단위 |
| CONSTRUCTION_PRICE | 구축비 |
| UNIT_PRICE | 유지보수비 |
| SORT_ORDER | 견적 품목 선택 시 표시 정렬 순서 |
| USE_YN | 사용 여부 |
| DESCRIPTION | 설명 |
| CREATED_AT | 생성일 |
| UPDATED_AT | 수정일 |

### 16.9 MSSQL 컬럼 타입 초안

아래 SQL은 초기 개발용 테이블 타입 초안이며, 실제 구현 중 업무 규칙에 따라 길이와 제약조건을 조정할 수 있다.

```sql
CREATE TABLE TB_USER (
  USER_ID BIGINT IDENTITY(1,1) PRIMARY KEY,
  LOGIN_ID NVARCHAR(50) NOT NULL UNIQUE,
  PASSWORD_HASH NVARCHAR(255) NOT NULL,
  USER_NAME NVARCHAR(50) NOT NULL,
  EMAIL NVARCHAR(100) NULL,
  ROLE_CODE NVARCHAR(10) NOT NULL,
  USE_YN NVARCHAR(1) NOT NULL DEFAULT 'Y',
  PASSWORD_RESET_YN NVARCHAR(1) NOT NULL DEFAULT 'N',
  LAST_LOGIN_AT DATETIME2 NULL,
  CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  UPDATED_AT DATETIME2 NULL
);

CREATE TABLE TB_SCREEN (
  SCREEN_ID BIGINT IDENTITY(1,1) PRIMARY KEY,
  SCREEN_CODE NVARCHAR(50) NOT NULL UNIQUE,
  SCREEN_NAME NVARCHAR(100) NOT NULL,
  SCREEN_PATH NVARCHAR(200) NOT NULL,
  SORT_ORDER INT NOT NULL DEFAULT 0,
  USE_YN NVARCHAR(1) NOT NULL DEFAULT 'Y',
  DESCRIPTION NVARCHAR(500) NULL,
  CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  UPDATED_AT DATETIME2 NULL
);

CREATE TABLE TB_PERMISSION (
  PERMISSION_ID BIGINT IDENTITY(1,1) PRIMARY KEY,
  USER_ID BIGINT NOT NULL,
  SCREEN_ID BIGINT NOT NULL,
  READ_YN NVARCHAR(1) NOT NULL DEFAULT 'N',
  SAVE_YN NVARCHAR(1) NOT NULL DEFAULT 'N',
  DELETE_YN NVARCHAR(1) NOT NULL DEFAULT 'N',
  PRINT_YN NVARCHAR(1) NOT NULL DEFAULT 'N',
  CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  UPDATED_AT DATETIME2 NULL,
  CONSTRAINT UQ_PERMISSION UNIQUE (USER_ID, SCREEN_ID)
);

CREATE TABLE TB_CUSTOMER (
  CUSTOMER_ID BIGINT IDENTITY(1,1) PRIMARY KEY,
  CUSTOMER_NAME NVARCHAR(100) NOT NULL,
  BUSINESS_NO NVARCHAR(20) NULL,
  REPRESENTATIVE NVARCHAR(50) NULL,
  PHONE NVARCHAR(30) NULL,
  EMAIL NVARCHAR(100) NULL,
  ADDRESS NVARCHAR(300) NULL,
  MEMO NVARCHAR(1000) NULL,
  CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  UPDATED_AT DATETIME2 NULL,
);

CREATE TABLE TB_ITEM (
  ITEM_ID BIGINT IDENTITY(1,1) PRIMARY KEY,
  ITEM_CODE NVARCHAR(50) NULL,
  ITEM_NAME NVARCHAR(100) NOT NULL,
  SPEC NVARCHAR(200) NULL,
  UNIT NVARCHAR(20) NULL,
  CONSTRUCTION_PRICE DECIMAL(18,2) NOT NULL DEFAULT 0,
  UNIT_PRICE DECIMAL(18,2) NOT NULL DEFAULT 0,
  SORT_ORDER INT NOT NULL DEFAULT 0,
  USE_YN NVARCHAR(1) NOT NULL DEFAULT 'Y',
  DESCRIPTION NVARCHAR(500) NULL,
  CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  UPDATED_AT DATETIME2 NULL
);

CREATE TABLE TB_ESTIMATE (
  ESTIMATE_ID BIGINT IDENTITY(1,1) PRIMARY KEY,
  ESTIMATE_NO NVARCHAR(30) NOT NULL UNIQUE,
  ESTIMATE_NAME NVARCHAR(200) NULL,
  CUSTOMER_ID BIGINT NULL,
  CUSTOMER_NAME NVARCHAR(100) NOT NULL,
  MANAGER_ID BIGINT NULL,
  MANAGER_NAME NVARCHAR(50) NULL,
  ESTIMATE_DATE DATE NOT NULL,
  STATUS NVARCHAR(20) NOT NULL,
  CONSTRUCTION_INCLUDED_YN NVARCHAR(1) NOT NULL DEFAULT 'N',
  SUBTOTAL DECIMAL(18,2) NOT NULL DEFAULT 0,
  TAX DECIMAL(18,2) NOT NULL DEFAULT 0,
  DISCOUNT DECIMAL(18,2) NOT NULL DEFAULT 0, -- 품목별 할인액 합계
  TOTAL DECIMAL(18,2) NOT NULL DEFAULT 0,
  MEMO NVARCHAR(1000) NULL,
  CREATED_BY BIGINT NOT NULL,
  UPDATED_BY BIGINT NULL,
  CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  UPDATED_AT DATETIME2 NULL
);

CREATE TABLE TB_ESTIMATE_ITEM (
  ESTIMATE_ITEM_ID BIGINT IDENTITY(1,1) PRIMARY KEY,
  ESTIMATE_ID BIGINT NOT NULL,
  ITEM_NAME NVARCHAR(100) NOT NULL,
  SPEC NVARCHAR(100) NULL,
  UNIT NVARCHAR(20) NULL,
  QUANTITY DECIMAL(18,2) NOT NULL DEFAULT 0,
  CONSTRUCTION_PRICE DECIMAL(18,2) NOT NULL DEFAULT 0,
  UNIT_PRICE DECIMAL(18,2) NOT NULL DEFAULT 0,
  DISCOUNT_RATE DECIMAL(5,2) NOT NULL DEFAULT 0,
  DISCOUNT_AMOUNT DECIMAL(18,2) NOT NULL DEFAULT 0,
  SUPPLY_AMOUNT DECIMAL(18,2) NOT NULL DEFAULT 0,
  TAX_AMOUNT DECIMAL(18,2) NOT NULL DEFAULT 0,
  TOTAL_AMOUNT DECIMAL(18,2) NOT NULL DEFAULT 0,
  SORT_ORDER INT NOT NULL ,
  CREATED_BY BIGINT NOT NULL,
  UPDATED_BY BIGINT NULL,
  CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
  UPDATED_AT DATETIME2 NULL
);
```

### 16.10 화면 초기 데이터 예시

화면은 아래와 같이 `TB_SCREEN`에 등록해 관리한다. 신규 화면이 추가되면 코드 수정뿐 아니라 `TB_SCREEN` 등록과 사용자별 권한 부여가 함께 필요하다.

```sql
INSERT INTO TB_SCREEN (SCREEN_CODE, SCREEN_NAME, SCREEN_PATH, SORT_ORDER, USE_YN, DESCRIPTION)
VALUES
  ('DASHBOARD', '대시보드', '/dashboard',  10, 'Y', '최근 견적과 요약 정보를 확인하는 화면'),
  ('ESTIMATE', '견적 관리', '/estimates',  20, 'Y', '견적서 목록, 등록, 수정, 출력 화면'),
  ('CUSTOMER', '고객 관리', '/customers',  30, 'Y', '고객사와 담당자를 관리하는 화면'),
  ('ITEM', '품목 관리', '/items',  40, 'Y', '견적 품목 마스터를 관리하는 화면'),
  ('USER', '사용자 관리', '/users',  50, 'Y', '사용자 계정을 관리하는 화면'),
  ('SCREEN', '화면 관리', '/screens',  60, 'Y', '화면 코드와 메뉴 표시 기준을 관리하는 화면'),
  ('PERMISSION', '권한 관리', '/permissions',  70, 'Y', '사용자별 화면 권한을 관리하는 화면'),
  ('SETTING', '설정', '/settings',  80, 'Y', '회사 정보와 시스템 설정을 관리하는 화면');
```

## 17. 우선 개발 범위

1. React 프로젝트 초기 세팅
2. 로그인 화면 및 인증 상태 관리
3. 권한 기반 라우팅 구조
4. 공통 CSS 및 디자인 토큰 구성
5. 기본 레이아웃 구성
6. 견적 리스트 화면
7. 견적서 등록/수정 화면
8. 견적서 복사 기능
9. PC 다중창 UI 기본 구현
10. 반응형 레이아웃 적용
11. 사용자 관리 화면
12. 권한 관리 기본 구조
13. 임시 데이터 기반 화면 동작 구현
14. 백엔드 및 데이터베이스 연동

## 18. 향후 확장 기능

- 견적서 PDF 다운로드
- 견적서 이메일 발송
- 승인 프로세스
- 견적 수정 이력 관리
- 로그인 이력 관리
- 작업 이력 감사 로그
- 엑셀 가져오기/내보내기
- 거래처별 견적 통계
- 월별/분기별 매출 예상 리포트
- 사용자 권한 세분화
- 회사 로고 및 인감 이미지 설정
- 다크 모드 또는 회사별 테마 설정

## 19. 폴더 구조 예시

```text
src/
  app/
  components/
    auth/
    layout/
    estimate/
    customer/
    item/
    user/
    permission/
    window/
  pages/
    LoginPage.tsx
    DashboardPage.tsx
    EstimateListPage.tsx
    EstimateEditorPage.tsx
    CustomerPage.tsx
    ItemPage.tsx
    UserPage.tsx
    PermissionPage.tsx
    SettingsPage.tsx
  hooks/
  stores/
    authStore.ts
    windowStore.ts
  services/
    authService.ts
    estimateService.ts
  types/
  utils/
    permission.ts
  styles/
    reset.css
    tokens.css
    global.css
    layout.css
    components.css
    responsive.css
```

## 20. 메모

- 초기 버전은 프론트엔드 중심으로 구현하고, 임시 데이터를 사용해 화면 흐름과 기능을 먼저 검증한다.
- 이후 백엔드 API와 데이터베이스를 연결해 실제 견적 데이터를 저장한다.
- PC 다중창 기능은 핵심 차별점이므로 초기 설계 단계에서 상태 관리 구조를 명확히 잡는 것이 중요하다.
- 권한 기능은 프론트엔드 표시 제어만으로 끝내지 않고 백엔드 API에서도 반드시 검증해야 한다.
- 색상과 폰트는 공통 CSS 변수로 관리해 화면별 스타일 편차를 줄인다.

## 21. 프로젝트 구조 기준

프론트엔드, 백엔드, SQL 스크립트는 하나의 저장소에서 함께 관리한다.

```text
/
  frontend/    React 애플리케이션
  backend/     Spring Boot API 서버
  sql/         MSSQL 테이블 생성, 초기 데이터, 관리자 계정 스크립트
  README.md    프로젝트 기획 및 개발 기준 문서
```

### 21.1 Frontend 기준

- React + TypeScript 기반으로 개발한다.
- 화면 UI는 DevExtreme React 컴포넌트를 기준으로 개발한다.
- API 호출은 `services` 또는 `api` 계층에서 관리한다.
- 화면 권한은 로그인 후 조회한 사용자 권한 정보를 기준으로 메뉴와 버튼에 적용한다.
- 색상, 폰트, 간격은 공통 CSS 변수로 관리한다.

### 21.2 Backend 기준

- Spring Boot 기반 REST API 서버로 개발한다.
- DB 접근은 `repository` 또는 `mapper` 계층으로 분리한다.
- 화면 권한 검증은 컨트롤러 또는 서비스 진입 지점에서 공통으로 처리한다.
- 프론트엔드는 DB에 직접 접근하지 않고 백엔드 API만 호출한다.

## 22. Spring Boot 패키지 구조 기준

```text
backend/
  src/main/java/
    com/mpls/estimate/
      EstimateApplication.java
      config/
      security/
      common/
        response/
        exception/
      auth/
        controller/
        service/
        dto/
      user/
        controller/
        service/
        repository/
        entity/
        dto/
      screen/
      permission/
      estimate/
      customer/
      item/
```

| 패키지 | 역할 |
| --- | --- |
| `config` | CORS, Web 설정, 공통 Bean 설정 |
| `security` | JWT, 인증 필터, 권한 검증 |
| `common.response` | 공통 API 응답 모델 |
| `common.exception` | 공통 예외와 에러 처리 |
| `controller` | REST API 요청과 응답 처리 |
| `service` | 업무 로직 처리 |
| `repository` | DB 조회와 저장 처리 |
| `entity` | DB 테이블 매핑 객체 |
| `dto` | 요청/응답 데이터 객체 |

## 23. 공통 API 응답 형식

모든 API는 동일한 JSON 응답 형식을 사용한다.

### 23.1 성공 응답

```json
{
  "success": true,
  "message": "처리되었습니다.",
  "data": {}
}
```

### 23.2 실패 응답

```json
{
  "success": false,
  "message": "요청을 처리할 수 없습니다.",
  "errorCode": "COMMON_001",
  "data": null
}
```

### 23.3 응답 기준

- 목록 조회 API의 `data`는 배열 또는 페이징 객체로 반환한다.
- 등록, 수정, 삭제 API는 처리 결과와 필요한 경우 변경된 데이터를 반환한다.
- 프론트엔드는 `success`, `message`, `errorCode`를 기준으로 공통 알림을 처리한다.

## 24. 에러 코드 기준

| 에러 코드 | 설명 |
| --- | --- |
| `AUTH_001` | 로그인 정보가 올바르지 않음 |
| `AUTH_002` | 인증 토큰이 없거나 만료됨 |
| `AUTH_003` | 접근 권한이 없음 |
| `USER_001` | 사용자를 찾을 수 없음 |
| `SCREEN_001` | 화면 정보를 찾을 수 없음 |
| `PERMISSION_001` | 화면 권한이 없음 |
| `ESTIMATE_001` | 견적서를 찾을 수 없음 |
| `CUSTOMER_001` | 고객 정보를 찾을 수 없음 |
| `ITEM_001` | 품목 정보를 찾을 수 없음 |
| `VALIDATION_001` | 필수 입력값 누락 또는 형식 오류 |
| `COMMON_001` | 알 수 없는 서버 오류 |

## 25. 견적번호 생성 규칙

견적번호는 시스템에서 자동 생성한다.

### 25.1 기본 형식

```text
EST-YYYYMMDD-0001
```

예시:

```text
EST-20260709-0001
```

### 25.2 생성 기준

- `EST`는 견적서 고정 접두어로 사용한다.
- `YYYYMMDD`는 견적서 생성일 기준 날짜를 사용한다.
- 마지막 4자리는 해당 날짜의 순번을 사용한다.
- 같은 날짜에 견적서가 추가될 때마다 순번을 1씩 증가시킨다.
- 견적서를 복사할 때도 새로운 견적번호를 생성한다.

## 26. 삭제 정책

업무 데이터는 기본적으로 물리 삭제보다 논리 삭제를 우선한다.

### 26.1 논리 삭제 기준

- 마스터성 데이터는 `USE_YN = 'N'`으로 처리한다.
- 화면, 사용자, 고객, 품목은 삭제 시 실제 데이터를 지우지 않고 사용 여부를 변경한다.
- 견적서는 이력 보존이 중요하므로 삭제 대신 상태값을 `취소` 또는 별도 삭제 상태로 관리하는 방식을 우선 검토한다.

### 26.2 물리 삭제 예외

- 잘못 입력된 테스트 데이터
- 아직 업무에 사용되지 않은 임시 데이터
- 관리자가 명시적으로 완전 삭제를 수행하는 경우

### 26.3 권한 기준

- 삭제 버튼은 해당 화면의 `DELETE_YN = 'Y'` 권한이 있는 사용자에게만 제공한다.
- 백엔드에서도 삭제 API 호출 시 `DELETE_YN` 권한을 검증한다.

## 27. 페이징 및 검색 기준

목록 조회 API는 공통 페이징, 검색, 정렬 파라미터를 사용한다.

### 27.1 요청 파라미터

| 파라미터 | 설명 | 기본값 |
| --- | --- | --- |
| `page` | 페이지 번호, 1부터 시작 | `1` |
| `size` | 페이지당 조회 건수 | `20` |
| `keyword` | 통합 검색어 | 없음 |
| `sort` | 정렬 컬럼 | 화면별 기본값 |
| `direction` | 정렬 방향, `ASC` 또는 `DESC` | `DESC` |

### 27.2 응답 형식

```json
{
  "success": true,
  "message": "조회되었습니다.",
  "data": {
    "items": [],
    "page": 1,
    "size": 20,
    "totalCount": 0,
    "totalPages": 0
  }
}
```

### 27.3 적용 화면

- 견적 리스트
- 고객 관리
- 품목 관리
- 사용자 관리
- 화면 관리
- 권한 관리

## 28. 날짜 및 금액 포맷 기준

### 28.1 날짜 기준

| 항목 | 형식 | 예시 |
| --- | --- | --- |
| 화면 표시용 날짜 | `YYYY-MM-DD` | `2026-07-09` |
| 화면 표시용 일시 | `YYYY-MM-DD HH:mm:ss` | `2026-07-09 15:30:00` |
| API 날짜 | ISO 또는 `YYYY-MM-DD` | `2026-07-09` |
| DB 날짜 | `DATE`, `DATETIME2` | MSSQL 타입 기준 |

### 28.2 금액 기준

- DB 금액 컬럼은 `DECIMAL(18,2)`를 사용한다.
- 화면에서는 천 단위 구분 기호를 표시한다.
- 원화 기준 화면에서는 소수점이 `.00`이면 표시하지 않을 수 있다.
- 계산은 프론트엔드 표시용 계산과 백엔드 저장용 계산을 모두 검증한다.
- 견적서 최종 저장 시 백엔드에서 공급가, 부가세, 합계를 다시 계산한다.

## 29. 상태 코드 관리 기준

견적 상태는 화면 표시명과 DB 저장 코드를 분리해 관리한다.

| 상태 코드 | 표시명 | 설명 |
| --- | --- | --- |
| `DRAFT` | 작성중 | 견적서를 작성 중인 상태 |
| `READY` | 발송대기 | 고객 발송 전 검토 상태 |
| `SENT` | 발송완료 | 고객에게 견적서를 발송한 상태 |
| `APPROVED` | 승인 | 고객이 견적을 승인한 상태 |
| `REJECTED` | 반려 | 고객이 견적을 반려한 상태 |
| `CANCELED` | 취소 | 견적이 취소된 상태 |

### 29.1 상태 관리 원칙

- DB에는 상태 코드를 저장한다.
- 화면에는 상태 코드에 매핑된 한글 표시명을 보여준다.
- 상태 변경은 권한이 있는 사용자만 수행할 수 있다.
- 상태 변경 이력 관리는 향후 확장 기능으로 검토한다.

## 30. 감사 컬럼 기준

생성자, 수정자, 생성일, 수정일은 업무 데이터 추적을 위해 공통으로 관리한다.

### 30.1 공통 감사 컬럼

| 컬럼 | 설명 |
| --- | --- |
| `CREATED_BY` | 생성자 사용자 ID |
| `UPDATED_BY` | 수정자 사용자 ID |
| `CREATED_AT` | 생성일시 |
| `UPDATED_AT` | 수정일시 |

### 30.2 적용 기준

- 견적서, 견적 품목, 고객, 품목, 사용자, 화면, 권한 테이블에 감사 컬럼 적용을 우선 검토한다.
- 이미 생성 스크립트에 감사 컬럼이 없는 테이블은 구현 전에 추가 여부를 결정한다.
- 등록 시 `CREATED_BY`, `CREATED_AT`을 저장한다.
- 수정 시 `UPDATED_BY`, `UPDATED_AT`을 저장한다.
- 시스템 초기 데이터는 생성자를 `NULL` 또는 초기 관리자 사용자 ID로 처리할 수 있다.

## 31. 빌드 및 배포 기준

프론트엔드와 백엔드는 분리해서 빌드하되, 하나의 저장소에서 함께 관리한다.

### 31.1 개발 실행 기준

| 구분 | 위치 | 명령 |
| --- | --- | --- |
| Frontend | `frontend/` | `npm install`, `npm run dev` |
| Backend | `backend/` | `./mvnw spring-boot:run` 또는 `mvn spring-boot:run` |

프론트엔드 주요 패키지:

```text
devextreme
devextreme-react
@vitejs/plugin-react
typescript
react-router-dom
@tanstack/react-query
```

개발 환경 기본 주소:

| 구분 | 주소 |
| --- | --- |
| Frontend | `http://localhost:5173` |
| Backend API | `http://localhost:8080/api` |

### 31.2 운영 빌드 기준

| 구분 | 위치 | 명령 | 결과물 |
| --- | --- | --- | --- |
| Frontend | `frontend/` | `npm run build` | `dist/` |
| Backend | `backend/` | `./mvnw clean package` 또는 `mvn clean package` | `target/*.jar` |

### 31.3 배포 기준

- 프론트엔드는 정적 파일(`dist/`)을 웹 서버에 배포한다.
- 백엔드는 Spring Boot JAR 파일을 서버에서 실행한다.
- 운영 환경의 DB 접속 정보와 JWT 비밀키는 환경 변수 또는 서버 설정으로 관리한다.
- 프론트엔드의 API 주소는 `VITE_API_BASE_URL` 환경 변수로 관리한다.
- 운영 배포 전에는 백엔드 빌드, 프론트엔드 빌드, 주요 로그인/권한/견적 등록 기능을 확인한다.

### 31.4 운영 실행 예시

```text
java -jar estimate-backend.jar
```

### 31.5 배포 전 체크리스트

- DB 연결 정보가 운영 환경 기준으로 설정되었는지 확인한다.
- 관리자 계정이 생성되어 있는지 확인한다.
- `TB_SCREEN` 초기 화면 데이터가 등록되어 있는지 확인한다.
- 관리자 계정에 전체 화면 권한이 부여되어 있는지 확인한다.
- 프론트엔드에서 백엔드 API 호출이 정상 동작하는지 확인한다.

## 32. 공통 적용 기준

본 장의 기준은 사용자 관리, 화면 관리, 권한 관리, 설정, 품목 관리, 고객 관리, 견적 관리, 대시보드 등 모든 업무 화면에 공통 적용한다.

### 32.1 공통 화면 구조

- React 기반 반응형 화면을 사용한다.
- PC에서는 여러 화면을 탭 형태의 멀티창으로 열 수 있으며, 현재 활성화된 탭을 기준으로 동작한다.
- 로그인 성공 시 기존에 열려 있던 업무 탭을 초기화하고 대시보드만 연다.
- 화면은 `페이지 제목 및 설명`, `업무 영역`, `그리드 또는 입력 패널`, `공통 하단 버튼 영역` 순서로 구성한다.
- 화면 설명은 제목 옆에 배치하고, 화면 폭이 좁아지면 다음 줄로 자연스럽게 내려간다.
- 입력 영역과 그리드는 테두리가 있는 패널 박스로 구분한다. 패널 안에 별도의 불필요한 중첩 카드를 만들지 않는다.
- 화면 전체가 가로로 깨지지 않도록 `min-width: 0`과 반응형 너비를 적용하고, 필요한 경우 업무 영역 내부에서만 스크롤한다.

### 32.2 공통 버튼 및 권한 처리

- 공통 버튼은 화면 하단에 고정된 버튼 바에서 제공한다.
- 공통 버튼은 `초기화`, `조회`, `신규`, `저장`, `삭제`, `출력`, `닫기`를 기본으로 하며 화면에서 지원하지 않는 기능은 숨기거나 비활성화한다.
- 공통 버튼 바는 업무 화면 배경과 분리된 색상과 테두리를 사용해 항상 명확하게 보이도록 한다.
- 버튼은 아이콘과 한글 명칭을 사용한다. 행 단위의 단순 명령은 아이콘 버튼을 우선 사용하고 툴팁을 제공한다.
- 저장, 삭제, 출력 등 비동기 처리는 중복 실행을 막고 처리 중 상태를 표시한다.
- 성공·오류·확인 메시지는 공통 팝업 또는 화면 중앙 메시지 컴포넌트를 사용한다. 브라우저 기본 `alert`, `confirm`은 사용하지 않는다.
- 삭제 전에는 공통 확인 팝업을 표시하고, 확인된 대상만 DB에서 삭제한다.
- 화면 버튼 표시 여부와 백엔드 API 권한 검사를 모두 적용한다. 프론트엔드에서 버튼을 숨기는 것만으로 권한 검사를 대신하지 않는다.

### 32.3 공통 테마 및 글꼴

- 색상, 글꼴, 글자 크기, 줄 간격, 비활성 항목 색상, 그리드 색상은 공통 CSS 변수로 관리한다.
- 설정 화면에서 지정한 값을 DB의 `TB_SETTING`에 저장하고, 로그인 또는 설정 변경 후 공통 테마에 반영한다.
- 견적서 출력 시에도 브라우저 캐시값이 아닌 최신 설정 정보를 다시 조회하여 회사 정보, 로고, 도장, 글꼴 및 출력값에 반영한다.
- 기본 글꼴은 무료 사용 가능한 글꼴을 우선 제공하며, 지원 목록에는 Pretendard, 맑은 고딕, Noto Sans KR, 나눔고딕, IBM Plex Sans KR, Spoqa Han Sans Neo, SUIT, Open Sans를 포함한다.
- 모든 화면과 팝업은 동일한 기본 글꼴과 기본 글자 크기를 사용한다. 제목, 버튼, 그리드 글자 크기는 설정값을 기준으로 하되 화면별 임의 지정은 최소화한다.
- 설정 화면은 데스크톱에서 한 줄에 5개 항목을 배치하고, 중간 폭에서는 3개, 모바일에서는 1개 항목으로 자동 전환한다.
- 테마 색상은 화면 디자인 설정 영역에서 관리하며 회사 정보나 세금 기본값 영역에 중복 배치하지 않는다.

### 32.4 공통 그리드 기준

- 업무 그리드는 DevExtreme DataGrid를 사용한다.
- 그리드 헤더는 내용과 구분되는 배경색을 사용하고 헤더 문자는 가운데 정렬한다.
- 행 경계선을 명확히 표시하며, 현재 선택 또는 포커스 행은 공통 선택색인 연한 노란색으로 표시한다.
- 체크박스 열 자체는 선택 여부만 표시하며, 체크되지 않은 모든 행을 노란색으로 표시하지 않는다.
- 읽기 전용 또는 수정 불가 셀은 공통 비활성 색상으로 표시한다.
- 숫자, 금액, 수량, 비율 컬럼은 오른쪽 정렬하고 날짜·문자 컬럼은 업무 성격에 맞게 정렬한다.
- 기본 페이지 행 수, 헤더 높이, 행 높이, 그리드 글자 크기, 필터 행 표시 여부, 정렬 허용 여부는 설정값으로 관리한다.
- 필터 행과 컬럼 정렬은 설정에서 허용한 화면에만 표시한다. 정렬이 필요 없는 업무 화면은 정렬 기능을 제거한다.
- 그리드 너비가 화면보다 넓어지는 경우 페이지 전체가 아닌 그리드 내부에 가로 스크롤을 표시한다. 세로 데이터도 그리드 내부에서 스크롤한다.
- 그리드 컨테이너는 부모 영역을 넘지 않도록 `width: 100%`, `min-width: 0`, 고정된 업무 영역 높이를 적용한다.
- 단독 테이블 조회 화면은 기본 수정 상태로 제공할 수 있으며, 변경 내용은 상단 또는 하단 공통 저장 버튼으로 일괄 저장한다.
- 공통 삭제 버튼이 있는 화면은 행별 삭제 버튼을 중복 제공하지 않는다. 예외적으로 상세 팝업 내부에서는 아이콘 삭제 버튼을 사용할 수 있다.
- 페이저에는 `PAGE` 표시를 사용하고, 페이지 크기와 현재 페이지는 그리드 하단에서 관리한다.

### 32.5 공통 팝업 및 입력 기준

- 팝업은 화면 중앙에 표시하고, 최대 높이를 화면 기준으로 제한한다.
- 팝업 본문은 세로 스크롤이 가능해야 하며, 저장·출력·닫기 버튼이 있는 하단 영역은 고정한다.
- 팝업 내부의 상세 그리드는 별도의 세로·가로 스크롤을 사용해 팝업 전체 레이아웃이 깨지지 않도록 한다.
- 메모 입력은 기본 2줄 높이로 제공하고, 2줄을 초과하면 입력 영역 내부 스크롤로 확인한다.
- 그리드 셀 클릭 시 포커스가 유지되어 즉시 입력할 수 있어야 한다.
- 그리드 입력 중에는 키보드 방향키로 같은 행의 좌우 컬럼 및 위아래 행을 이동할 수 있어야 한다. 브라우저 스크롤 이동과 충돌하지 않도록 편집 셀 포커스를 우선 처리한다.
- `품목 추가`는 현재 그리드 포커스 행이 있으면 해당 위치에 신규 행을 삽입하고, 포커스가 없으면 마지막 행 뒤에 추가한다.
- 신규 입력, 저장, 삭제, 출력 중에는 처리 상태와 오류 내용을 사용자가 확인할 수 있어야 한다.

### 32.6 공통 권한 기준

- 사용자 권한은 화면별 `조회`, `저장`, `삭제`, `출력` 4개 권한을 독립적으로 관리한다.
- `TB_USER.ROLE`이 `ADMIN`인 사용자는 모든 화면에 대해 조회·저장·삭제·출력 권한을 항상 부여한다.
- 관리자가 아닌 사용자는 사용자별 화면 권한 등록 데이터에 따라 적용한다.
- 권한 관리 화면은 왼쪽에 사용자 목록, 오른쪽에 화면별 권한 목록을 표시하고 사용자 선택에 따라 권한을 조회·수정한다.
- 권한이 없는 사용자는 메뉴와 화면 접근을 제한하고, 해당 공통 버튼도 숨기거나 비활성화한다.
- 권한 변경 및 저장 후에는 새 권한을 다시 조회하여 현재 세션의 메뉴와 버튼 상태에 반영한다.

### 32.7 견적 공통 업무 기준

- 견적은 마스터와 상세 품목을 하나의 등록·수정 팝업에서 함께 관리한다. 견적 목록은 등록된 마스터 내용을 조회하고 체크된 단일 견적을 기준으로 삭제·출력한다.
- 고객명은 `TB_CUSTOMER`와 연결된 선택 항목으로 관리하고, 상세 품목은 `TB_ITEM`에 등록된 사용 가능 품목에서 선택한다.
- 견적 상세 품목은 품목 관리의 정렬 순서를 기준으로 표시한다.
- 견적 복사 시 마스터와 상세 품목을 복사하되 새 견적 번호와 감사 컬럼은 새로 생성한다.
- 공급가는 구축비와 분리한다. 기본 공급가 계산은 `공급가 = 단가 - (단가 * DC(%) / 100)`이며 구축비는 공급가액 합계에 더하지 않는다.
- 하단 합계는 구축비 합계와 공급가액 합계를 별도로 표시한다. 구축비 포함 견적은 출력물에 구축비를 표시하고, 미포함 견적은 구축비 항목을 표시하지 않는다.
- 부가세는 설정된 세율과 출력 정책에 따라 별도 처리하며, 견적서 출력에서 요구하지 않는 전체 합계·할인·부가세 항목은 표시하지 않는다.
- 견적 상세에서 품목 코드가 `Z001`인 경우 규격 중심으로 표시하고, 출력 정책에 따라 품목명·단가·DC·공급가·비고를 조건부 표시한다.
- 견적 출력은 설정의 회사명, 사업자번호, 대표자명, 전화, 팩스, 주소, 이메일, 유효기간, 로고, 도장, 글꼴 및 줄 간격을 최신값으로 읽어 반영한다.
- 출력물은 인쇄 페이지 안에서 표가 넘치지 않도록 열 너비와 줄바꿈을 적용하고, 비고 내용은 셀 내부에서 줄바꿈되어 잘리지 않도록 한다.

### 32.8 데이터 저장 및 최신값 조회

- 공통 설정은 브라우저 `localStorage`만을 기준으로 삼지 않고 DB의 `TB_SETTING`을 원본으로 관리한다.
- 설정 저장 성공 후 화면은 최신 DB 값을 다시 조회하여 표시한다.
- 견적 등록·수정·복사·삭제·첨부파일 처리는 백엔드 API를 통해 DB에 반영한다.
- 화면 표시용 계산값은 백엔드에서도 재계산하여 저장 또는 응답하며, 클라이언트가 전달한 금액만 신뢰하지 않는다.
- 첨부파일은 견적 마스터와 연결해 관리하고 파일명, 크기, 저장 위치 또는 파일 키를 DB에 저장한다.
- 공통 테이블과 컬럼은 기존 설계 기준에 따라 테이블명 `TB_` 접두어와 대문자 테이블·컬럼명을 사용한다.
- 모든 등록·수정·삭제 API는 사용자 ID, 권한, 대상 키를 검증하고 공통 감사 컬럼을 기록한다.

### 32.9 공통 검증 기준

- 프론트엔드는 `npm run build`, 백엔드는 Maven 빌드가 통과해야 한다.
- 로그인, 관리자 전체 권한, 일반 사용자 화면별 권한, 설정 저장 후 즉시 반영, 견적 등록·수정·복사·삭제·출력, 첨부파일 등록을 주요 회귀 테스트로 관리한다.
- 데스크톱, 태블릿, 모바일 폭에서 페이지가 수평으로 깨지지 않는지 확인한다.
- 모든 주요 그리드에서 헤더·행·선택색·내부 스크롤·페이지 표시가 정상인지 확인한다.
- 팝업을 열고 닫는 동작, 마지막 탭 닫기 정책, 저장 중 버튼 상태, 중앙 메시지 표시를 확인한다.

## 33. 적용 완료 운영 기준

아래 기준은 현재 Spring Boot 백엔드와 React 프론트엔드에 실제 적용된 공통 보안·데이터 처리 규칙이다.

### 33.1 API 권한 검증

- 화면 버튼을 숨기거나 비활성화하는 것과 별개로 모든 업무 API에서 권한을 다시 검증한다.
- 목록·상세 조회 API는 해당 화면의 `READ_YN` 권한을 검증한다.
- 등록·수정·복사·상태 변경 API는 `SAVE_YN` 권한을 검증한다.
- 삭제 API와 첨부파일 삭제 API는 `DELETE_YN` 권한을 검증한다.
- 견적서 출력 상세 API는 `PRINT_YN` 권한을 검증한다.
- `TB_USER.ROLE = 'ADMIN'`인 사용자는 위 4개 권한을 모든 화면에서 허용한다.
- 권한이 없는 API 요청은 HTTP `403 Forbidden`과 공통 오류 응답을 반환한다.

### 33.2 트랜잭션 처리

- 견적서 마스터와 상세 품목 저장은 하나의 트랜잭션으로 처리한다.
- 저장 중 마스터 또는 상세 저장에 실패하면 전체 저장을 롤백한다.
- 사용자 정보 수정과 비밀번호 변경도 하나의 트랜잭션으로 처리한다.
- 사용자별 화면 권한 일괄 저장은 기존 권한 삭제와 신규 권한 등록을 하나의 트랜잭션으로 처리한다.
- 첨부파일 메타데이터 저장과 견적 연결 정보 저장이 함께 처리되어야 하며, 일부만 저장된 상태를 허용하지 않는다.

### 33.3 감사 로그

업무 데이터 변경 이력은 `TB_AUDIT_LOG`에 기록한다. 공통 인터셉터가 성공한 등록·수정·삭제 API를 감지해 자동 기록한다.

| 컬럼명 | 설명 |
| --- | --- |
| `AUDIT_LOG_ID` | 감사 로그 일련번호 |
| `USER_ID` | 작업 사용자 ID |
| `LOGIN_ID` | 작업 당시 로그인 ID |
| `ACTION_CODE` | 작업 코드 예: `ESTIMATES_CREATE`, `USERS_UPDATE` |
| `SCREEN_PATH` | 업무 화면 경로 |
| `TARGET_ID` | 변경 대상 ID |
| `DETAIL` | 추가 작업 설명 |
| `CREATED_AT` | 작업 일시 |

- 인증 로그인·로그아웃 및 헬스체크 API는 업무 감사 로그 대상에서 제외한다.
- 감사 로그는 사용자, 작업 종류, 화면, 대상 ID, 작업 일시를 기준으로 추적할 수 있어야 한다.
- `TB_AUDIT_LOG`가 없는 환경에서는 애플리케이션 시작 시 생성·보정한다.

### 33.4 동시 수정 방지

- `TB_ESTIMATE.VERSION_NO`를 견적서의 낙관적 잠금 버전으로 사용한다.
- 신규 견적서는 `VERSION_NO = 1`로 시작한다.
- 견적서 수정 시 화면에서 조회한 `VERSION_NO`를 함께 전송한다.
- 수정 성공 시 `VERSION_NO`를 1 증가시킨다.
- 전송된 버전과 DB 버전이 다르면 저장하지 않고 HTTP `409 Conflict`를 반환한다.
- 동시 수정 오류 메시지는 “다른 사용자가 먼저 수정했습니다. 최신 내용을 다시 조회한 후 저장하세요.”로 안내한다.
- 프론트엔드는 동시 수정 오류 발생 시 현재 입력값을 임의로 덮어쓰지 않고 사용자에게 재조회 여부를 안내한다.

### 33.5 공통 오류 코드

| 오류 코드 | HTTP 상태 | 설명 |
| --- | --- | --- |
| `AUTH_003` | `403` | 화면 또는 기능 권한 없음 |
| `CONCURRENCY_001` | `409` | 다른 사용자가 먼저 수정함 |

### 33.6 DB 스키마 변경 및 마이그레이션 기준

- 운영 환경에서 애플리케이션 시작 시 테이블 또는 컬럼을 자동 생성하거나 변경하지 않는다.
- 모든 스키마 변경은 버전형 마이그레이션 SQL로 관리하고, 적용 이력과 적용 순서를 남긴다.
- 마이그레이션 적용 전 백업, 대상 환경 확인, 롤백 절차를 검증한다.
- 모든 신규 테이블과 컬럼은 `TB_` 접두어 및 대문자 명명 규칙을 따른다.

## 34. 실제 운영 필수 기준

### 34.1 문서 및 소스 인코딩

- 모든 텍스트 파일은 UTF-8 기준으로 읽고 작성한다.
- 새로 생성하거나 수정한 텍스트 파일은 UTF-8 no BOM으로 저장한다.
- Markdown, SQL, Java, TypeScript/TSX, JSON, YAML 파일은 위 인코딩 기준을 따른다.
- 한글 주석, 문자열, 문서 내용이 깨져 보이면 작업 전에 인코딩 문제를 먼저 확인한다.
- 인코딩 변환은 대상 파일을 백업한 후 수행한다.

### 34.2 인증과 비밀정보

- 개발용 임시 토큰 또는 우회 인증은 개발 환경에서만 제한적으로 사용하며 운영 배포에서는 금지한다.
- 비밀번호는 BCrypt 등 단방향 해시로 저장하고, 토큰 또는 세션의 만료·갱신·로그아웃 정책을 적용한다.
- 프론트엔드 화면 권한 제어와 별개로 모든 백엔드 API에서 로그인 사용자와 조회·저장·삭제·출력 권한을 검증한다.
- DB 접속정보, JWT 서명키, 파일 저장 경로 등 비밀정보는 환경변수 또는 별도 비밀 저장소로 관리하고 저장소에 커밋하지 않는다.

### 34.3 논리 삭제 및 데이터 보존

- 업무 데이터의 삭제는 기본적으로 논리 삭제로 처리한다.
- 논리 삭제 대상 테이블은 `DELETE_YN`, `DELETED_BY`, `DELETED_AT` 컬럼을 사용한다.
- 목록, 검색, 대시보드, 출력, 집계 API는 기본적으로 `DELETE_YN = 'N'` 데이터만 조회한다.
- 복구 기능이 필요한 업무는 복구 권한, 복구 이력, 복구 후 검증 기준을 별도로 정의한다.

### 34.4 첨부파일 운영 기준

- 파일 크기, 확장자, MIME 타입, 허용 개수 제한을 서버에서 검증한다.
- 실제 저장 파일명은 충돌하지 않는 식별자로 생성하고 원본 파일명은 메타데이터로 관리한다.
- 다운로드 API는 로그인과 해당 견적 조회 권한을 검증하며 `Content-Disposition`과 콘텐츠 타입을 안전하게 설정한다.
- 파일 저장과 DB 메타데이터 저장은 실패 시 정리 또는 보상 처리가 가능하도록 설계한다.
- 첨부파일 저장소와 메타데이터는 정기 백업 및 복구 점검 대상에 포함한다.

### 34.5 오류 처리 및 운영 모니터링

- 모든 API 오류는 공통 응답 형식과 오류 코드를 사용하며, 내부 예외 메시지와 DB 접속정보는 사용자 화면에 노출하지 않는다.
- 서버 로그에는 요청 식별자, 사용자 ID, 화면 또는 API 경로, 오류 코드, 원인 예외를 남긴다.
- 헬스 체크는 애플리케이션과 MSSQL 연결 상태를 구분하여 확인한다.
- 운영 오류와 반복 실패는 원인 분석 후 재현 절차와 수정 이력을 남긴다.

### 34.6 모바일 및 반응형 수용 기준

- 모바일에서는 단일 화면 흐름을 우선하고, PC 다중 탭과 복잡한 그리드는 화면 폭에 맞춰 축소 또는 내부 스크롤로 처리한다.
- 데이터 그리드는 작은 화면에서 컬럼 우선순위를 적용하고 가로 스크롤은 그리드 내부에만 표시한다.
- 팝업은 본문 영역만 스크롤하며 저장·출력·닫기 같은 동작 영역은 항상 보이도록 고정한다.
- 주요 화면은 데스크톱, 태블릿, 모바일 폭에서 버튼 접근성, 텍스트 잘림, 가로 넘침, 팝업 동작을 확인한다.

### 34.7 견적서 출력 검증 기준

- 출력물은 A4 인쇄 CSS와 `@page` 규칙을 적용하고, 브라우저 인쇄 시 머리글·바닥글 설정 영향을 검토한다.
- 출력 시점에 최신 회사 설정과 로고 정보를 조회하여 적용한다.
- 대표 견적 데이터와 장문 규격·비고·첨부파일이 포함된 견적 데이터를 기준으로 인쇄 미리보기와 PDF 저장을 확인한다.

### 34.8 테스트 및 배포 기준

- 배포 전 `npm run build`와 `mvn clean package`를 수행한다.
- API 권한 거부, MSSQL Repository SQL, 마스터·상세 동시 저장, 논리 삭제, 첨부파일 업로드·다운로드를 자동 또는 통합 테스트로 검증한다.
- 로그인, 회원가입 승인, 비밀번호 초기화, 화면별 버튼 권한, 견적 복사·출력, 설정 저장을 E2E 회귀 테스트 항목으로 관리한다.
- 배포 전 DB 백업, 마이그레이션 적용, 헬스 체크, 롤백 절차를 확인한다.
