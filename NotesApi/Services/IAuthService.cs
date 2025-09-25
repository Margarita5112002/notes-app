using NotesApi.Models.Entities;
using NotesApi.Models.Requests;
using NotesApi.Models.Responses;

namespace NotesApi.Services;

public interface IAuthService
{
    public bool CanLogin(User user, string password);
    public Task<LoginResponse> Login(User user);
    public Task<LoginResponse> Refresh(RefreshTokenRequest request);
}