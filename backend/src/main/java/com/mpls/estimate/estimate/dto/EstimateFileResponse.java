package com.mpls.estimate.estimate.dto;

import java.time.LocalDateTime;

public class EstimateFileResponse {
    private final Long fileId;
    private final Long estimateId;
    private final String originalFileName;
    private final String storedFileName;
    private final String filePath;
    private final String contentType;
    private final Long fileSize;
    private final LocalDateTime createdAt;

    public EstimateFileResponse(
            Long fileId,
            Long estimateId,
            String originalFileName,
            String storedFileName,
            String filePath,
            String contentType,
            Long fileSize,
            LocalDateTime createdAt
    ) {
        this.fileId = fileId;
        this.estimateId = estimateId;
        this.originalFileName = originalFileName;
        this.storedFileName = storedFileName;
        this.filePath = filePath;
        this.contentType = contentType;
        this.fileSize = fileSize;
        this.createdAt = createdAt;
    }

    public Long getFileId() { return fileId; }
    public Long getEstimateId() { return estimateId; }
    public String getOriginalFileName() { return originalFileName; }
    public String getStoredFileName() { return storedFileName; }
    public String getFilePath() { return filePath; }
    public String getContentType() { return contentType; }
    public Long getFileSize() { return fileSize; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
