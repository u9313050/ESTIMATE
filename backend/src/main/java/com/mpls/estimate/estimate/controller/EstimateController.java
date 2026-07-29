package com.mpls.estimate.estimate.controller;

import com.mpls.estimate.common.response.ApiResponse;
import com.mpls.estimate.common.security.PermissionGuard;
import com.mpls.estimate.estimate.dto.EstimateFileResponse;
import com.mpls.estimate.estimate.dto.ManagedEstimateDetailResponse;
import com.mpls.estimate.estimate.dto.ManagedEstimateResponse;
import com.mpls.estimate.estimate.dto.SaveEstimateRequest;
import com.mpls.estimate.estimate.service.EstimateFileService;
import com.mpls.estimate.estimate.service.EstimateService;
import java.net.MalformedURLException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/estimates")
public class EstimateController {
    private final EstimateService estimateService;
    private final EstimateFileService estimateFileService;
    private final PermissionGuard permissionGuard;

    public EstimateController(EstimateService estimateService, EstimateFileService estimateFileService, PermissionGuard permissionGuard) {
        this.estimateService = estimateService;
        this.estimateFileService = estimateFileService;
        this.permissionGuard = permissionGuard;
    }

    @GetMapping
    public ApiResponse<List<ManagedEstimateResponse>> findEstimates(@RequestHeader(value = "Authorization", required = false) String authorization) {
        permissionGuard.requireRead(authorization, "/estimates");
        return ApiResponse.ok("조회되었습니다.", estimateService.findEstimates());
    }

    @GetMapping("/{estimateId}")
    public ApiResponse<ManagedEstimateDetailResponse> findEstimate(@RequestHeader(value = "Authorization", required = false) String authorization, @PathVariable Long estimateId) {
        permissionGuard.requireRead(authorization, "/estimates");
        return ApiResponse.ok("조회되었습니다.", estimateService.findEstimate(estimateId));
    }

    @GetMapping("/{estimateId}/print")
    public ApiResponse<ManagedEstimateDetailResponse> printEstimate(@RequestHeader(value = "Authorization", required = false) String authorization, @PathVariable Long estimateId) {
        permissionGuard.requirePrint(authorization, "/estimates");
        return ApiResponse.ok("견적서 출력 정보를 조회했습니다.", estimateService.findEstimate(estimateId));
    }

    @PostMapping
    public ApiResponse<ManagedEstimateResponse> createEstimate(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody SaveEstimateRequest request
    ) {
        permissionGuard.requireSave(authorization, "/estimates");
        return ApiResponse.ok("저장되었습니다.", estimateService.createEstimate(request));
    }

    @PutMapping("/{estimateId}")
    public ApiResponse<ManagedEstimateResponse> updateEstimate(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long estimateId,
            @RequestBody SaveEstimateRequest request
    ) {
        permissionGuard.requireSave(authorization, "/estimates");
        return ApiResponse.ok("저장되었습니다.", estimateService.updateEstimate(estimateId, request));
    }

    @DeleteMapping("/{estimateId}")
    public ApiResponse<ManagedEstimateResponse> deleteEstimate(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long estimateId
    ) {
        permissionGuard.requireDelete(authorization, "/estimates");
        return ApiResponse.ok("삭제되었습니다.", estimateService.deleteEstimate(estimateId, permissionGuard.getLoginId(authorization)));
    }
    @GetMapping("/{estimateId}/files")
    public ApiResponse<List<EstimateFileResponse>> findFiles(@RequestHeader(value = "Authorization", required = false) String authorization, @PathVariable Long estimateId) {
        permissionGuard.requireRead(authorization, "/estimates");
        estimateService.findEstimate(estimateId);
        return ApiResponse.ok("조회되었습니다.", estimateFileService.findFiles(estimateId));
    }

    @PostMapping(value = "/{estimateId}/files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<EstimateFileResponse> uploadFile(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long estimateId,
            @RequestParam("file") MultipartFile file
    ) {
        permissionGuard.requireSave(authorization, "/estimates");
        estimateService.findEstimate(estimateId);
        return ApiResponse.ok("첨부파일이 저장되었습니다.", estimateFileService.uploadFile(estimateId, file));
    }

    @GetMapping("/{estimateId}/files/{fileId}/download")
    public ResponseEntity<Resource> downloadFile(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long estimateId,
            @PathVariable Long fileId
    ) throws MalformedURLException, java.io.UnsupportedEncodingException {
        permissionGuard.requireRead(authorization, "/estimates");
        estimateService.findEstimate(estimateId);
        EstimateFileService.DownloadFile download = estimateFileService.downloadFile(estimateId, fileId);
        Resource resource = new UrlResource(download.getPath().toUri());
        String encodedFileName = URLEncoder
                .encode(download.getFile().getOriginalFileName(), StandardCharsets.UTF_8.name())
                .replace("+", "%20");
        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
        if (download.getFile().getContentType() != null) {
            try {
                mediaType = MediaType.parseMediaType(download.getFile().getContentType());
            } catch (IllegalArgumentException ignored) {
                mediaType = MediaType.APPLICATION_OCTET_STREAM;
            }
        }

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename*=UTF-8''" + encodedFileName)
                .body(resource);
    }

    @DeleteMapping("/{estimateId}/files/{fileId}")
    public ApiResponse<EstimateFileResponse> deleteFile(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long estimateId,
            @PathVariable Long fileId
    ) {
        permissionGuard.requireDelete(authorization, "/estimates");
        estimateService.findEstimate(estimateId);
        return ApiResponse.ok("첨부파일이 삭제되었습니다.", estimateFileService.deleteFile(estimateId, fileId));
    }
}
