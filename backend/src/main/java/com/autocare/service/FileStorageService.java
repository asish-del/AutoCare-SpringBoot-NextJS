package com.autocare.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class FileStorageService {
    private final Path root;

    public FileStorageService(@Value("${autocare.upload-dir}") String dir) throws IOException {
        this.root = Paths.get(dir).toAbsolutePath().normalize();
        Files.createDirectories(root);
    }

    public String save(MultipartFile file) throws IOException {
        String type = file.getContentType() == null ? "" : file.getContentType();
        if (file.isEmpty() || !(type.startsWith("image/") || type.startsWith("video/"))) {
            throw new IllegalArgumentException("Upload a photo or video of the part");
        }
        String original = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        String ext = original.contains(".") ? original.substring(original.lastIndexOf('.')).replaceAll("[^A-Za-z0-9.]", "") : "";
        String name = UUID.randomUUID() + ext;
        Files.copy(file.getInputStream(), root.resolve(name), StandardCopyOption.REPLACE_EXISTING);
        return name;
    }

    public Resource load(String name) throws IOException {
        Path p = root.resolve(name).normalize();
        if (!p.startsWith(root) || !Files.exists(p)) throw new java.util.NoSuchElementException("File not found");
        return new UrlResource(p.toUri());
    }

    public String contentType(String name) {
        try {
            String t = Files.probeContentType(root.resolve(name));
            return t == null ? "application/octet-stream" : t;
        } catch (IOException e) {
            return "application/octet-stream";
        }
    }
}
