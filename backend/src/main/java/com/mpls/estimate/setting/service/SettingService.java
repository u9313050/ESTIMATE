package com.mpls.estimate.setting.service;

import com.mpls.estimate.setting.dto.SystemSettingsRequest;
import com.mpls.estimate.setting.dto.SystemSettingsResponse;
import com.mpls.estimate.setting.repository.SettingRepository;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class SettingService {

    private final SettingRepository settingRepository;

    public SettingService(SettingRepository settingRepository) {
        this.settingRepository = settingRepository;
    }

    public SystemSettingsResponse findSettings() {
        return fromMap(settingRepository.findAll());
    }

    public SystemSettingsResponse saveSettings(SystemSettingsRequest request) {
        SystemSettingsResponse normalized = normalize(request);
        settingRepository.saveAll(toMap(normalized));
        return normalized;
    }

    private SystemSettingsResponse normalize(SystemSettingsRequest request) {
        SystemSettingsResponse response = new SystemSettingsResponse();
        response.setCompanyName(textOrDefault(request.getCompanyName(), "MPLS"));
        response.setBusinessNo(text(request.getBusinessNo()));
        response.setCeoName(text(request.getCeoName()));
        response.setCompanyTel(text(request.getCompanyTel()));
        response.setCompanyFax(text(request.getCompanyFax()));
        response.setCompanyEmail(text(request.getCompanyEmail()));
        response.setCompanyAddress(text(request.getCompanyAddress()));
        response.setCompanyLogoDataUrl(text(request.getCompanyLogoDataUrl()));
        response.setEstimateValidityText(textOrDefault(request.getEstimateValidityText(), "발행일로부터 2주"));
        response.setEstimatePrefix(textOrDefault(request.getEstimatePrefix(), "EST"));
        response.setEstimateDateFormat(textOrDefault(request.getEstimateDateFormat(), "YYYYMMDD"));
        response.setEstimateStartNo(numberOrDefault(request.getEstimateStartNo(), 1));
        response.setTaxRate(numberOrDefault(request.getTaxRate(), 10));
        response.setUseVat(request.getUseVat() == null ? Boolean.TRUE : request.getUseVat());
        response.setDefaultCurrency(textOrDefault(request.getDefaultCurrency(), "KRW"));
        response.setThemeColor(textOrDefault(request.getThemeColor(), "#14535a"));
        response.setFontFamily(textOrDefault(request.getFontFamily(), "Pretendard, Noto Sans KR, Arial, sans-serif"));
        response.setBaseFontSize(numberOrDefault(request.getBaseFontSize(), 14));
        response.setTitleFontSize(numberOrDefault(request.getTitleFontSize(), 24));
        response.setGridFontSize(numberOrDefault(request.getGridFontSize(), 13));
        response.setButtonFontSize(numberOrDefault(request.getButtonFontSize(), 14));
        response.setLineHeight(decimalOrDefault(request.getLineHeight(), 1.5));
        response.setGridHeaderColor(textOrDefault(request.getGridHeaderColor(), "#e8f0f2"));
        response.setGridSelectedRowColor(textOrDefault(request.getGridSelectedRowColor(), "#fff7cc"));
        response.setDisabledFieldColor(textOrDefault(request.getDisabledFieldColor(), "#f3f4f6"));
        response.setGridPageSize(numberOrDefault(request.getGridPageSize(), 20));
        response.setGridRowHeight(numberOrDefault(request.getGridRowHeight(), 34));
        response.setGridHeaderHeight(numberOrDefault(request.getGridHeaderHeight(), 36));
        response.setGridShowFilterRow(request.getGridShowFilterRow() != null && request.getGridShowFilterRow());
        response.setGridAllowSorting(request.getGridAllowSorting() != null && request.getGridAllowSorting());
        return response;
    }

    private SystemSettingsResponse fromMap(Map<String, String> values) {
        SystemSettingsResponse response = new SystemSettingsResponse();
        response.setCompanyName(textOrDefault(values.get("COMPANY_NAME"), "MPLS"));
        response.setBusinessNo(text(values.get("BUSINESS_NO")));
        response.setCeoName(text(values.get("CEO_NAME")));
        response.setCompanyTel(text(values.get("COMPANY_TEL")));
        response.setCompanyFax(text(values.get("COMPANY_FAX")));
        response.setCompanyEmail(text(values.get("COMPANY_EMAIL")));
        response.setCompanyAddress(text(values.get("COMPANY_ADDRESS")));
        response.setCompanyLogoDataUrl(text(values.get("COMPANY_LOGO_DATA_URL")));
        response.setEstimateValidityText(textOrDefault(values.get("ESTIMATE_VALIDITY_TEXT"), "발행일로부터 2주"));
        response.setEstimatePrefix(textOrDefault(values.get("ESTIMATE_PREFIX"), "EST"));
        response.setEstimateDateFormat(textOrDefault(values.get("ESTIMATE_DATE_FORMAT"), "YYYYMMDD"));
        response.setEstimateStartNo(parseInt(values.get("ESTIMATE_START_NO"), 1));
        response.setTaxRate(parseInt(values.get("TAX_RATE"), 10));
        response.setUseVat(parseBoolean(values.get("USE_VAT"), true));
        response.setDefaultCurrency(textOrDefault(values.get("DEFAULT_CURRENCY"), "KRW"));
        response.setThemeColor(textOrDefault(values.get("THEME_COLOR"), "#14535a"));
        response.setFontFamily(textOrDefault(values.get("FONT_FAMILY"), "Pretendard, Noto Sans KR, Arial, sans-serif"));
        response.setBaseFontSize(parseInt(values.get("BASE_FONT_SIZE"), 14));
        response.setTitleFontSize(parseInt(values.get("TITLE_FONT_SIZE"), 24));
        response.setGridFontSize(parseInt(values.get("GRID_FONT_SIZE"), 13));
        response.setButtonFontSize(parseInt(values.get("BUTTON_FONT_SIZE"), 14));
        response.setLineHeight(parseDouble(values.get("LINE_HEIGHT"), 1.5));
        response.setGridHeaderColor(textOrDefault(values.get("GRID_HEADER_COLOR"), "#e8f0f2"));
        response.setGridSelectedRowColor(textOrDefault(values.get("GRID_SELECTED_ROW_COLOR"), "#fff7cc"));
        response.setDisabledFieldColor(textOrDefault(values.get("DISABLED_FIELD_COLOR"), "#f3f4f6"));
        response.setGridPageSize(parseInt(values.get("GRID_PAGE_SIZE"), 20));
        response.setGridRowHeight(parseInt(values.get("GRID_ROW_HEIGHT"), 34));
        response.setGridHeaderHeight(parseInt(values.get("GRID_HEADER_HEIGHT"), 36));
        response.setGridShowFilterRow(parseBoolean(values.get("GRID_SHOW_FILTER_ROW"), false));
        response.setGridAllowSorting(parseBoolean(values.get("GRID_ALLOW_SORTING"), false));
        return response;
    }

    private Map<String, String> toMap(SystemSettingsResponse settings) {
        Map<String, String> values = new LinkedHashMap<>();
        values.put("COMPANY_NAME", settings.getCompanyName());
        values.put("BUSINESS_NO", settings.getBusinessNo());
        values.put("CEO_NAME", settings.getCeoName());
        values.put("COMPANY_TEL", settings.getCompanyTel());
        values.put("COMPANY_FAX", settings.getCompanyFax());
        values.put("COMPANY_EMAIL", settings.getCompanyEmail());
        values.put("COMPANY_ADDRESS", settings.getCompanyAddress());
        values.put("COMPANY_LOGO_DATA_URL", settings.getCompanyLogoDataUrl());
        values.put("ESTIMATE_VALIDITY_TEXT", settings.getEstimateValidityText());
        values.put("ESTIMATE_PREFIX", settings.getEstimatePrefix());
        values.put("ESTIMATE_DATE_FORMAT", settings.getEstimateDateFormat());
        values.put("ESTIMATE_START_NO", String.valueOf(settings.getEstimateStartNo()));
        values.put("TAX_RATE", String.valueOf(settings.getTaxRate()));
        values.put("USE_VAT", Boolean.TRUE.equals(settings.getUseVat()) ? "Y" : "N");
        values.put("DEFAULT_CURRENCY", settings.getDefaultCurrency());
        values.put("THEME_COLOR", settings.getThemeColor());
        values.put("FONT_FAMILY", settings.getFontFamily());
        values.put("BASE_FONT_SIZE", String.valueOf(settings.getBaseFontSize()));
        values.put("TITLE_FONT_SIZE", String.valueOf(settings.getTitleFontSize()));
        values.put("GRID_FONT_SIZE", String.valueOf(settings.getGridFontSize()));
        values.put("BUTTON_FONT_SIZE", String.valueOf(settings.getButtonFontSize()));
        values.put("LINE_HEIGHT", String.valueOf(settings.getLineHeight()));
        values.put("GRID_HEADER_COLOR", settings.getGridHeaderColor());
        values.put("GRID_SELECTED_ROW_COLOR", settings.getGridSelectedRowColor());
        values.put("DISABLED_FIELD_COLOR", settings.getDisabledFieldColor());
        values.put("GRID_PAGE_SIZE", String.valueOf(settings.getGridPageSize()));
        values.put("GRID_ROW_HEIGHT", String.valueOf(settings.getGridRowHeight()));
        values.put("GRID_HEADER_HEIGHT", String.valueOf(settings.getGridHeaderHeight()));
        values.put("GRID_SHOW_FILTER_ROW", Boolean.TRUE.equals(settings.getGridShowFilterRow()) ? "Y" : "N");
        values.put("GRID_ALLOW_SORTING", Boolean.TRUE.equals(settings.getGridAllowSorting()) ? "Y" : "N");
        return values;
    }

    private String text(String value) {
        return value == null ? "" : value;
    }

    private String textOrDefault(String value, String defaultValue) {
        return StringUtils.hasText(value) ? value : defaultValue;
    }

    private Integer numberOrDefault(Integer value, int defaultValue) {
        return value == null ? defaultValue : value;
    }

    private int parseInt(String value, int defaultValue) {
        if (!StringUtils.hasText(value)) {
            return defaultValue;
        }

        try {
            return Integer.parseInt(value);
        } catch (NumberFormatException exception) {
            return defaultValue;
        }
    }

    private Double decimalOrDefault(Double value, double defaultValue) {
        return value == null ? defaultValue : value;
    }

    private double parseDouble(String value, double defaultValue) {
        if (!StringUtils.hasText(value)) {
            return defaultValue;
        }

        try {
            return Double.parseDouble(value);
        } catch (NumberFormatException exception) {
            return defaultValue;
        }
    }

    private boolean parseBoolean(String value, boolean defaultValue) {
        if (!StringUtils.hasText(value)) {
            return defaultValue;
        }

        return "Y".equalsIgnoreCase(value) || "true".equalsIgnoreCase(value);
    }
}
