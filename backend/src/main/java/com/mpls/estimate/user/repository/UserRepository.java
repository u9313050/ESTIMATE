package com.mpls.estimate.user.repository;

import com.mpls.estimate.user.dto.ManagedUserResponse;
import com.mpls.estimate.user.dto.UpdateUserRequest;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class UserRepository {

    private final JdbcTemplate jdbcTemplate;

    public UserRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<ManagedUserResponse> findAll() {
        return jdbcTemplate.query(
                String.join("\n",
        "SELECT USER_ID",
        "      ,LOGIN_ID",
        "      ,USER_NAME",
        "      ,EMAIL",
        "      ,ROLE_CODE",
        "      ,USE_YN",
        "      ,LAST_LOGIN_AT",
        "      ,CREATED_AT",
        "      ,UPDATED_AT",
        "  FROM TB_USER",
        " ORDER BY USER_ID DESC"
        ),
                (rs, rowNum) -> new ManagedUserResponse(
                        rs.getLong("USER_ID"),
                        rs.getString("LOGIN_ID"),
                        rs.getString("USER_NAME"),
                        rs.getString("EMAIL"),
                        rs.getString("ROLE_CODE"),
                        rs.getString("USE_YN"),
                        toLocalDateTime(rs.getTimestamp("LAST_LOGIN_AT")),
                        toLocalDateTime(rs.getTimestamp("CREATED_AT")),
                        toLocalDateTime(rs.getTimestamp("UPDATED_AT"))
                )
        );
    }

    public Optional<ManagedUserResponse> findById(Long userId) {
        List<ManagedUserResponse> users = jdbcTemplate.query(
                String.join("\n",
        "SELECT USER_ID",
        "      ,LOGIN_ID",
        "      ,USER_NAME",
        "      ,EMAIL",
        "      ,ROLE_CODE",
        "      ,USE_YN",
        "      ,LAST_LOGIN_AT",
        "      ,CREATED_AT",
        "      ,UPDATED_AT",
        "  FROM TB_USER",
        " WHERE USER_ID = ?"
        ),
                (rs, rowNum) -> new ManagedUserResponse(
                        rs.getLong("USER_ID"),
                        rs.getString("LOGIN_ID"),
                        rs.getString("USER_NAME"),
                        rs.getString("EMAIL"),
                        rs.getString("ROLE_CODE"),
                        rs.getString("USE_YN"),
                        toLocalDateTime(rs.getTimestamp("LAST_LOGIN_AT")),
                        toLocalDateTime(rs.getTimestamp("CREATED_AT")),
                        toLocalDateTime(rs.getTimestamp("UPDATED_AT"))
                ),
                userId
        );

        return users.stream().findFirst();
    }

    public int update(Long userId, UpdateUserRequest request) {
        return jdbcTemplate.update(
                String.join("\n",
        "UPDATE TB_USER",
        "   SET USER_NAME = ?",
        "      ,EMAIL = ?",
        "      ,ROLE_CODE = ?",
        "      ,USE_YN = ?",
        "      ,UPDATED_AT = SYSDATETIME()",
        " WHERE USER_ID = ?"
        ),
                request.getUserName(),
                request.getEmail(),
                request.getRoleCode(),
                request.getUseYn(),
                userId
        );
    }

    public void deletePermissions(Long userId) {
        jdbcTemplate.update(String.join("\n",
        "DELETE FROM TB_PERMISSION",
        " WHERE USER_ID = ?"
        ), userId);
    }

    public int delete(Long userId) {
        return jdbcTemplate.update(
                String.join("\n",
        "DELETE FROM TB_USER",
        " WHERE USER_ID = ?"
        ),
                userId
        );
    }

    public int updatePassword(Long userId, String password) {
        return jdbcTemplate.update(
                String.join("\n",
        "UPDATE TB_USER",
        "   SET PASSWORD_HASH = ?",
        "      ,PASSWORD_RESET_YN = 'Y'",
        "      ,UPDATED_AT = SYSDATETIME()",
        " WHERE USER_ID = ?"
        ),
                password,
                userId
        );
    }

    private static java.time.LocalDateTime toLocalDateTime(Timestamp timestamp) {
        return timestamp == null ? null : timestamp.toLocalDateTime();
    }
}
