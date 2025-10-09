using System.ComponentModel.DataAnnotations;

namespace NotesApi.Models.Requests;

public class EditNoteRequest
{
    [MaxLength(150)]
    public string? Title { get; set; }
    [Required]
    public required string Content { get; set; }
    public string? CategoryId { get; set; }
    [MaxLength(30)]
    public string? CategoryName { get; set; }
    [MaxLength(10)]
    [RegularExpression("^#[0-9a-fA-F]{3,8}$")]
    public string? CategoryColor { get; set; }
    public IFormFile? ChangeImage { get; set; }
    public bool DeleteImage { get; set; }
    public bool IsPrivate { get; set; } 
}