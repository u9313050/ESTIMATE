package com.mpls.estimate.common.audit;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class AuditLogInterceptor implements HandlerInterceptor {
    private final AuditLogService auditLogService;

    public AuditLogInterceptor(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception exception) {
        if (exception != null || response.getStatus() >= 400 || isExcluded(request)) return;
        String method = request.getMethod();
        String action = "POST".equals(method) ? "CREATE" : "PUT".equals(method) ? "UPDATE" : "DELETE".equals(method) ? "DELETE" : null;
        if (action == null) return;
        String path = request.getRequestURI().replaceFirst("^/api", "");
        String resource = path.split("/")[1];
        auditLogService.record(request.getHeader("Authorization"), resource.toUpperCase() + "_" + action, path, lastSegment(path), null);
    }

    private boolean isExcluded(HttpServletRequest request) {
        String path = request.getRequestURI();
        return path.startsWith("/api/auth") || path.startsWith("/api/health");
    }

    private String lastSegment(String path) {
        String[] segments = path.split("/");
        return segments.length == 0 ? null : segments[segments.length - 1];
    }
}
