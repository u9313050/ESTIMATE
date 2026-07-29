package com.mpls.estimate.screen.repository;

import com.mpls.estimate.screen.dto.ManagedScreenResponse;
import com.mpls.estimate.screen.dto.SaveScreenRequest;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ScreenRepository {

    private final JdbcTemplate jdbcTemplate;

    public ScreenRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<ManagedScreenResponse> findAll() {
        return jdbcTemplate.query(
                String.join("\n",
        "SELECT SCREEN_ID",
        "      ,SCREEN_CODE",
        "      ,SCREEN_NAME",
        "      ,SCREEN_PATH",
        "      ,SORT_ORDER",
        "      ,USE_YN",
        "      ,DESCRIPTION",
        "      ,CREATED_AT",
        "      ,UPDATED_AT",
        "  FROM TB_SCREEN",
        " ORDER BY SORT_ORDER ASC",
        "         ,SCREEN_ID ASC"
        ),
                (rs, rowNum) -> new ManagedScreenResponse(
                        rs.getLong("SCREEN_ID"),
                        rs.getString("SCREEN_CODE"),
                        rs.getString("SCREEN_NAME"),
                        rs.getString("SCREEN_PATH"),
                        rs.getInt("SORT_ORDER"),
                        rs.getString("USE_YN"),
                        rs.getString("DESCRIPTION"),
                        toLocalDateTime(rs.getTimestamp("CREATED_AT")),
                        toLocalDateTime(rs.getTimestamp("UPDATED_AT"))
                )
        );
    }

    public Optional<ManagedScreenResponse> findById(Long screenId) {
        List<ManagedScreenResponse> screens = jdbcTemplate.query(
                String.join("\n",
        "SELECT SCREEN_ID",
        "      ,SCREEN_CODE",
        "      ,SCREEN_NAME",
        "      ,SCREEN_PATH",
        "      ,SORT_ORDER",
        "      ,USE_YN",
        "      ,DESCRIPTION",
        "      ,CREATED_AT",
        "      ,UPDATED_AT",
        "  FROM TB_SCREEN",
        " WHERE SCREEN_ID = ?"
        ),
                (rs, rowNum) -> new ManagedScreenResponse(
                        rs.getLong("SCREEN_ID"),
                        rs.getString("SCREEN_CODE"),
                        rs.getString("SCREEN_NAME"),
                        rs.getString("SCREEN_PATH"),
                        rs.getInt("SORT_ORDER"),
                        rs.getString("USE_YN"),
                        rs.getString("DESCRIPTION"),
                        toLocalDateTime(rs.getTimestamp("CREATED_AT")),
                        toLocalDateTime(rs.getTimestamp("UPDATED_AT"))
                ),
                screenId
        );

        return screens.stream().findFirst();
    }

    public boolean existsByScreenCode(String screenCode, Long excludedScreenId) {
        Integer count = jdbcTemplate.queryForObject(
                String.join("\n",
        "SELECT COUNT(1)",
        "  FROM TB_SCREEN",
        " WHERE SCREEN_CODE = ?",
        "   AND (? IS NULL OR SCREEN_ID <> ?)"
        ),
                Integer.class,
                screenCode,
                excludedScreenId,
                excludedScreenId
        );
        return count != null && count > 0;
    }

    public Long insert(SaveScreenRequest request) {
        return jdbcTemplate.queryForObject(
                String.join("\n",
        "INSERT INTO TB_SCREEN(",
        "       SCREEN_CODE",
        "      ,SCREEN_NAME",
        "      ,SCREEN_PATH",
        "      ,SORT_ORDER",
        "      ,USE_YN",
        "      ,DESCRIPTION",
        ")",
        "OUTPUT INSERTED.SCREEN_ID",
        "VALUES(",
        "       ?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        ")"
        ),
                Long.class,
                request.getScreenCode(),
                request.getScreenName(),
                request.getScreenPath(),
                request.getSortOrder(),
                request.getUseYn(),
                request.getDescription()
        );
    }

    public int update(Long screenId, SaveScreenRequest request) {
        return jdbcTemplate.update(
                String.join("\n",
        "UPDATE TB_SCREEN",
        "   SET SCREEN_CODE = ?",
        "      ,SCREEN_NAME = ?",
        "      ,SCREEN_PATH = ?",
        "      ,SORT_ORDER = ?",
        "      ,USE_YN = ?",
        "      ,DESCRIPTION = ?",
        "      ,UPDATED_AT = SYSDATETIME()",
        " WHERE SCREEN_ID = ?"
        ),
                request.getScreenCode(),
                request.getScreenName(),
                request.getScreenPath(),
                request.getSortOrder(),
                request.getUseYn(),
                request.getDescription(),
                screenId
        );
    }

    public int deactivate(Long screenId) {
        return jdbcTemplate.update(
                String.join("\n",
        "UPDATE TB_SCREEN",
        "   SET USE_YN = 'N'",
        "      ,UPDATED_AT = SYSDATETIME()",
        " WHERE SCREEN_ID = ?"
        ),
                screenId
        );
    }

    private static java.time.LocalDateTime toLocalDateTime(Timestamp timestamp) {
        return timestamp == null ? null : timestamp.toLocalDateTime();
    }
}
