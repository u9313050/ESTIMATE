# SQL 작성 공통 규칙

## 적용 범위

이 규칙은 MSSQL용 `SELECT`, `INSERT`, `UPDATE`, `DELETE`, 저장 프로시저 및 Repository SQL에 공통 적용한다.

## 기본 원칙

- 모든 텍스트 파일은 UTF-8 기준으로 읽고 작성하며, 새로 생성하거나 수정한 파일은 UTF-8 no BOM으로 저장한다.
- 한글 주석, 문자열, 문서 내용이 깨져 보이면 SQL 수정 전에 파일 인코딩을 먼저 확인한다.
- 테이블명과 컬럼명은 대문자로 작성한다.
- 컬럼, 값, 조건, 수정 항목은 한 줄에 하나씩 작성한다.
- 두 번째 항목부터 쉼표를 행의 앞부분에 작성하고, 모든 쉼표 위치를 세로로 맞춘다.
- `INSERT`의 컬럼 목록과 `VALUES` 목록은 동일한 순서와 줄 구성을 유지한다.
- SQL 키워드는 대문자로 작성한다.
- 신규 업무 SQL의 테이블명은 `TB_` 접두어를 사용하고, 테이블명과 컬럼명은 대문자로 작성한다.
- SQL 문자열 결합 대신 바인딩 파라미터를 사용하며, 사용자 입력값을 SQL 문자열에 직접 포함하지 않는다.
- 동적 SQL은 공백과 줄바꿈을 명확히 포함하고, 실행 전 완성된 SQL과 파라미터를 로그로 추적할 수 있어야 한다.
- 명시적 트랜잭션이 필요한 업무는 실패 시 롤백 기준을 함께 작성한다.
- `MERGE`는 동시성 문제를 피하기 위해 신규 SQL에서 사용하지 않는다.

## INSERT 작성 방식

```sql
INSERT INTO TB_ESTIMATE(
       ESTIMATE_ID
      ,BK_NO
      ,BK_SEQ
)
VALUES(
       @V_ESTIMATE_ID
      ,@V_BK_NO
      ,CONVERT(INT,@V_BK_SEQ)
);
```

## SELECT 작성 방식

```sql
SELECT A.BL_NO
      ,A.BK_NO
      ,A.BK_SEQ
  FROM TB_ESTIMATE A
WHERE  ESTIMATE_ID = @P_ESTIMATE_ID;
```

## UPDATE 작성 방식

```sql
UPDATE TB_ESTIMATE
   SET BL_NO = @V_BL_NO
      ,BK_NO = @V_BK_NO
      ,BK_SEQ = CONVERT(INT,@V_BK_SEQ)
WHERE  ESTIMATE_ID = @P_ESTIMATE_ID;
```

## DELETE 작성 방식

```sql
DELETE FROM TB_ESTIMATE
WHERE  ESTIMATE_ID = @P_ESTIMATE_ID;
```

## 논리 삭제 작성 방식

업무 데이터는 물리 삭제 대신 논리 삭제를 기본으로 사용한다.

```sql
UPDATE TB_ESTIMATE
   SET DELETE_YN = 'Y'
      ,DELETED_BY = @P_USER_ID
      ,DELETED_AT = SYSDATETIME()
 WHERE ESTIMATE_ID = @P_ESTIMATE_ID
   AND DELETE_YN = 'N';
```

- 조회 SQL은 논리 삭제 데이터가 포함되지 않도록 기본 조건으로 `DELETE_YN = 'N'`을 사용한다.
- 물리 삭제는 보존기간 만료, 개인정보 파기 등 별도 승인 절차가 있는 경우에만 사용한다.

## 무결성 및 성능 기준

- 기본키, 외래키, 고유 제약조건, NOT NULL 조건은 DB 스키마에서 명시한다.
- 자주 조회하는 조건, 조인 키, 정렬 키는 실행 계획을 확인하여 인덱스를 설계한다.
- 날짜 범위 검색에는 컬럼 함수 적용을 피하고 시작·종료 조건을 명시한다.
- 대량 변경 SQL은 대상 행 수와 잠금 영향, 실행 시간을 확인한 뒤 적용한다.

## 마이그레이션 SQL 기준

- 스키마 변경 SQL은 버전형 파일로 관리한다. 예: `V001__CREATE_TB_ESTIMATE.sql`
- 마이그레이션 파일은 UTF-8로 저장하며 적용 순서, 변경 목적, 롤백 방법을 기록한다.
- 운영 환경에서 애플리케이션 시작 시 DDL을 자동 실행하지 않는다.

## 유지보수 규칙

- 컬럼 또는 값을 추가할 때 기존 행에 병합하지 않고 새 줄에 추가한다.
- 추가 행은 항상 앞 쉼표 방식으로 작성하여 기존 줄맞춤을 유지한다.
- 컬럼과 값의 순서를 임의로 다르게 작성하지 않는다.
- SQL을 수정하거나 신규 작성할 때는 본 문서의 형식을 항상 적용한다.
