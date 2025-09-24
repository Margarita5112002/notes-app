using NotesApi.Models.Entities;
using NotesApi.Models.Requests;

namespace NotesApi.Services;

public interface IUserService
{
    public User? GetUserByUsername(string username);

    public User? GetUserByEmail(string email);

    public Task<User> CreateUser(RegisterRequest request);
}