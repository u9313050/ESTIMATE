package com.mpls.estimate.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(prefix = "app.schema", name = "initialize", havingValue = "true")
public class SchemaInitializer implements ApplicationRunner {

    private final JdbcTemplate jdbcTemplate;

    public SchemaInitializer(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        createUserTable();
        createScreenTable();
        createPermissionTable();
        createCustomerTable();
        createItemTable();
        createEstimateTable();
        createEstimateItemTable();
        createEstimateFileTable();
        createSettingTable();
        createAuditLogTable();
        addCustomerMissingColumns();
        addItemMissingColumns();
        addEstimateMissingColumns();
        addPasswordResetColumn();
        seedScreens();
    }

    private void createUserTable() {
        jdbcTemplate.execute(
                ""
                        + "IF OBJECT_ID('dbo.TB_USER', 'U') IS NULL "
                        + "BEGIN "
                        + "CREATE TABLE dbo.TB_USER ("
                        + "USER_ID BIGINT IDENTITY(1,1) PRIMARY KEY, "
                        + "LOGIN_ID NVARCHAR(50) NOT NULL UNIQUE, "
                        + "PASSWORD_HASH NVARCHAR(255) NOT NULL, "
                        + "USER_NAME NVARCHAR(50) NOT NULL, "
                        + "EMAIL NVARCHAR(100) NULL, "
                        + "ROLE_CODE NVARCHAR(10) NOT NULL, "
                        + "USE_YN NVARCHAR(1) NOT NULL DEFAULT 'Y', "
                        + "PASSWORD_RESET_YN NVARCHAR(1) NOT NULL DEFAULT 'N', "
                        + "LAST_LOGIN_AT DATETIME2 NULL, "
                        + "CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME(), "
                        + "UPDATED_AT DATETIME2 NULL"
                        + ") "
                        + "END"
        );
    }

