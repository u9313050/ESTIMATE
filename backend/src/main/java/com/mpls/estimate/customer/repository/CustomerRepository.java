package com.mpls.estimate.customer.repository;

import com.mpls.estimate.customer.dto.ManagedCustomerResponse;
import com.mpls.estimate.customer.dto.SaveCustomerRequest;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class CustomerRepository {

    private final JdbcTemplate jdbcTemplate;

    public CustomerRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<ManagedCustomerResponse> findAll() {
        return jdbcTemplate.query(
                String.join("\n",
        "SELECT CUSTOMER_ID",
        "      ,CUSTOMER_NAME",
        "      ,BUSINESS_NO",
        "      ,REPRESENTATIVE",
        "      ,PHONE",
        "      ,EMAIL",
        "      ,ADDRESS",
        "      ,USE_YN",
        "      ,MEMO",
        "      ,CREATED_AT",
        "      ,UPDATED_AT",
        "  FROM TB_CUSTOMER",
        " ORDER BY CUSTOMER_ID DESC"
        ),
                (rs, rowNum) -> new ManagedCustomerResponse(
                        rs.getLong("CUSTOMER_ID"),
                        rs.getString("CUSTOMER_NAME"),
                        rs.getString("BUSINESS_NO"),
                        rs.getString("REPRESENTATIVE"),
                        rs.getString("PHONE"),
                        rs.getString("EMAIL"),
                        rs.getString("ADDRESS"),
                        rs.getString("USE_YN"),
                        rs.getString("MEMO"),
                        toLocalDateTime(rs.getTimestamp("CREATED_AT")),
                        toLocalDateTime(rs.getTimestamp("UPDATED_AT"))
                )
        );
    }

    public Optional<ManagedCustomerResponse> findById(Long customerId) {
        List<ManagedCustomerResponse> customers = jdbcTemplate.query(
                String.join("\n",
        "SELECT CUSTOMER_ID",
        "      ,CUSTOMER_NAME",
        "      ,BUSINESS_NO",
        "      ,REPRESENTATIVE",
        "      ,PHONE",
        "      ,EMAIL",
        "      ,ADDRESS",
        "      ,USE_YN",
        "      ,MEMO",
        "      ,CREATED_AT",
        "      ,UPDATED_AT",
        "  FROM TB_CUSTOMER",
        " WHERE CUSTOMER_ID = ?"
        ),
                (rs, rowNum) -> new ManagedCustomerResponse(
                        rs.getLong("CUSTOMER_ID"),
                        rs.getString("CUSTOMER_NAME"),
                        rs.getString("BUSINESS_NO"),
                        rs.getString("REPRESENTATIVE"),
                        rs.getString("PHONE"),
                        rs.getString("EMAIL"),
                        rs.getString("ADDRESS"),
                        rs.getString("USE_YN"),
                        rs.getString("MEMO"),
                        toLocalDateTime(rs.getTimestamp("CREATED_AT")),
                        toLocalDateTime(rs.getTimestamp("UPDATED_AT"))
                ),
                customerId
        );

        return customers.stream().findFirst();
    }

    public Long insert(SaveCustomerRequest request) {
        return jdbcTemplate.queryForObject(
                String.join("\n",
        "INSERT INTO TB_CUSTOMER(",
        "       CUSTOMER_NAME",
        "      ,BUSINESS_NO",
        "      ,REPRESENTATIVE",
        "      ,PHONE",
        "      ,EMAIL",
        "      ,ADDRESS",
        "      ,USE_YN",
        "      ,MEMO",
        ")",
        "OUTPUT INSERTED.CUSTOMER_ID",
        "VALUES(",
        "       ?",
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
                request.getCustomerName(),
                request.getBusinessNo(),
                request.getRepresentative(),
                request.getPhone(),
                request.getEmail(),
                request.getAddress(),
                request.getUseYn(),
                request.getMemo()
        );
    }

    public int update(Long customerId, SaveCustomerRequest request) {
        return jdbcTemplate.update(
                String.join("\n",
        "UPDATE TB_CUSTOMER",
        "   SET CUSTOMER_NAME = ?",
        "      ,BUSINESS_NO = ?",
        "      ,REPRESENTATIVE = ?",
        "      ,PHONE = ?",
        "      ,EMAIL = ?",
        "      ,ADDRESS = ?",
        "      ,USE_YN = ?",
        "      ,MEMO = ?",
        "      ,UPDATED_AT = SYSDATETIME()",
        " WHERE CUSTOMER_ID = ?"
        ),
                request.getCustomerName(),
                request.getBusinessNo(),
                request.getRepresentative(),
                request.getPhone(),
                request.getEmail(),
                request.getAddress(),
                request.getUseYn(),
                request.getMemo(),
                customerId
        );
    }

    public int deactivate(Long customerId) {
        return jdbcTemplate.update(
                String.join("\n",
        "UPDATE TB_CUSTOMER",
        "   SET USE_YN = 'N'",
        "      ,UPDATED_AT = SYSDATETIME()",
        " WHERE CUSTOMER_ID = ?"
        ),
                customerId
        );
    }

    private static java.time.LocalDateTime toLocalDateTime(Timestamp timestamp) {
        return timestamp == null ? null : timestamp.toLocalDateTime();
    }
}
