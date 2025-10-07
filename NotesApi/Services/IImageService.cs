namespace NotesApi.Services;


public interface IImageService
{
    public static readonly string[] AllowedExtensions = [".jpg", ".png", ".jpeg"];
    public static readonly int MaxLengthAllowed = 5 * 1024 * 1024;
    public static readonly string ImagesPath = "uploads";


    public List<string> ValidateImage(IFormFile file);
    public Task<string> UploadImage(IFormFile file, CancellationToken cancellationToken);
    public void DeleteFile(string filename);

}