using System.ComponentModel.DataAnnotations;

namespace NotesApi.Models.Entities;

public class Note
{
    public Guid Id { get; set; }
    [MaxLength(150)]
    public string? Title { get; set; }
    [Required]
    public required string Content { get; set; }
    [Required]
    public bool IsPrivate { get; set; } = true;

    public string? ImagePath { get; set; }

    [Required]
    public DateTime CreatedOn { get; set; }
    [Required]
    public DateTime UpdatedOn { get; set; }

    [Required]
    public Guid UserId { get; set; }
    public User? User { get; set; }

    public Guid? CategoryId { get; set; }
    public Category? Category { get; set; }

}