    private void addPasswordResetColumn() {
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_USER', 'PASSWORD_RESET_YN') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_USER ADD PASSWORD_RESET_YN NVARCHAR(1) NOT NULL DEFAULT 'N' "
                        + "END"
        );
    }

    private void createScreenTable() {
        jdbcTemplate.execute(
                ""
                        + "IF OBJECT_ID('dbo.TB_SCREEN', 'U') IS NULL "
                        + "BEGIN "
                        + "CREATE TABLE dbo.TB_SCREEN ("
                        + "SCREEN_ID BIGINT IDENTITY(1,1) PRIMARY KEY, "
                        + "SCREEN_CODE NVARCHAR(50) NOT NULL UNIQUE, "
                        + "SCREEN_NAME NVARCHAR(100) NOT NULL, "
                        + "SCREEN_PATH NVARCHAR(200) NOT NULL, "
                        + "SORT_ORDER INT NOT NULL DEFAULT 0, "
                        + "USE_YN NVARCHAR(1) NOT NULL DEFAULT 'Y', "
                        + "DESCRIPTION NVARCHAR(500) NULL, "
                        + "CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME(), "
                        + "UPDATED_AT DATETIME2 NULL"
                        + ") "
                        + "END"
        );
    }

    private void seedScreens() {
        jdbcTemplate.execute(
                String.join("\n",
                        "IF NOT EXISTS (SELECT 1 FROM dbo.TB_SCREEN WHERE SCREEN_CODE = 'DASHBOARD')",
                        "BEGIN",
                        "    INSERT INTO dbo.TB_SCREEN(",
                        "           SCREEN_CODE",
                        "          ,SCREEN_NAME",
                        "          ,SCREEN_PATH",
                        "          ,SORT_ORDER",
                        "          ,USE_YN",
                        "          ,DESCRIPTION",
                        "    )",
                        "    VALUES",
                        "           ('DASHBOARD', N'대시보드', '/dashboard', 10, 'Y', N'최근 견적과 요약 정보를 확인하는 화면')",
                        "          ,('ESTIMATE', N'견적 관리', '/estimates', 20, 'Y', N'견적서 목록, 등록, 수정, 출력 화면')",
                        "          ,('CUSTOMER', N'고객 관리', '/customers', 30, 'Y', N'고객사와 담당자를 관리하는 화면')",
                        "          ,('ITEM', N'품목 관리', '/items', 40, 'Y', N'견적 품목 마스터를 관리하는 화면')",
                        "          ,('USER', N'사용자 관리', '/users', 50, 'Y', N'사용자 계정을 관리하는 화면')",
                        "          ,('SCREEN', N'화면 관리', '/screens', 60, 'Y', N'화면 코드와 메뉴 표시 기준을 관리하는 화면')",
                        "          ,('PERMISSION', N'권한 관리', '/permissions', 70, 'Y', N'사용자별 화면 권한을 관리하는 화면')",
                        "          ,('SETTING', N'설정', '/settings', 80, 'Y', N'회사 정보와 시스템 설정을 관리하는 화면');",
                        "END"
                )
        );
    }

    private void createPermissionTable() {
        jdbcTemplate.execute(
                ""
                        + "IF OBJECT_ID('dbo.TB_PERMISSION', 'U') IS NULL "
                        + "BEGIN "
                        + "CREATE TABLE dbo.TB_PERMISSION ("
                        + "PERMISSION_ID BIGINT IDENTITY(1,1) PRIMARY KEY, "
                        + "USER_ID BIGINT NOT NULL, "
                        + "SCREEN_ID BIGINT NOT NULL, "
                        + "READ_YN NVARCHAR(1) NOT NULL DEFAULT 'N', "
                        + "SAVE_YN NVARCHAR(1) NOT NULL DEFAULT 'N', "
                        + "DELETE_YN NVARCHAR(1) NOT NULL DEFAULT 'N', "
                        + "PRINT_YN NVARCHAR(1) NOT NULL DEFAULT 'N', "
                        + "CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME(), "
                        + "UPDATED_AT DATETIME2 NULL, "
                        + "CONSTRAINT UQ_PERMISSION UNIQUE (USER_ID, SCREEN_ID)"
                        + ") "
                        + "END"
        );
    }

    private void createItemTable() {
        jdbcTemplate.execute(
                ""
                        + "IF OBJECT_ID('dbo.TB_ITEM', 'U') IS NULL "
                        + "BEGIN "
                        + "CREATE TABLE dbo.TB_ITEM ("
                        + "ITEM_ID BIGINT IDENTITY(1,1) PRIMARY KEY, "
                        + "ITEM_CODE NVARCHAR(50) NULL, "
                        + "ITEM_NAME NVARCHAR(100) NOT NULL, "
                        + "SPEC NVARCHAR(200) NULL, "
                        + "UNIT NVARCHAR(20) NULL, "
                        + "CONSTRUCTION_PRICE DECIMAL(18,2) NOT NULL DEFAULT 0, "
                        + "UNIT_PRICE DECIMAL(18,2) NOT NULL DEFAULT 0, "
                        + "SORT_ORDER INT NOT NULL DEFAULT 0, "
                        + "USE_YN NVARCHAR(1) NOT NULL DEFAULT 'Y', "
                        + "DESCRIPTION NVARCHAR(500) NULL, "
                        + "CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME(), "
                        + "UPDATED_AT DATETIME2 NULL"
                        + ") "
                        + "END"
        );
    }

    private void createCustomerTable() {
        jdbcTemplate.execute(
                ""
                        + "IF OBJECT_ID('dbo.TB_CUSTOMER', 'U') IS NULL "
                        + "BEGIN "
                        + "CREATE TABLE dbo.TB_CUSTOMER ("
                        + "CUSTOMER_ID BIGINT IDENTITY(1,1) PRIMARY KEY, "
                        + "CUSTOMER_NAME NVARCHAR(100) NOT NULL, "
                        + "BUSINESS_NO NVARCHAR(30) NULL, "
                        + "REPRESENTATIVE NVARCHAR(50) NULL, "
                        + "PHONE NVARCHAR(50) NULL, "
                        + "EMAIL NVARCHAR(100) NULL, "
                        + "ADDRESS NVARCHAR(300) NULL, "
                        + "USE_YN NVARCHAR(1) NOT NULL DEFAULT 'Y', "
                        + "MEMO NVARCHAR(500) NULL, "
                        + "CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME(), "
                        + "UPDATED_AT DATETIME2 NULL"
                        + ") "
                        + "END"
        );
    }

    private void addCustomerMissingColumns() {
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_CUSTOMER', 'BUSINESS_NO') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_CUSTOMER ADD BUSINESS_NO NVARCHAR(30) NULL "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_CUSTOMER', 'REPRESENTATIVE') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_CUSTOMER ADD REPRESENTATIVE NVARCHAR(50) NULL "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_CUSTOMER', 'PHONE') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_CUSTOMER ADD PHONE NVARCHAR(50) NULL "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_CUSTOMER', 'EMAIL') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_CUSTOMER ADD EMAIL NVARCHAR(100) NULL "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_CUSTOMER', 'ADDRESS') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_CUSTOMER ADD ADDRESS NVARCHAR(300) NULL "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_CUSTOMER', 'USE_YN') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_CUSTOMER ADD USE_YN NVARCHAR(1) NOT NULL DEFAULT 'Y' "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_CUSTOMER', 'MEMO') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_CUSTOMER ADD MEMO NVARCHAR(500) NULL "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_CUSTOMER', 'CREATED_AT') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_CUSTOMER ADD CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME() "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_CUSTOMER', 'UPDATED_AT') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_CUSTOMER ADD UPDATED_AT DATETIME2 NULL "
                        + "END"
        );
    }

    private void addItemMissingColumns() {
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_ITEM', 'ITEM_CODE') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_ITEM ADD ITEM_CODE NVARCHAR(50) NULL "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_ITEM', 'SPEC') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_ITEM ADD SPEC NVARCHAR(200) NULL "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_ITEM', 'UNIT') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_ITEM ADD UNIT NVARCHAR(20) NULL "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_ITEM', 'UNIT_PRICE') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_ITEM ADD UNIT_PRICE DECIMAL(18,2) NOT NULL DEFAULT 0 "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_ITEM', 'CONSTRUCTION_PRICE') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_ITEM ADD CONSTRUCTION_PRICE DECIMAL(18,2) NOT NULL DEFAULT 0 "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_ITEM', 'USE_YN') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_ITEM ADD USE_YN NVARCHAR(1) NOT NULL DEFAULT 'Y' "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_ITEM', 'SORT_ORDER') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_ITEM ADD SORT_ORDER INT NOT NULL DEFAULT 0 "
                        + "END"
        );
        jdbcTemplate.execute(
                String.join("\n",
        "UPDATE dbo.TB_ITEM",
        "   SET SORT_ORDER = ITEM_ID * 10",
        " WHERE SORT_ORDER = 0"
        )
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_ITEM', 'DESCRIPTION') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_ITEM ADD DESCRIPTION NVARCHAR(500) NULL "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_ITEM', 'CREATED_AT') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_ITEM ADD CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME() "
                        + "END"
        );
        jdbcTemplate.execute(
                ""
                        + "IF COL_LENGTH('dbo.TB_ITEM', 'UPDATED_AT') IS NULL "
                        + "BEGIN "
                        + "ALTER TABLE dbo.TB_ITEM ADD UPDATED_AT DATETIME2 NULL "
                        + "END"
        );
    }

    private void createEstimateTable() {
        jdbcTemplate.execute(
                ""
                        + "IF OBJECT_ID('dbo.TB_ESTIMATE', 'U') IS NULL "
                        + "BEGIN "
                        + "CREATE TABLE dbo.TB_ESTIMATE ("
                        + "ESTIMATE_ID BIGINT IDENTITY(1,1) PRIMARY KEY, "
                        + "ESTIMATE_NO NVARCHAR(50) NOT NULL UNIQUE, "
                        + "ESTIMATE_NAME NVARCHAR(200) NULL, "
                        + "CUSTOMER_ID BIGINT NULL, "
                        + "CUSTOMER_NAME NVARCHAR(100) NOT NULL, "
                        + "MANAGER_NAME NVARCHAR(50) NULL, "
                        + "ESTIMATE_DATE DATE NOT NULL, "
                        + "STATUS NVARCHAR(20) NOT NULL DEFAULT 'DRAFT', "
                        + "DELETE_YN NVARCHAR(1) NOT NULL DEFAULT 'N', "
                        + "DELETED_BY NVARCHAR(50) NULL, "
                        + "DELETED_AT DATETIME2 NULL, "
                        + "CONSTRUCTION_INCLUDED_YN NVARCHAR(1) NOT NULL DEFAULT 'N', "
                        + "CONSTRUCTION_DISCOUNT_AMOUNT DECIMAL(18,2) NOT NULL DEFAULT 0, "
                        + "SUBTOTAL DECIMAL(18,2) NOT NULL DEFAULT 0, "
                        + "TAX DECIMAL(18,2) NOT NULL DEFAULT 0, "
                        + "DISCOUNT DECIMAL(18,2) NOT NULL DEFAULT 0, "
                        + "TOTAL DECIMAL(18,2) NOT NULL DEFAULT 0, "
                        + "MEMO NVARCHAR(500) NULL, "
                        + "CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME(), "
                        + "UPDATED_AT DATETIME2 NULL"
                        + ") "
                        + "END"
        );
    }

    private void createEstimateItemTable() {
        jdbcTemplate.execute(
                ""
                        + "IF OBJECT_ID('dbo.TB_ESTIMATE_ITEM', 'U') IS NULL "
                        + "BEGIN "
                        + "CREATE TABLE dbo.TB_ESTIMATE_ITEM ("
                        + "ESTIMATE_ITEM_ID BIGINT IDENTITY(1,1) PRIMARY KEY, "
                        + "ESTIMATE_ID BIGINT NOT NULL, "
                        + "ITEM_NAME NVARCHAR(100) NOT NULL, "
                        + "SPEC NVARCHAR(200) NULL, "
                        + "UNIT NVARCHAR(20) NULL, "
                        + "QUANTITY DECIMAL(18,2) NOT NULL DEFAULT 0, "
                        + "CONSTRUCTION_PRICE DECIMAL(18,2) NOT NULL DEFAULT 0, "
                        + "UNIT_PRICE DECIMAL(18,2) NOT NULL DEFAULT 0, "
                        + "DISCOUNT_RATE DECIMAL(5,2) NOT NULL DEFAULT 0, "
                        + "DISCOUNT_AMOUNT DECIMAL(18,2) NOT NULL DEFAULT 0, "
                        + "SUPPLY_AMOUNT DECIMAL(18,2) NOT NULL DEFAULT 0, "
                        + "TAX_AMOUNT DECIMAL(18,2) NOT NULL DEFAULT 0, "
                        + "TOTAL_AMOUNT DECIMAL(18,2) NOT NULL DEFAULT 0, "
                        + "SORT_ORDER INT NOT NULL DEFAULT 0, "
                        + "REMARK NVARCHAR(500) NULL, "
                        + "CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME(), "
                        + "UPDATED_AT DATETIME2 NULL"
                        + ") "
                        + "END"
        );
    }

    private void createEstimateFileTable() {
        jdbcTemplate.execute(
                ""
                        + "IF OBJECT_ID('dbo.TB_ESTIMATE_FILE', 'U') IS NULL "
                        + "BEGIN "
                        + "CREATE TABLE dbo.TB_ESTIMATE_FILE ("
                        + "FILE_ID BIGINT IDENTITY(1,1) PRIMARY KEY, "
                        + "ESTIMATE_ID BIGINT NOT NULL, "
                        + "ORIGINAL_FILE_NAME NVARCHAR(255) NOT NULL, "
                        + "STORED_FILE_NAME NVARCHAR(255) NOT NULL, "
                        + "FILE_PATH NVARCHAR(500) NOT NULL, "
                        + "CONTENT_TYPE NVARCHAR(100) NULL, "
                        + "FILE_SIZE BIGINT NOT NULL DEFAULT 0, "
                        + "CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME()"
                        + ") "
                        + "END"
        );
    }

    private void createSettingTable() {
        jdbcTemplate.execute(
                ""
                        + "IF OBJECT_ID('dbo.TB_SETTING', 'U') IS NULL "
                        + "BEGIN "
                        + "CREATE TABLE dbo.TB_SETTING ("
                        + "SETTING_KEY NVARCHAR(100) NOT NULL PRIMARY KEY, "
                        + "SETTING_VALUE NVARCHAR(MAX) NULL, "
                        + "UPDATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME()"
                        + ") "
                        + "END"
        );
    }

    private void addEstimateMissingColumns() {
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'VERSION_NO') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD VERSION_NO INT NOT NULL DEFAULT 1 END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'ESTIMATE_NAME') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD ESTIMATE_NAME NVARCHAR(200) NULL END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'MANAGER_NAME') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD MANAGER_NAME NVARCHAR(50) NULL END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'SUBTOTAL') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD SUBTOTAL DECIMAL(18,2) NOT NULL DEFAULT 0 END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'TAX') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD TAX DECIMAL(18,2) NOT NULL DEFAULT 0 END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'DISCOUNT') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD DISCOUNT DECIMAL(18,2) NOT NULL DEFAULT 0 END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'TOTAL') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD TOTAL DECIMAL(18,2) NOT NULL DEFAULT 0 END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'MEMO') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD MEMO NVARCHAR(500) NULL END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'CREATED_AT') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME() END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'UPDATED_AT') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD UPDATED_AT DATETIME2 NULL END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'CONSTRUCTION_INCLUDED_YN') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD CONSTRUCTION_INCLUDED_YN NVARCHAR(1) NOT NULL DEFAULT 'N' END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'CONSTRUCTION_DISCOUNT_AMOUNT') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD CONSTRUCTION_DISCOUNT_AMOUNT DECIMAL(18,2) NOT NULL DEFAULT 0 END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'DELETE_YN') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD DELETE_YN NVARCHAR(1) NOT NULL DEFAULT 'N' END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'DELETED_BY') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD DELETED_BY NVARCHAR(50) NULL END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE', 'DELETED_AT') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE ADD DELETED_AT DATETIME2 NULL END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE_ITEM', 'CONSTRUCTION_PRICE') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE_ITEM ADD CONSTRUCTION_PRICE DECIMAL(18,2) NOT NULL DEFAULT 0 END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE_ITEM', 'DISCOUNT_RATE') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE_ITEM ADD DISCOUNT_RATE DECIMAL(5,2) NOT NULL DEFAULT 0 END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE_ITEM', 'DISCOUNT_AMOUNT') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE_ITEM ADD DISCOUNT_AMOUNT DECIMAL(18,2) NOT NULL DEFAULT 0 END");
        jdbcTemplate.execute("IF COL_LENGTH('dbo.TB_ESTIMATE_ITEM', 'REMARK') IS NULL BEGIN ALTER TABLE dbo.TB_ESTIMATE_ITEM ADD REMARK NVARCHAR(500) NULL END");
    }

    private void createAuditLogTable() {
        jdbcTemplate.execute(
                "IF OBJECT_ID('dbo.TB_AUDIT_LOG', 'U') IS NULL BEGIN "
                        + "CREATE TABLE dbo.TB_AUDIT_LOG ("
                        + "AUDIT_LOG_ID BIGINT IDENTITY(1,1) PRIMARY KEY, "
                        + "USER_ID BIGINT NULL, LOGIN_ID NVARCHAR(50) NULL, ACTION_CODE NVARCHAR(50) NOT NULL, "
                        + "SCREEN_PATH NVARCHAR(200) NULL, TARGET_ID NVARCHAR(100) NULL, DETAIL NVARCHAR(1000) NULL, "
                        + "CREATED_AT DATETIME2 NOT NULL DEFAULT SYSDATETIME()"
                        + ") END"
        );
    }

    private void migrateExistingEstimateItemDiscounts() {
        jdbcTemplate.execute(
                String.join("\n",
        "UPDATE EI",
        "   SET EI.DISCOUNT_RATE = CASE",
        "                              WHEN E.SUBTOTAL <= 0 THEN 0",
        "                              WHEN (E.DISCOUNT / E.SUBTOTAL) * 100 > 100 THEN 100",
        "                              ELSE ROUND((E.DISCOUNT / E.SUBTOTAL) * 100, 2)",
        "                          END",
        "      ,EI.DISCOUNT_AMOUNT = ROUND(",
        "          (EI.QUANTITY * EI.UNIT_PRICE) * (",
        "              CASE",
        "                  WHEN E.SUBTOTAL <= 0 THEN 0",
        "                  WHEN (E.DISCOUNT / E.SUBTOTAL) * 100 > 100 THEN 100",
        "                  ELSE (E.DISCOUNT / E.SUBTOTAL) * 100",
        "              END",
        "          ) / 100,",
        "          2",
        "      )",
        "  FROM dbo.TB_ESTIMATE_ITEM EI",
        "  INNER JOIN dbo.TB_ESTIMATE E",
        "    ON E.ESTIMATE_ID = EI.ESTIMATE_ID",
        " WHERE E.DISCOUNT > 0",
        "   AND ISNULL(EI.DISCOUNT_AMOUNT, 0) = 0"
        )
        );
    }
}
