package com.mpls.estimate.item.repository;

import com.mpls.estimate.item.dto.ManagedItemResponse;
import com.mpls.estimate.item.dto.SaveItemRequest;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ItemRepository {

    private final JdbcTemplate jdbcTemplate;

    public ItemRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<ManagedItemResponse> findAll() {
        return jdbcTemplate.query(
                String.join("\n",
        "SELECT ITEM_ID",
        "      ,ITEM_CODE",
        "      ,ITEM_NAME",
        "      ,SPEC",
        "      ,UNIT",
        "      ,CONSTRUCTION_PRICE",
        "      ,UNIT_PRICE",
        "      ,SORT_ORDER",
        "      ,USE_YN",
        "      ,DESCRIPTION",
        "      ,CREATED_AT",
        "      ,UPDATED_AT",
        "  FROM TB_ITEM",
        " ORDER BY SORT_ORDER",
        "         ,ITEM_CODE",
        "         ,ITEM_NAME",
        "         ,ITEM_ID"
        ),
                (rs, rowNum) -> new ManagedItemResponse(
                        rs.getLong("ITEM_ID"),
                        rs.getString("ITEM_CODE"),
                        rs.getString("ITEM_NAME"),
                        rs.getString("SPEC"),
                        rs.getString("UNIT"),
                        rs.getBigDecimal("CONSTRUCTION_PRICE"),
                        rs.getBigDecimal("UNIT_PRICE"),
                        rs.getInt("SORT_ORDER"),
                        rs.getString("USE_YN"),
                        rs.getString("DESCRIPTION"),
                        toLocalDateTime(rs.getTimestamp("CREATED_AT")),
                        toLocalDateTime(rs.getTimestamp("UPDATED_AT"))
                )
        );
    }

    public Optional<ManagedItemResponse> findById(Long itemId) {
        List<ManagedItemResponse> items = jdbcTemplate.query(
                String.join("\n",
        "SELECT ITEM_ID",
        "      ,ITEM_CODE",
        "      ,ITEM_NAME",
        "      ,SPEC",
        "      ,UNIT",
        "      ,CONSTRUCTION_PRICE",
        "      ,UNIT_PRICE",
        "      ,SORT_ORDER",
        "      ,USE_YN",
        "      ,DESCRIPTION",
        "      ,CREATED_AT",
        "      ,UPDATED_AT",
        "  FROM TB_ITEM",
        " WHERE ITEM_ID = ?"
        ),
                (rs, rowNum) -> new ManagedItemResponse(
                        rs.getLong("ITEM_ID"),
                        rs.getString("ITEM_CODE"),
                        rs.getString("ITEM_NAME"),
                        rs.getString("SPEC"),
                        rs.getString("UNIT"),
                        rs.getBigDecimal("CONSTRUCTION_PRICE"),
                        rs.getBigDecimal("UNIT_PRICE"),
                        rs.getInt("SORT_ORDER"),
                        rs.getString("USE_YN"),
                        rs.getString("DESCRIPTION"),
                        toLocalDateTime(rs.getTimestamp("CREATED_AT")),
                        toLocalDateTime(rs.getTimestamp("UPDATED_AT"))
                ),
                itemId
        );

        return items.stream().findFirst();
    }

    public boolean existsByItemCode(String itemCode, Long excludedItemId) {
        Integer count = jdbcTemplate.queryForObject(
                String.join("\n",
        "SELECT COUNT(1)",
        "  FROM TB_ITEM",
        " WHERE ITEM_CODE = ?",
        "   AND (? IS NULL OR ITEM_ID <> ?)"
        ),
                Integer.class,
                itemCode,
                excludedItemId,
                excludedItemId
        );
        return count != null && count > 0;
    }

    public Long insert(SaveItemRequest request) {
        return jdbcTemplate.queryForObject(
                String.join("\n",
        "INSERT INTO TB_ITEM(",
        "       ITEM_CODE",
        "      ,ITEM_NAME",
        "      ,SPEC",
        "      ,UNIT",
        "      ,CONSTRUCTION_PRICE",
        "      ,UNIT_PRICE",
        "      ,SORT_ORDER",
        "      ,USE_YN",
        "      ,DESCRIPTION",
        ")",
        "OUTPUT INSERTED.ITEM_ID",
        "VALUES(",
        "       ?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        ")"
        ),
                Long.class,
                request.getItemCode(),
                request.getItemName(),
                request.getSpec(),
                request.getUnit(),
                request.getConstructionPrice(),
                request.getUnitPrice(),
                request.getSortOrder(),
                request.getUseYn(),
                request.getDescription()
        );
    }

    public int update(Long itemId, SaveItemRequest request) {
        return jdbcTemplate.update(
                String.join("\n",
        "UPDATE TB_ITEM",
        "   SET ITEM_CODE = ?",
        "      ,ITEM_NAME = ?",
        "      ,SPEC = ?",
        "      ,UNIT = ?",
        "      ,CONSTRUCTION_PRICE = ?",
        "      ,UNIT_PRICE = ?",
        "      ,SORT_ORDER = ?",
        "      ,USE_YN = ?",
        "      ,DESCRIPTION = ?",
        "      ,UPDATED_AT = SYSDATETIME()",
        " WHERE ITEM_ID = ?"
        ),
                request.getItemCode(),
                request.getItemName(),
                request.getSpec(),
                request.getUnit(),
                request.getConstructionPrice(),
                request.getUnitPrice(),
                request.getSortOrder(),
                request.getUseYn(),
                request.getDescription(),
                itemId
        );
    }

    public int deactivate(Long itemId) {
        return jdbcTemplate.update(
                String.join("\n",
        "UPDATE TB_ITEM",
        "   SET USE_YN = 'N'",
        "      ,UPDATED_AT = SYSDATETIME()",
        " WHERE ITEM_ID = ?"
        ),
                itemId
        );
    }

    private static java.time.LocalDateTime toLocalDateTime(Timestamp timestamp) {
        return timestamp == null ? null : timestamp.toLocalDateTime();
    }
}
