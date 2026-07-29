package com.mpls.estimate.estimate.repository;

import com.mpls.estimate.estimate.dto.EstimateFileResponse;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class EstimateFileRepository {
    private final JdbcTemplate jdbcTemplate;

    public EstimateFileRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<EstimateFileResponse> findByEstimateId(Long estimateId) {
        return jdbcTemplate.query(
                selectSql() + "\n" + String.join("\n",
        "WHERE ESTIMATE_ID = ?",
        "ORDER BY FILE_ID DESC"
        ),
                this::map,
                estimateId
        );
    }

    public Optional<EstimateFileResponse> findById(Long estimateId, Long fileId) {
        return jdbcTemplate.query(
                selectSql() + "\n" + String.join("\n",
        "WHERE ESTIMATE_ID = ?",
        "  AND FILE_ID = ?"
        ),
                this::map,
                estimateId,
                fileId
        ).stream().findFirst();
    }

    public Long insert(
            Long estimateId,
            String originalFileName,
            String storedFileName,
            String filePath,
            String contentType,
            long fileSize
    ) {
        return jdbcTemplate.queryForObject(
                String.join("\n",
        "INSERT INTO TB_ESTIMATE_FILE(",
        "       ESTIMATE_ID",
        "      ,ORIGINAL_FILE_NAME",
        "      ,STORED_FILE_NAME",
        "      ,FILE_PATH",
        "      ,CONTENT_TYPE",
        "      ,FILE_SIZE",
        ")",
        "OUTPUT INSERTED.FILE_ID",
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
                estimateId,
                originalFileName,
                storedFileName,
                filePath,
                contentType,
                fileSize
        );
    }

    public int delete(Long estimateId, Long fileId) {
        return jdbcTemplate.update(
                String.join("\n",
        "DELETE FROM TB_ESTIMATE_FILE",
        " WHERE ESTIMATE_ID = ?",
        "   AND FILE_ID = ?"
        ),
                estimateId,
                fileId
        );
    }

    public int deleteByEstimateId(Long estimateId) {
        return jdbcTemplate.update(
                String.join("\n",
        "DELETE FROM TB_ESTIMATE_FILE",
        " WHERE ESTIMATE_ID = ?"
        ),
                estimateId
        );
    }

    private String selectSql() {
        return String.join("\n",
        "SELECT FILE_ID",
        "      ,ESTIMATE_ID",
        "      ,ORIGINAL_FILE_NAME",
        "      ,STORED_FILE_NAME",
        "      ,FILE_PATH",
        "      ,CONTENT_TYPE",
        "      ,FILE_SIZE",
        "      ,CREATED_AT",
        "  FROM TB_ESTIMATE_FILE"
        );
    }

    private EstimateFileResponse map(java.sql.ResultSet rs, int rowNum) throws java.sql.SQLException {
        Timestamp createdAt = rs.getTimestamp("CREATED_AT");
        return new EstimateFileResponse(
                rs.getLong("FILE_ID"),
                rs.getLong("ESTIMATE_ID"),
                rs.getString("ORIGINAL_FILE_NAME"),
                rs.getString("STORED_FILE_NAME"),
                rs.getString("FILE_PATH"),
                rs.getString("CONTENT_TYPE"),
                rs.getLong("FILE_SIZE"),
                createdAt == null ? null : createdAt.toLocalDateTime()
        );
    }
}
