using System.ComponentModel.DataAnnotations;

namespace NotesApi.Models.Requests;


public class RegisterRequest
{
    [Required]
    [MinLength(6)]
    [MaxLength(50)]
    [RegularExpression("[^@]+", ErrorMessage = "Username cannot contain @")]
    public string? Username { get; set; }

    [Required]
    [EmailAddress]
    public string? Email { get; set; }

    [Required]
    [MinLength(6)]
    [MaxLength(150)]
    public string? Password { get; set; }
}