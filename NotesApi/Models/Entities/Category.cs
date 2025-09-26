using System.ComponentModel.DataAnnotations;

namespace NotesApi.Models.Entities;

public class Category
{
    public Guid Id { get; set; }
    [Required]
    [MinLength(1)]
    [MaxLength(20)]
    public required string Name { get; set; }
    [Required]
    [MaxLength(10)]
    public required string Color { get; set; } = "#fff";

    [Required]
    public Guid UserId { get; set; }
    public User? User { get; set; }
}