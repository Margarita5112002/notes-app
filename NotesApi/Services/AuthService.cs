using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using NotesApi.Models;
using NotesApi.Models.Entities;
using NotesApi.Models.Responses;

namespace NotesApi.Services;

public class AuthService(
    IConfiguration configuration
) : IAuthService
{

    public bool CanLogin(User user, string password)
    {
        return new PasswordHasher<User>()
            .VerifyHashedPassword(user, user.PasswordHash ?? "", password)
            == PasswordVerificationResult.Success;
    }

    public LoginResponse Login(User user)
    {
        return new LoginResponse
        {
            Username = user.Username ?? "",
            AccessToken = GenerateAccessToken(user),
            RefreshToken = ""
        };
    }

    public string GenerateAccessToken(User user)
    {
        var claims = new List<Claim>
        {
            new Claim(ClaimTypes.Name, user.Username ?? ""),
            new Claim(ClaimTypes.Email, user.Email ?? ""),
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
        };

        var jwtsettings = configuration.GetSection("JwtSettings").Get<JwtSettings>();

        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(jwtsettings!.Token)
        );

        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha512);

        var tokenDescriptor = new JwtSecurityToken(
            issuer: jwtsettings.Issuer,
            audience: jwtsettings.Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(jwtsettings.ExpiresInMinutes),
            signingCredentials: creds
        );
        return new JwtSecurityTokenHandler().WriteToken(tokenDescriptor);
    }

}