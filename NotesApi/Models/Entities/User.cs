using System.ComponentModel.DataAnnotations;

namespace NotesApi.Models.Entities;

public class User
{
    public Guid Id { get; set; }
    [Required]
    [MinLength(6)]
    [MaxLength(50)]
    public string? Username { get; set; }

    [Required]
    [EmailAddress]
    public string? Email { get; set; }

    [Required]
    public string? PasswordHash { get; set; }
    [Required]
    public DateTime CreatedOn { get; set; }
}