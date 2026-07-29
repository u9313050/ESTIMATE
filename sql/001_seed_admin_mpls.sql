/*
  MPLS 초기 관리자 계정 생성 스크립트

  README.md의 최신 TB_USER / TB_SCREEN / TB_PERMISSION 정의 기준으로 작성한다.

  - TB_USER에 LOGIN_ID = MPLS 사용자를 생성 또는 갱신한다.
  - ROLE_CODE = ADMIN 으로 등록한다.
  - TB_SCREEN에 등록된 모든 사용 화면(USE_YN = 'Y')에 대해
    TB_PERMISSION에 조회/저장/삭제/출력 권한을 모두 'Y'로 부여한다.
  - 초기 개발 계정은 ID = MPLS, PW = MPLS 로 생성한다.
  - PASSWORD_HASH 컬럼에는 개발 초기용으로 MPLS 값을 그대로 넣는다.
  - Spring Boot 인증 구현에서 PasswordEncoder를 적용하면 BCrypt 해시 값으로 교체한다.
*/

DECLARE @LOGIN_ID NVARCHAR(50) = N'MPLS';
DECLARE @PASSWORD_HASH NVARCHAR(255) = N'MPLS';
DECLARE @USER_NAME NVARCHAR(50) = N'MPLS 관리자';
DECLARE @EMAIL NVARCHAR(100) = NULL;
DECLARE @ROLE_CODE NVARCHAR(10) = N'ADMIN';
DECLARE @USER_ID BIGINT;

IF EXISTS (
    SELECT 1
      FROM TB_USER
     WHERE LOGIN_ID = @LOGIN_ID
)
BEGIN
    UPDATE TB_USER
       SET PASSWORD_HASH = @PASSWORD_HASH
          ,USER_NAME = @USER_NAME
          ,EMAIL = @EMAIL
          ,ROLE_CODE = @ROLE_CODE
          ,USE_YN = N'Y'
          ,UPDATED_AT = SYSDATETIME()
     WHERE LOGIN_ID = @LOGIN_ID;
END
ELSE
BEGIN
    INSERT INTO TB_USER(
           LOGIN_ID
          ,PASSWORD_HASH
          ,USER_NAME
          ,EMAIL
          ,ROLE_CODE
          ,USE_YN
          ,LAST_LOGIN_AT
          ,CREATED_AT
          ,UPDATED_AT
    )
    VALUES(
           @LOGIN_ID
          ,@PASSWORD_HASH
          ,@USER_NAME
          ,@EMAIL
          ,@ROLE_CODE
          ,N'Y'
          ,NULL
          ,SYSDATETIME()
          ,NULL
    );
END

SELECT @USER_ID = USER_ID
  FROM TB_USER
 WHERE LOGIN_ID = @LOGIN_ID;

MERGE TB_PERMISSION AS TARGET
USING(
    SELECT @USER_ID AS USER_ID
          ,SCREEN_ID
      FROM TB_SCREEN
     WHERE USE_YN = N'Y'
) AS SOURCE
   ON TARGET.USER_ID = SOURCE.USER_ID
  AND TARGET.SCREEN_ID = SOURCE.SCREEN_ID
WHEN MATCHED THEN
    UPDATE
       SET READ_YN = N'Y'
          ,SAVE_YN = N'Y'
          ,DELETE_YN = N'Y'
          ,PRINT_YN = N'Y'
          ,UPDATED_AT = SYSDATETIME()
WHEN NOT MATCHED THEN
    INSERT(
           USER_ID
          ,SCREEN_ID
          ,READ_YN
          ,SAVE_YN
          ,DELETE_YN
          ,PRINT_YN
          ,CREATED_AT
          ,UPDATED_AT
    )
    VALUES(
           SOURCE.USER_ID
          ,SOURCE.SCREEN_ID
          ,N'Y'
          ,N'Y'
          ,N'Y'
          ,N'Y'
          ,SYSDATETIME()
          ,NULL
    );
