using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.FileProviders;

namespace NotesApi.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ImagesController : ControllerBase
{

    [HttpGet("{filename}")]
    public IResult GetImage(string filename)
    {
        if (!IsValidFileName(filename)) return TypedResults.BadRequest();
        var contentType = GetContentType(filename);
        if (contentType == null) return TypedResults.NotFound();

        var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "uploads");
        var filePath = Path.Combine(uploadsFolder, filename);

        if (System.IO.File.Exists(filePath))
        { 
            return TypedResults.PhysicalFile(filePath, filename);
        }

        return TypedResults.NotFound();
    }

    private bool IsValidFileName(string filename)
    {
        return !string.IsNullOrEmpty(filename)
            && !filename.Contains("..")
            && !filename.Contains('\\')
            && !filename.Contains('/');
    }

    private string? GetContentType(string path)
    {
        var extension = Path.GetExtension(path).ToLowerInvariant();
        return extension switch
        {
            ".jpg" or ".jpeg" => "image/jpeg",
            ".png" => "image/png",
            _ => null
        };
    }

}