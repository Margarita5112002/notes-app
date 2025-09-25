namespace NotesApi.Models;

public class JwtSettings
{
    public required string Token { get; set; }
    public required string Audience { get; set; }
    public required string Issuer { get; set; }
    public int ExpiresInMinutes { get; set; }
    public int RefreshTokenExpiresInMinutes { get; set; } = 5;
}