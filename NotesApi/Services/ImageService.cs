using Azure.Core;

namespace NotesApi.Services;

public class ImageService : IImageService
{

    public List<string> ValidateImage(IFormFile file)
    {
        List<string> errors = [];
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!IImageService.AllowedExtensions.Contains(extension))
        {
            errors.Add($"Invalid image type: {extension}");
        }
        if (file.Length > IImageService.MaxLengthAllowed)
        {
            errors.Add($"Image is too large. The limit is 5 MB");
        }
        return errors;
    }

    public async Task<string> UploadImage(IFormFile file, CancellationToken cancellationToken)
    {
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
        var uploadFolder = Path.Combine(Directory.GetCurrentDirectory(), IImageService.ImagesPath);
        Directory.CreateDirectory(uploadFolder);

        var newFileName = $"{Path.GetRandomFileName()}{extension}";
        var imagePath = Path.Combine(uploadFolder, newFileName);

        using (var stream = new FileStream(imagePath, FileMode.Create))
        {
            await file.CopyToAsync(stream, cancellationToken);
        }

        return newFileName;
    }

    public void DeleteFile(string filename)
    {
        var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), IImageService.ImagesPath);
        var filePath = Path.Combine(uploadsFolder, filename);

        if (File.Exists(filePath))
        {
            File.Delete(filePath);
        }
    }

}