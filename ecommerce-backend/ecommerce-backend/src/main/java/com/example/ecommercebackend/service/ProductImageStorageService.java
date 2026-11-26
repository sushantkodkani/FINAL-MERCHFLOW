package com.example.ecommercebackend.service;

import com.example.ecommercebackend.exception.BadRequestException;
import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ProductImageStorageService {

	private static final long MAX_IMAGE_SIZE = 5L * 1024 * 1024;
	private static final Map<String, String> EXTENSIONS = Map.of(
			"image/jpeg", ".jpg",
			"image/png", ".png",
			"image/gif", ".gif",
			"image/webp", ".webp");
	private final Path directory;

	public ProductImageStorageService(
			@Value("${app.uploads.products-dir:uploads/products}") String directory) {
		this.directory = Path.of(directory).toAbsolutePath().normalize();
	}

	@PostConstruct
	public void initialize() throws IOException {
		Files.createDirectories(directory);
	}

	public Path getDirectory() {
		return directory;
	}

	public String store(MultipartFile image) throws IOException {
		if (image.isEmpty()) throw new BadRequestException("Choose a non-empty image file");
		if (image.getSize() > MAX_IMAGE_SIZE) throw new BadRequestException("Product images must be 5 MB or smaller");

		String extension = EXTENSIONS.get(image.getContentType());
		if (extension == null) {
			throw new BadRequestException("Supported image types are JPEG, PNG, GIF, and WebP");
		}

		byte[] contents = image.getBytes();
		if (!matchesImageSignature(image.getContentType(), contents)) {
			throw new BadRequestException("The uploaded file content does not match a supported image type");
		}

		String filename = UUID.randomUUID() + extension;
		Files.write(directory.resolve(filename), contents, StandardOpenOption.CREATE_NEW, StandardOpenOption.WRITE);
		return "/uploads/products/" + filename;
	}

	private boolean matchesImageSignature(String contentType, byte[] bytes) {
		if (contentType.equals("image/jpeg")) {
			return bytes.length >= 3 && bytes[0] == (byte) 0xff && bytes[1] == (byte) 0xd8 && bytes[2] == (byte) 0xff;
		}
		if (contentType.equals("image/png")) {
			return bytes.length >= 8 && HexFormat.of().formatHex(bytes, 0, 8).equals("89504e470d0a1a0a");
		}
		if (contentType.equals("image/gif")) {
			String signature = new String(bytes, 0, Math.min(bytes.length, 6), java.nio.charset.StandardCharsets.US_ASCII);
			return signature.equals("GIF87a") || signature.equals("GIF89a");
		}
		return contentType.equals("image/webp")
				&& bytes.length >= 12
				&& new String(bytes, 0, 4, java.nio.charset.StandardCharsets.US_ASCII).equals("RIFF")
				&& new String(bytes, 8, 4, java.nio.charset.StandardCharsets.US_ASCII).equals("WEBP");
	}
}
