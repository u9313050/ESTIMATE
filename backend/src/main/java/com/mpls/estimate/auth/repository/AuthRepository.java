package com.mpls.estimate.auth.repository;

import com.mpls.estimate.auth.dto.UserAccount;
import com.mpls.estimate.auth.dto.SignupRequest;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class AuthRepository {

    private final JdbcTemplate jdbcTemplate;

    public AuthRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Optional<UserAccount> findActiveUserByLoginId(String loginId) {
        String sql = String.join("\n",
        "SELECT USER_ID",
        "      ,LOGIN_ID",
        "      ,PASSWORD_HASH",
        "      ,USER_NAME",
        "      ,EMAIL",
        "      ,ROLE_CODE",
        "      ,PASSWORD_RESET_YN",
        "  FROM TB_USER",
        " WHERE LOGIN_ID = ?",
        "   AND USE_YN = 'Y'"
        );

        return jdbcTemplate.query(sql, rs -> {
            if (!rs.next()) {
                return Optional.empty();
            }

            UserAccount account = new UserAccount(
                    rs.getLong("USER_ID"),
                    rs.getString("LOGIN_ID"),
                    rs.getString("PASSWORD_HASH"),
                    rs.getString("USER_NAME"),
                    rs.getString("EMAIL"),
                    rs.getString("ROLE_CODE"),
                    rs.getString("PASSWORD_RESET_YN")
            );
            return Optional.of(account);
        }, loginId);
    }

    public void updateLastLoginAt(Long userId) {
        jdbcTemplate.update(
                String.join("\n",
        "UPDATE TB_USER",
        "   SET LAST_LOGIN_AT = SYSDATETIME()",
        "      ,UPDATED_AT = SYSDATETIME()",
        " WHERE USER_ID = ?"
        ),
                userId
        );
    }

    public boolean existsByLoginId(String loginId) {
        Integer count = jdbcTemplate.queryForObject(
                String.join("\n",
        "SELECT COUNT(1)",
        "  FROM TB_USER",
        " WHERE LOGIN_ID = ?"
        ),
                Integer.class,
                loginId
        );
        return count != null && count > 0;
    }

    public void insertUser(SignupRequest request) {
        jdbcTemplate.update(
                String.join("\n",
        "INSERT INTO TB_USER(",
        "       LOGIN_ID",
        "      ,PASSWORD_HASH",
        "      ,USER_NAME",
        "      ,EMAIL",
        "      ,ROLE_CODE",
        "      ,USE_YN",
        "      ,PASSWORD_RESET_YN",
        "      ,LAST_LOGIN_AT",
        "      ,CREATED_AT",
        "      ,UPDATED_AT",
        ")",
        "VALUES(",
        "       ?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,'USER'",
        "      ,'N'",
        "      ,'N'",
        "      ,NULL",
        "      ,SYSDATETIME()",
        "      ,NULL",
        ")"
        ),
                request.getLoginId(),
                request.getPassword(),
                request.getUserName(),
                request.getEmail()
        );
    }

    public void changePasswordAndClearReset(Long userId, String password) {
        jdbcTemplate.update(
                String.join("\n",
        "UPDATE TB_USER",
        "   SET PASSWORD_HASH = ?",
        "      ,PASSWORD_RESET_YN = 'N'",
        "      ,LAST_LOGIN_AT = SYSDATETIME()",
        "      ,UPDATED_AT = SYSDATETIME()",
        " WHERE USER_ID = ?"
        ),
                password,
                userId
        );
    }
}
