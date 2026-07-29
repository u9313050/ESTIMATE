package com.mpls.estimate.estimate.service;

import com.mpls.estimate.estimate.dto.EstimateFileResponse;
import com.mpls.estimate.estimate.repository.EstimateFileRepository;
import com.mpls.estimate.estimate.repository.EstimateRepository;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

@Service
public class EstimateFileService {
    private final EstimateRepository estimateRepository;
    private final EstimateFileRepository estimateFileRepository;
    private final Path storageRoot;

    public EstimateFileService(
            EstimateRepository estimateRepository,
            EstimateFileRepository estimateFileRepository,
            @Value("${estimate.file-storage-path:uploads/estimates}") String storagePath
    ) {
        this.estimateRepository = estimateRepository;
        this.estimateFileRepository = estimateFileRepository;
        this.storageRoot = Paths.get(storagePath).toAbsolutePath().normalize();
    }

    public List<EstimateFileResponse> findFiles(Long estimateId) {
        assertEstimateExists(estimateId);
        return estimateFileRepository.findByEstimateId(estimateId);
    }

    @Transactional
    public EstimateFileResponse uploadFile(Long estimateId, MultipartFile file) {
        assertEstimateExists(estimateId);
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("첨부할 파일을 선택하세요.");
        }

        String originalFileName = StringUtils.cleanPath(file.getOriginalFilename() == null ? "file" : file.getOriginalFilename());
        if (originalFileName.contains("..")) {
            throw new IllegalArgumentException("파일명이 올바르지 않습니다.");
        }

        try {
            Files.createDirectories(storageRoot);
            String storedFileName = UUID.randomUUID().toString() + extensionOf(originalFileName);
            Path target = storageRoot.resolve(storedFileName).normalize();
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            Long fileId = estimateFileRepository.insert(
                    estimateId,
                    originalFileName,
                    storedFileName,
                    target.toString(),
                    file.getContentType(),
                    file.getSize()
            );
            return estimateFileRepository.findById(estimateId, fileId)
                    .orElseThrow(() -> new IllegalArgumentException("첨부파일 정보를 찾을 수 없습니다."));
        } catch (IOException exception) {
            throw new IllegalStateException("파일을 저장할 수 없습니다.", exception);
        }
    }

    public DownloadFile downloadFile(Long estimateId, Long fileId) {
        EstimateFileResponse file = findFile(estimateId, fileId);
        Path path = Paths.get(file.getFilePath()).toAbsolutePath().normalize();
        if (!Files.exists(path)) {
            throw new IllegalArgumentException("첨부파일을 찾을 수 없습니다.");
        }
        return new DownloadFile(file, path);
    }

    @Transactional
    public EstimateFileResponse deleteFile(Long estimateId, Long fileId) {
        EstimateFileResponse file = findFile(estimateId, fileId);
        estimateFileRepository.delete(estimateId, fileId);
        deletePhysicalFile(file);
        return file;
    }

    @Transactional
    public void deleteFilesByEstimateId(Long estimateId) {
        List<EstimateFileResponse> files = estimateFileRepository.findByEstimateId(estimateId);
        estimateFileRepository.deleteByEstimateId(estimateId);
        for (EstimateFileResponse file : files) {
            deletePhysicalFile(file);
        }
    }

    private EstimateFileResponse findFile(Long estimateId, Long fileId) {
        assertEstimateExists(estimateId);
        return estimateFileRepository.findById(estimateId, fileId)
                .orElseThrow(() -> new IllegalArgumentException("첨부파일을 찾을 수 없습니다."));
    }

    private void assertEstimateExists(Long estimateId) {
        if (estimateId == null) {
            throw new IllegalArgumentException("견적서 ID가 필요합니다.");
        }
        estimateRepository.findById(estimateId)
                .orElseThrow(() -> new IllegalArgumentException("견적서를 찾을 수 없습니다."));
    }

    private String extensionOf(String fileName) {
        int lastDot = fileName.lastIndexOf('.');
        return lastDot >= 0 ? fileName.substring(lastDot) : "";
    }

    private void deletePhysicalFile(EstimateFileResponse file) {
        try {
            Files.deleteIfExists(Paths.get(file.getFilePath()).toAbsolutePath().normalize());
        } catch (IOException ignored) {
            // DB 삭제는 유지하고, 물리 파일 정리는 다음 정리 작업에서 처리할 수 있게 둔다.
        }
    }

    public static class DownloadFile {
        private final EstimateFileResponse file;
        private final Path path;

        public DownloadFile(EstimateFileResponse file, Path path) {
            this.file = file;
            this.path = path;
        }

        public EstimateFileResponse getFile() {
            return file;
        }

        public Path getPath() {
            return path;
        }
    }
}
