package com.mpls.estimate.common.security;

import com.mpls.estimate.common.exception.AccessDeniedException;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
public class PermissionGuard {

    private final JdbcTemplate jdbcTemplate;

    public PermissionGuard(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void requireSave(String authorization, String screenPath) {
        require(authorization, screenPath, "SAVE_YN");
    }

    public void requireRead(String authorization, String screenPath) { require(authorization, screenPath, "READ_YN"); }
    public void requirePrint(String authorization, String screenPath) { require(authorization, screenPath, "PRINT_YN"); }
    public Long extractUserId(String authorization) { return parseUserId(authorization); }

    public String getLoginId(String authorization) {
        Long userId = parseUserId(authorization);
        if (userId == null) {
            throw new AccessDeniedException("로그인 정보가 없거나 만료되었습니다.");
        }

        List<String> loginIds = jdbcTemplate.query(
                String.join("\n",
        "SELECT LOGIN_ID",
        "  FROM TB_USER",
        " WHERE USER_ID = ?",
        "   AND USE_YN = 'Y'"
        ),
                (rs, rowNum) -> rs.getString("LOGIN_ID"),
                userId
        );
        if (loginIds.isEmpty()) {
            throw new AccessDeniedException("사용 가능한 사용자가 아닙니다.");
        }
        return loginIds.get(0);
    }

    public void requireDelete(String authorization, String screenPath) {
        require(authorization, screenPath, "DELETE_YN");
    }

    private void require(String authorization, String screenPath, String columnName) {
        Long userId = parseUserId(authorization);
        if (userId == null) {
            throw new AccessDeniedException("로그인 정보가 없거나 만료되었습니다.");
        }

        List<String> roles = jdbcTemplate.query(
                String.join("\n",
        "SELECT ROLE_CODE",
        "  FROM TB_USER",
        " WHERE USER_ID = ?",
        "   AND USE_YN = 'Y'"
        ),
                (rs, rowNum) -> rs.getString("ROLE_CODE"),
                userId
        );

        if (roles.isEmpty()) {
            throw new AccessDeniedException("사용 가능한 사용자가 아닙니다.");
        }

        if ("ADMIN".equals(roles.get(0))) {
            return;
        }

        String permissionSql = String.format(
                String.join("\n",
                        "SELECT COUNT(1)",
                        "  FROM TB_PERMISSION P",
                        "  JOIN TB_SCREEN S",
                        "    ON S.SCREEN_ID = P.SCREEN_ID",
                        " WHERE P.USER_ID = ?",
                        "   AND S.SCREEN_PATH = ?",
                        "   AND S.USE_YN = 'Y'",
                        "   AND P.%s = 'Y'"
                ),
                columnName
        );

        Integer count = jdbcTemplate.queryForObject(
                permissionSql,
                Integer.class,
                userId,
                screenPath
        );

        if (count == null || count == 0) {
            throw new AccessDeniedException("현재 화면에 대한 권한이 없습니다.");
        }
    }

    private Long parseUserId(String authorization) {
        if (!StringUtils.hasText(authorization)) {
            return null;
        }

        String token = authorization.trim();
        if (token.startsWith("Bearer ")) {
            token = token.substring(7).trim();
        }

        if (!token.startsWith("dev-token-")) {
            return null;
        }

        try {
            return Long.valueOf(token.substring("dev-token-".length()));
        } catch (NumberFormatException exception) {
            return null;
        }
    }
}
