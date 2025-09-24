using NotesApi.Models.Entities;
using NotesApi.Models.Responses;

namespace NotesApi.Services;

public interface IAuthService
{
    public bool CanLogin(User user, string password);
    public LoginResponse Login(User user);
}