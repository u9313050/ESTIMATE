package com.mpls.estimate.common.audit;

import com.mpls.estimate.common.security.PermissionGuard;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class AuditLogService {
    private final JdbcTemplate jdbcTemplate;
    private final PermissionGuard permissionGuard;

    public AuditLogService(JdbcTemplate jdbcTemplate, PermissionGuard permissionGuard) {
        this.jdbcTemplate = jdbcTemplate;
        this.permissionGuard = permissionGuard;
    }

    public void record(String authorization, String actionCode, String screenPath, String targetId, String detail) {
        Long userId = permissionGuard.extractUserId(authorization);
        String loginId = userId == null ? null : jdbcTemplate.query(
                String.join("\n",
        "SELECT LOGIN_ID",
        "  FROM TB_USER",
        " WHERE USER_ID = ?"
        ),
                (rs, rowNum) -> rs.getString("LOGIN_ID"), userId
        ).stream().findFirst().orElse(null);
        jdbcTemplate.update(
                String.join("\n",
        "INSERT INTO TB_AUDIT_LOG(",
        "       USER_ID",
        "      ,LOGIN_ID",
        "      ,ACTION_CODE",
        "      ,SCREEN_PATH",
        "      ,TARGET_ID",
        "      ,DETAIL",
        ")",
        "VALUES(",
        "       ?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        ")"
        ),
                userId, loginId, actionCode, screenPath, targetId, detail
        );
    }
}
