package com.mpls.estimate.permission.repository;

import com.mpls.estimate.permission.dto.PermissionUserResponse;
import com.mpls.estimate.permission.dto.SavePermissionRequest;
import com.mpls.estimate.permission.dto.ScreenPermissionResponse;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class PermissionRepository {

    private final JdbcTemplate jdbcTemplate;

    public PermissionRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<PermissionUserResponse> findUsers() {
        return jdbcTemplate.query(
                String.join("\n",
        "SELECT USER_ID",
        "      ,LOGIN_ID",
        "      ,USER_NAME",
        "      ,ROLE_CODE",
        "      ,USE_YN",
        "  FROM TB_USER",
        " ORDER BY LOGIN_ID ASC"
        ),
                (rs, rowNum) -> new PermissionUserResponse(
                        rs.getLong("USER_ID"),
                        rs.getString("LOGIN_ID"),
                        rs.getString("USER_NAME"),
                        rs.getString("ROLE_CODE"),
                        rs.getString("USE_YN")
                )
        );
    }

    public Optional<PermissionUserResponse> findUserById(Long userId) {
        List<PermissionUserResponse> users = jdbcTemplate.query(
                String.join("\n",
        "SELECT USER_ID",
        "      ,LOGIN_ID",
        "      ,USER_NAME",
        "      ,ROLE_CODE",
        "      ,USE_YN",
        "  FROM TB_USER",
        " WHERE USER_ID = ?"
        ),
                (rs, rowNum) -> new PermissionUserResponse(
                        rs.getLong("USER_ID"),
                        rs.getString("LOGIN_ID"),
                        rs.getString("USER_NAME"),
                        rs.getString("ROLE_CODE"),
                        rs.getString("USE_YN")
                ),
                userId
        );

        return users.stream().findFirst();
    }

    public List<ScreenPermissionResponse> findPermissions(Long userId, boolean admin) {
        return jdbcTemplate.query(
                String.join("\n",
        "SELECT P.PERMISSION_ID",
        "      ,S.SCREEN_ID",
        "      ,S.SCREEN_CODE",
        "      ,S.SCREEN_NAME",
        "      ,S.SCREEN_PATH",
        "      ,S.SORT_ORDER",
        "      ,P.READ_YN",
        "      ,P.SAVE_YN",
        "      ,P.DELETE_YN",
        "      ,P.PRINT_YN",
        "  FROM TB_SCREEN S",
        "  LEFT JOIN TB_PERMISSION P",
        "    ON P.SCREEN_ID = S.SCREEN_ID",
        "   AND P.USER_ID = ?",
        " ORDER BY S.SORT_ORDER ASC",
        "         ,S.SCREEN_ID ASC"
        ),
                (rs, rowNum) -> new ScreenPermissionResponse(
                        admin ? null : rs.getLong("PERMISSION_ID") == 0 ? null : rs.getLong("PERMISSION_ID"),
                        userId,
                        rs.getLong("SCREEN_ID"),
                        rs.getString("SCREEN_CODE"),
                        rs.getString("SCREEN_NAME"),
                        rs.getString("SCREEN_PATH"),
                        rs.getInt("SORT_ORDER"),
                        admin ? "Y" : defaultNo(rs.getString("READ_YN")),
                        admin ? "Y" : defaultNo(rs.getString("SAVE_YN")),
                        admin ? "Y" : defaultNo(rs.getString("DELETE_YN")),
                        admin ? "Y" : defaultNo(rs.getString("PRINT_YN"))
                ),
                userId
        );
    }

    public void upsert(Long userId, SavePermissionRequest.ScreenPermissionItem item) {
        jdbcTemplate.update(
                String.join("\n",
        "MERGE TB_PERMISSION AS TARGET",
        "USING(",
        "    SELECT ? AS USER_ID",
        "          ,? AS SCREEN_ID",
        ") AS SOURCE",
        "   ON TARGET.USER_ID = SOURCE.USER_ID",
        "  AND TARGET.SCREEN_ID = SOURCE.SCREEN_ID",
        "WHEN MATCHED THEN",
        "    UPDATE",
        "       SET READ_YN = ?",
        "          ,SAVE_YN = ?",
        "          ,DELETE_YN = ?",
        "          ,PRINT_YN = ?",
        "          ,UPDATED_AT = SYSDATETIME()",
        "WHEN NOT MATCHED THEN",
        "    INSERT(",
        "           USER_ID",
        "          ,SCREEN_ID",
        "          ,READ_YN",
        "          ,SAVE_YN",
        "          ,DELETE_YN",
        "          ,PRINT_YN",
        "    )",
        "    VALUES(",
        "           ?",
        "          ,?",
        "          ,?",
        "          ,?",
        "          ,?",
        "          ,?",
        "    );"
        ),
                userId,
                item.getScreenId(),
                item.getReadYn(),
                item.getSaveYn(),
                item.getDeleteYn(),
                item.getPrintYn(),
                userId,
                item.getScreenId(),
                item.getReadYn(),
                item.getSaveYn(),
                item.getDeleteYn(),
                item.getPrintYn()
        );
    }

    private static String defaultNo(String value) {
        return "Y".equals(value) ? "Y" : "N";
    }
}
