package com.mpls.estimate.estimate.repository;

import com.mpls.estimate.estimate.dto.ManagedEstimateResponse;
import com.mpls.estimate.estimate.dto.SaveEstimateRequest;
import java.math.BigDecimal;
import java.sql.Date;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class EstimateRepository {
    private final JdbcTemplate jdbcTemplate;

    public EstimateRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<ManagedEstimateResponse> findAll() {
        return jdbcTemplate.query(
                selectSql() + "\n" + String.join("\n",
        "WHERE E.DELETE_YN = 'N'",
        "ORDER BY E.ESTIMATE_ID DESC"
        ),
                this::map
        );
    }

    public Optional<ManagedEstimateResponse> findById(Long estimateId) {
        return jdbcTemplate.query(
                selectSql() + "\n" + String.join("\n",
        "WHERE E.ESTIMATE_ID = ?",
        "  AND E.DELETE_YN = 'N'"
        ),
                this::map,
                estimateId
        ).stream().findFirst();
    }

    public List<SaveEstimateRequest.SaveEstimateItemRequest> findItems(Long estimateId) {
        return jdbcTemplate.query(
                String.join("\n",
        "SELECT EI.ITEM_NAME",
        "      ,EI.SPEC",
        "      ,EI.UNIT",
        "      ,EI.QUANTITY",
        "      ,EI.CONSTRUCTION_PRICE",
        "      ,EI.UNIT_PRICE",
        "      ,EI.SORT_ORDER",
        "      ,EI.DISCOUNT_RATE",
        "      ,EI.DISCOUNT_AMOUNT",
        "      ,EI.REMARK",
        "      ,I.ITEM_CODE",
        "  FROM TB_ESTIMATE_ITEM EI",
        "  LEFT JOIN TB_ITEM I",
        "    ON I.ITEM_NAME = EI.ITEM_NAME",
        " WHERE EI.ESTIMATE_ID = ?",
        " ORDER BY EI.SORT_ORDER ASC",
        "         ,EI.ESTIMATE_ITEM_ID ASC"
        ),
                (rs, rowNum) -> {
                    SaveEstimateRequest.SaveEstimateItemRequest item = new SaveEstimateRequest.SaveEstimateItemRequest();
                    item.setItemCode(rs.getString("ITEM_CODE"));
                    item.setItemName(rs.getString("ITEM_NAME"));
                    item.setSpec(rs.getString("SPEC"));
                    item.setUnit(rs.getString("UNIT"));
                    item.setQuantity(rs.getBigDecimal("QUANTITY"));
                    item.setConstructionPrice(rs.getBigDecimal("CONSTRUCTION_PRICE"));
                    item.setUnitPrice(rs.getBigDecimal("UNIT_PRICE"));
                    BigDecimal discountRate = rs.getBigDecimal("DISCOUNT_RATE");
                    BigDecimal discountAmount = rs.getBigDecimal("DISCOUNT_AMOUNT");
                    if (item.getUnitPrice() == null || item.getUnitPrice().signum() <= 0) {
                        discountRate = BigDecimal.ZERO;
                        discountAmount = BigDecimal.ZERO;
                    }
                    item.setDiscountRate(discountRate);
                    item.setDiscountAmount(discountAmount);
                    item.setRemark(rs.getString("REMARK"));
                    item.setSortOrder(rs.getInt("SORT_ORDER"));
                    return item;
                },
                estimateId
        );
    }

    public int countByDatePrefix(String prefix) {
        Integer count = jdbcTemplate.queryForObject(
                String.join("\n",
        "SELECT COUNT(1)",
        "  FROM TB_ESTIMATE",
        " WHERE ESTIMATE_NO LIKE ?"
        ),
                Integer.class,
                prefix + "%"
        );
        return count == null ? 0 : count;
    }

    public Long insert(String estimateNo, SaveEstimateRequest request) {
        boolean hasCreatedBy = columnExists("TB_ESTIMATE", "CREATED_BY");
        List<Object> params = new ArrayList<>();
        params.add(estimateNo);
        params.add(request.getEstimateName());
        params.add(request.getCustomerId() == null ? 0L : request.getCustomerId());
        params.add(request.getCustomerName());
        params.add(request.getManagerName());
        params.add(Date.valueOf(request.getEstimateDate()));
        params.add(request.getStatus());
        params.add(request.getConstructionIncludedYn());
        params.add(request.getConstructionDiscountAmount());
        params.add(request.getSubtotal());
        params.add(request.getTax());
        params.add(request.getDiscount());
        params.add(request.getSubtotal().add(request.getTax()).subtract(request.getDiscount()));
        params.add(request.getMemo());
        if (hasCreatedBy) {
            params.add(1L);
        }

        return jdbcTemplate.queryForObject(
                hasCreatedBy ? String.join("\n",
        "INSERT INTO TB_ESTIMATE(",
        "       ESTIMATE_NO",
        "      ,ESTIMATE_NAME",
        "      ,CUSTOMER_ID",
        "      ,CUSTOMER_NAME",
        "      ,MANAGER_NAME",
        "      ,ESTIMATE_DATE",
        "      ,STATUS",
        "      ,CONSTRUCTION_INCLUDED_YN",
        "      ,CONSTRUCTION_DISCOUNT_AMOUNT",
        "      ,SUBTOTAL",
        "      ,TAX",
        "      ,DISCOUNT",
        "      ,TOTAL",
        "      ,MEMO",
        "      ,CREATED_BY",
        ")",
        "OUTPUT INSERTED.ESTIMATE_ID",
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
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        ")"
        ) : String.join("\n",
        "INSERT INTO TB_ESTIMATE(",
        "       ESTIMATE_NO",
        "      ,ESTIMATE_NAME",
        "      ,CUSTOMER_ID",
        "      ,CUSTOMER_NAME",
        "      ,MANAGER_NAME",
        "      ,ESTIMATE_DATE",
        "      ,STATUS",
        "      ,CONSTRUCTION_INCLUDED_YN",
        "      ,CONSTRUCTION_DISCOUNT_AMOUNT",
        "      ,SUBTOTAL",
        "      ,TAX",
        "      ,DISCOUNT",
        "      ,TOTAL",
        "      ,MEMO",
        ")",
        "OUTPUT INSERTED.ESTIMATE_ID",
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
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        ")"
        ),
                Long.class,
                params.toArray()
        );
    }

    public int update(Long estimateId, SaveEstimateRequest request) {
        return jdbcTemplate.update(
                String.join("\n",
        "UPDATE TB_ESTIMATE",
        "   SET ESTIMATE_NAME = ?",
        "      ,CUSTOMER_ID = ?",
        "      ,CUSTOMER_NAME = ?",
        "      ,MANAGER_NAME = ?",
        "      ,ESTIMATE_DATE = ?",
        "      ,STATUS = ?",
        "      ,CONSTRUCTION_INCLUDED_YN = ?",
        "      ,CONSTRUCTION_DISCOUNT_AMOUNT = ?",
        "      ,SUBTOTAL = ?",
        "      ,TAX = ?",
        "      ,DISCOUNT = ?",
        "      ,TOTAL = ?",
        "      ,MEMO = ?",
        "      ,UPDATED_AT = SYSDATETIME()",
        "      ,VERSION_NO = VERSION_NO + 1",
        " WHERE ESTIMATE_ID = ?",
        "   AND VERSION_NO = ?",
        "   AND DELETE_YN = 'N'"
        ),
                request.getEstimateName(),
                request.getCustomerId() == null ? 0L : request.getCustomerId(),
                request.getCustomerName(),
                request.getManagerName(),
                Date.valueOf(request.getEstimateDate()),
                request.getStatus(),
                request.getConstructionIncludedYn(),
                request.getConstructionDiscountAmount(),
                request.getSubtotal(),
                request.getTax(),
                request.getDiscount(),
                request.getSubtotal().add(request.getTax()).subtract(request.getDiscount()),
                request.getMemo(),
                estimateId,
                request.getVersionNo()
        );
    }

    public void replaceItems(Long estimateId, SaveEstimateRequest request) {
        deleteItems(estimateId);

        if (request.getItems() == null) {
            return;
        }

        boolean hasCreatedBy = columnExists("TB_ESTIMATE_ITEM", "CREATED_BY");
        String sql = hasCreatedBy ? String.join("\n",
        "INSERT INTO TB_ESTIMATE_ITEM(",
        "       ESTIMATE_ID",
        "      ,ITEM_NAME",
        "      ,SPEC",
        "      ,UNIT",
        "      ,QUANTITY",
        "      ,CONSTRUCTION_PRICE",
        "      ,UNIT_PRICE",
        "      ,DISCOUNT_RATE",
        "      ,DISCOUNT_AMOUNT",
        "      ,SUPPLY_AMOUNT",
        "      ,TAX_AMOUNT",
        "      ,TOTAL_AMOUNT",
        "      ,SORT_ORDER",
        "      ,REMARK",
        "      ,CREATED_BY",
        ")",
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
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        ")"
        ) : String.join("\n",
        "INSERT INTO TB_ESTIMATE_ITEM(",
        "       ESTIMATE_ID",
        "      ,ITEM_NAME",
        "      ,SPEC",
        "      ,UNIT",
        "      ,QUANTITY",
        "      ,CONSTRUCTION_PRICE",
        "      ,UNIT_PRICE",
        "      ,DISCOUNT_RATE",
        "      ,DISCOUNT_AMOUNT",
        "      ,SUPPLY_AMOUNT",
        "      ,TAX_AMOUNT",
        "      ,TOTAL_AMOUNT",
        "      ,SORT_ORDER",
        "      ,REMARK",
        ")",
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
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        "      ,?",
        ")"
        );
        List<Object[]> batchParams = new ArrayList<>();
        for (SaveEstimateRequest.SaveEstimateItemRequest item : request.getItems()) {
            BigDecimal quantity = item.getQuantity() == null ? BigDecimal.ZERO : item.getQuantity();
            BigDecimal constructionPrice = item.getConstructionPrice() == null ? BigDecimal.ZERO : item.getConstructionPrice();
            BigDecimal unitPrice = item.getUnitPrice() == null ? BigDecimal.ZERO : item.getUnitPrice();
            BigDecimal discountRate = item.getDiscountRate() == null ? BigDecimal.ZERO : item.getDiscountRate();
            BigDecimal discountAmount = item.getDiscountAmount() == null ? BigDecimal.ZERO : item.getDiscountAmount();
            BigDecimal taxableAmount = unitPrice.subtract(discountAmount);
            if (taxableAmount.signum() < 0) {
                taxableAmount = BigDecimal.ZERO;
            }
            BigDecimal taxAmount = taxableAmount.multiply(new BigDecimal("0.1"));
            BigDecimal totalAmount = taxableAmount.add(taxAmount);
            List<Object> params = new ArrayList<>();
            params.add(estimateId);
            params.add(item.getItemName());
            params.add(item.getSpec());
            params.add(item.getUnit());
            params.add(quantity);
            params.add(constructionPrice);
            params.add(unitPrice);
            params.add(discountRate);
            params.add(discountAmount);
            params.add(taxableAmount);
            params.add(taxAmount);
            params.add(totalAmount);
            params.add(item.getSortOrder() == null ? 0 : item.getSortOrder());
            params.add(item.getRemark());
            if (hasCreatedBy) {
                params.add(1L);
            }

            batchParams.add(params.toArray());
        }

        if (!batchParams.isEmpty()) {
            jdbcTemplate.batchUpdate(sql, batchParams);
        }
    }

    public int deleteItems(Long estimateId) {
        return jdbcTemplate.update(
                String.join("\n",
        "DELETE FROM TB_ESTIMATE_ITEM",
        " WHERE ESTIMATE_ID = ?"
        ),
                estimateId
        );
    }

    public int softDelete(Long estimateId, String deletedBy) {
        return jdbcTemplate.update(
                String.join("\n",
        "UPDATE TB_ESTIMATE",
        "   SET DELETE_YN = 'Y'",
        "      ,DELETED_BY = ?",
        "      ,DELETED_AT = SYSDATETIME()",
        "      ,UPDATED_AT = SYSDATETIME()",
        "      ,VERSION_NO = VERSION_NO + 1",
        " WHERE ESTIMATE_ID = ?",
        "   AND DELETE_YN = 'N'"
        ),
                deletedBy,
                estimateId
        );
    }

    private String selectSql() {
        return String.join("\n",
        "SELECT E.ESTIMATE_ID",
        "      ,E.ESTIMATE_NO",
        "      ,E.ESTIMATE_NAME",
        "      ,E.CUSTOMER_ID",
        "      ,E.CUSTOMER_NAME",
        "      ,E.MANAGER_NAME",
        "      ,E.ESTIMATE_DATE",
        "      ,E.STATUS",
        "      ,E.CONSTRUCTION_INCLUDED_YN",
        "      ,E.CONSTRUCTION_DISCOUNT_AMOUNT",
        "      ,CASE",
        "           WHEN COALESCE((",
        "               SELECT SUM(EI.CONSTRUCTION_PRICE)",
        "                 FROM TB_ESTIMATE_ITEM EI",
        "                WHERE EI.ESTIMATE_ID = E.ESTIMATE_ID",
        "           ), 0) - COALESCE(E.CONSTRUCTION_DISCOUNT_AMOUNT, 0) > 0",
        "           THEN COALESCE((",
        "               SELECT SUM(EI.CONSTRUCTION_PRICE)",
        "                 FROM TB_ESTIMATE_ITEM EI",
        "                WHERE EI.ESTIMATE_ID = E.ESTIMATE_ID",
        "           ), 0) - COALESCE(E.CONSTRUCTION_DISCOUNT_AMOUNT, 0)",
        "           ELSE 0",
        "       END AS CONSTRUCTION_TOTAL",
        "      ,E.SUBTOTAL",
        "      ,E.TAX",
        "      ,E.DISCOUNT",
        "      ,E.TOTAL",
        "      ,E.MEMO",
        "      ,E.CREATED_AT",
        "      ,E.UPDATED_AT",
        "      ,E.VERSION_NO",
        "  FROM TB_ESTIMATE E"
        );
    }

    private boolean columnExists(String tableName, String columnName) {
        Integer exists = jdbcTemplate.queryForObject(
                String.join("\n",
        "SELECT CASE",
        "           WHEN COL_LENGTH(?, ?) IS NULL THEN 0",
        "           ELSE 1",
        "       END"
        ),
                Integer.class,
                "dbo." + tableName,
                columnName
        );
        return exists != null && exists == 1;
    }

    private ManagedEstimateResponse map(java.sql.ResultSet rs, int rowNum) throws java.sql.SQLException {
        Date estimateDate = rs.getDate("ESTIMATE_DATE");
        Timestamp createdAt = rs.getTimestamp("CREATED_AT");
        Timestamp updatedAt = rs.getTimestamp("UPDATED_AT");
        long customerId = rs.getLong("CUSTOMER_ID");
        return new ManagedEstimateResponse(
                rs.getLong("ESTIMATE_ID"),
                rs.getString("ESTIMATE_NO"),
                rs.getString("ESTIMATE_NAME"),
                rs.wasNull() ? null : customerId,
                rs.getString("CUSTOMER_NAME"),
                rs.getString("MANAGER_NAME"),
                estimateDate == null ? null : estimateDate.toLocalDate(),
                rs.getString("STATUS"),
                rs.getString("CONSTRUCTION_INCLUDED_YN"),
                rs.getBigDecimal("CONSTRUCTION_DISCOUNT_AMOUNT"),
                rs.getBigDecimal("CONSTRUCTION_TOTAL"),
                rs.getBigDecimal("SUBTOTAL"),
                rs.getBigDecimal("TAX"),
                rs.getBigDecimal("DISCOUNT"),
                rs.getBigDecimal("TOTAL"),
                rs.getString("MEMO"),
                createdAt == null ? null : createdAt.toLocalDateTime(),
                updatedAt == null ? null : updatedAt.toLocalDateTime(),
                rs.getInt("VERSION_NO")
        );
    }
}
