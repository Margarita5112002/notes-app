using System.ComponentModel.DataAnnotations;

namespace NotesApi.Models.Requests;

public class LoginRequest
{
    [Required]
    public string? UserIdentifier { get; set; }

    [Required]
    public string? Password { get; set; }
}