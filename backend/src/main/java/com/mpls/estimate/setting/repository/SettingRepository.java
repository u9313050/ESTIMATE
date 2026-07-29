package com.mpls.estimate.setting.repository;

import java.util.HashMap;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class SettingRepository {

    private final JdbcTemplate jdbcTemplate;

    public SettingRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Map<String, String> findAll() {
        return jdbcTemplate.query(
                String.join("\n",
        "SELECT SETTING_KEY",
        "      ,SETTING_VALUE",
        "  FROM dbo.TB_SETTING"
        ),
                rs -> {
                    Map<String, String> settings = new HashMap<>();
                    while (rs.next()) {
                        settings.put(rs.getString("SETTING_KEY"), rs.getString("SETTING_VALUE"));
                    }
                    return settings;
                }
        );
    }

    public void saveAll(Map<String, String> settings) {
        for (Map.Entry<String, String> entry : settings.entrySet()) {
            save(entry.getKey(), entry.getValue());
        }
    }

    private void save(String key, String value) {
        jdbcTemplate.update(
                String.join("\n",
        "MERGE dbo.TB_SETTING AS TARGET",
        "USING(",
        "    SELECT ? AS SETTING_KEY",
        "          ,? AS SETTING_VALUE",
        ") AS SOURCE",
        "   ON TARGET.SETTING_KEY = SOURCE.SETTING_KEY",
        "WHEN MATCHED THEN",
        "    UPDATE",
        "       SET SETTING_VALUE = SOURCE.SETTING_VALUE",
        "          ,UPDATED_AT = SYSDATETIME()",
        "WHEN NOT MATCHED THEN",
        "    INSERT(",
        "           SETTING_KEY",
        "          ,SETTING_VALUE",
        "    )",
        "    VALUES(",
        "           SOURCE.SETTING_KEY",
        "          ,SOURCE.SETTING_VALUE",
        "    );"
        ),
                key,
                value
        );
    }
}
